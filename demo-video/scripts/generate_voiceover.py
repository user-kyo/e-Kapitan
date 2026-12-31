r"""
Generate formal English voiceover MP3s using Edge TTS and verify word-level
timestamps + SRT captions using faster-whisper.

Run from workspace root:
    demo-video\.venv\Scripts\python.exe demo-video\scripts\generate_voiceover.py
"""

import asyncio
import json
import os
import subprocess
import sys
from pathlib import Path

os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

import edge_tts
import numpy as np
from faster_whisper import WhisperModel

VOICE = os.environ.get("DEMO_TTS_VOICE", "en-PH-RosaNeural")
RATE = os.environ.get("DEMO_TTS_RATE", "-2%")  # slightly measured academic pace

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = ROOT / "node_modules" / "ffmpeg-static" / "ffmpeg.exe"
SCRIPT_PATH = ROOT / "script.json"
OUT_DIR = ROOT / "voiceover"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def fmt_srt_time(seconds: float) -> str:
    ms = int(round(seconds * 1000))
    h, rem = divmod(ms, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


async def synth_scene(scene: dict) -> tuple[Path, list[dict], float]:
    mp3_path = OUT_DIR / f"{scene['id']}.mp3"
    comm = edge_tts.Communicate(scene["text"], VOICE, rate=RATE, boundary="WordBoundary")
    edge_words = []
    with mp3_path.open("wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 10_000_000  # 100-ns -> seconds
                end = start + chunk["duration"] / 10_000_000
                edge_words.append({"text": chunk["text"], "start": round(start, 3), "end": round(end, 3)})
    dur = (edge_words[-1]["end"] + 0.5) if edge_words else 5.0
    print(f"[edge-tts] {scene['id']}: {dur:.2f}s ({len(edge_words)} words)")
    return mp3_path, edge_words, round(dur, 3)


def decode_mp3_16k(mp3_path: Path) -> np.ndarray:
    cmd = [
        str(FFMPEG),
        "-nostdin",
        "-i", str(mp3_path),
        "-f", "f32le",
        "-ac", "1",
        "-ar", "16000",
        "-",
    ]
    pcm = subprocess.check_output(cmd, stderr=subprocess.DEVNULL)
    return np.frombuffer(pcm, dtype=np.float32)


def whisper_align(model: WhisperModel, mp3_path: Path) -> tuple[list[dict], list[dict], float]:
    audio = decode_mp3_16k(mp3_path)
    segments, info = model.transcribe(audio, word_timestamps=True, language="en")
    cues = []
    words = []
    for seg in segments:
        cues.append({
            "start": round(seg.start, 3),
            "end": round(seg.end, 3),
            "text": seg.text.strip(),
        })
        if seg.words:
            for w in seg.words:
                words.append({
                    "text": w.word.strip(),
                    "start": round(w.start, 3),
                    "end": round(w.end, 3),
                })
    duration = round(info.duration, 3)
    print(f"[whisper]  {mp3_path.stem}: {duration:.2f}s, {len(cues)} segments, {len(words)} words")
    return cues, words, duration


def write_srt(cues: list[dict], srt_path: Path) -> None:
    lines = []
    for idx, c in enumerate(cues, start=1):
        lines.append(f"{idx}\n{fmt_srt_time(c['start'])} --> {fmt_srt_time(c['end'])}\n{c['text']}\n")
    srt_path.write_text("\n".join(lines), encoding="utf-8")


async def main() -> None:
    force = "--force" in sys.argv
    scenes = json.loads(SCRIPT_PATH.read_text(encoding="utf-8"))
    print(f"Preparing {len(scenes)} chapters with {VOICE} (rate={RATE})...", flush=True)
    synth_results = []
    for scene in scenes:
        mp3_path = OUT_DIR / f"{scene['id']}.mp3"
        if mp3_path.exists() and mp3_path.stat().st_size > 10_000 and not force:
            print(f"[edge-tts] reusing {mp3_path.name}", flush=True)
            synth_results.append((scene, mp3_path, [], 0.0))
        else:
            mp3_path, edge_words, est_dur = await synth_scene(scene)
            synth_results.append((scene, mp3_path, edge_words, est_dur))

    model_name = os.environ.get("DEMO_WHISPER_MODEL", "tiny.en")
    print(f"Loading faster-whisper model ({model_name}, int8)...", flush=True)
    model = WhisperModel(model_name, device="cpu", compute_type="int8")

    manifest = []
    for scene, mp3_path, edge_words, est_dur in synth_results:
        cues, whisper_words, actual_dur = whisper_align(model, mp3_path)
        write_srt(cues, OUT_DIR / f"{scene['id']}.srt")
        manifest.append({
            "id": scene["id"],
            "chapter": scene["chapter"],
            "title": scene["title"],
            "viewport": scene["viewport"],
            "badge": scene["badge"],
            "text": scene["text"],
            "audioFile": f"voiceover/{scene['id']}.mp3",
            "srtFile": f"voiceover/{scene['id']}.srt",
            "durationSec": actual_dur,
            "cues": cues,
            "whisperWords": whisper_words,
            "edgeWords": edge_words,
        })

    total = round(sum(m["durationSec"] for m in manifest), 2)
    out_manifest = OUT_DIR / "manifest.json"
    out_manifest.write_text(json.dumps({"voice": VOICE, "totalDurationSec": total, "chapters": manifest}, indent=2), encoding="utf-8")
    print(f"\nDone! Total narration duration: {total:.2f}s ({total/60:.2f} min)")
    print(f"Manifest written to: {out_manifest}")


if __name__ == "__main__":
    asyncio.run(main())
