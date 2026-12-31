/**
 * Convert raw Playwright .webm recordings into clean CFR 30fps MP4 clips
 * inside demo-video/hyperframes/assets/captures/ and copy voiceover MP3s
 * into demo-video/hyperframes/assets/voiceover/.
 *
 * Uses local ffmpeg-static & ffprobe-static (no global FFmpeg required).
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';

const ROOT = path.resolve(import.meta.dirname, '..');
const CAPTURES_DIR = path.join(ROOT, 'captures');
const VOICEOVER_DIR = path.join(ROOT, 'voiceover');
const ASSETS_CAPTURES = path.join(ROOT, 'hyperframes', 'assets', 'captures');
const ASSETS_VOICEOVER = path.join(ROOT, 'hyperframes', 'assets', 'voiceover');
const MANIFEST_PATH = path.join(VOICEOVER_DIR, 'manifest.json');

fs.mkdirSync(ASSETS_CAPTURES, { recursive: true });
fs.mkdirSync(ASSETS_VOICEOVER, { recursive: true });

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

function probeDuration(filePath) {
  const out = execFileSync(
    ffprobeStatic.path,
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' },
  ).trim();
  return parseFloat(out) || 0;
}

for (const ch of manifest.chapters) {
  const srcAudio = path.join(VOICEOVER_DIR, `${ch.id}.mp3`);
  const dstAudio = path.join(ASSETS_VOICEOVER, `${ch.id}.mp3`);
  if (fs.existsSync(srcAudio)) {
    // Loudness-normalize voiceover to -16 LUFS for consistent, broadcast-clean narration
    execFileSync(
      ffmpegPath,
      [
        '-y',
        '-i', srcAudio,
        '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
        '-ar', '48000',
        '-b:a', '192k',
        dstAudio,
      ],
      { stdio: 'pipe' },
    );
    console.log(`[audio] normalized ${ch.id}.mp3`);
  }

  const srcWebm = path.join(CAPTURES_DIR, `${ch.id}.webm`);
  const dstMp4 = path.join(ASSETS_CAPTURES, `${ch.id}.mp4`);
  if (!fs.existsSync(srcWebm)) {
    console.log(`[warn]  missing capture: ${srcWebm}`);
    continue;
  }

  const rawDur = probeDuration(srcWebm);
  const targetDur = ch.durationSec + 0.8;
  const vfParts = ['fps=30', 'format=yuv420p'];

  // If raw recording is shorter than target narration, smoothly hold the final frame with tpad
  if (rawDur > 0 && rawDur < targetDur) {
    const pad = (targetDur - rawDur + 0.5).toFixed(2);
    vfParts.push(`tpad=stop_mode=clone:stop_duration=${pad}`);
  }

  execFileSync(
    ffmpegPath,
    [
      '-y',
      '-i', srcWebm,
      '-an',
      '-vf', vfParts.join(','),
      '-t', targetDur.toFixed(2),
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '18',
      '-movflags', '+faststart',
      dstMp4,
    ],
    { stdio: 'pipe' },
  );
  console.log(`[video] prepped ${ch.id}.mp4 (raw=${rawDur.toFixed(1)}s -> target=${targetDur.toFixed(1)}s)`);
}

console.log('\nCapture & audio preparation complete!');
