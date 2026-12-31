"""
Generate the voiceover (one MP3 per scene) and word timings for captions.

Uses the free Microsoft Edge text-to-speech voices via the `edge-tts` package.
Swap VOICE for another voice, or replace the MP3s in public/voiceover/ with a
human recording (keep the same file names) and re-run with --captions-only
after transcribing, if you go that route.

Run from the video/ folder:
    python scripts/voiceover.py
"""

import asyncio
import json
from pathlib import Path

import edge_tts

VOICE = "en-PH-RosaNeural"  # Filipino-English voice. Alternative: en-PH-JamesNeural
RATE = "+0%"

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = json.loads((ROOT / "src" / "script.json").read_text(encoding="utf-8"))
OUT = ROOT / "public" / "voiceover"
OUT.mkdir(parents=True, exist_ok=True)


async def make(scene: dict) -> dict:
    comm = edge_tts.Communicate(scene["text"], VOICE, rate=RATE, boundary="WordBoundary")
    words = []
    mp3 = OUT / f"{scene['id']}.mp3"
    with mp3.open("wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 10_000  # 100-ns units -> ms
                end = start + chunk["duration"] / 10_000
                words.append({"text": chunk["text"], "startMs": round(start), "endMs": round(end)})
    duration = words[-1]["endMs"] + 250 if words else 1000
    print(f"{scene['id']}: {duration} ms, {len(words)} words")
    return {"id": scene["id"], "file": f"voiceover/{scene['id']}.mp3", "durationMs": duration, "words": words}


async def main() -> None:
    manifest = [await make(s) for s in SCRIPT]
    (ROOT / "src" / "voiceover.json").write_text(json.dumps(manifest, indent=1), encoding="utf-8")


asyncio.run(main())
