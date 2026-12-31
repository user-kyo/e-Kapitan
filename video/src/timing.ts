import voiceover from "./voiceover.json";
import { FPS } from "./theme";

export type Word = { text: string; startMs: number; endMs: number };
export type VoiceScene = { id: string; file: string; durationMs: number; words: Word[] };

export const VO = voiceover as VoiceScene[];

/** Frames of silence before the voice starts in each scene. */
export const LEAD = 10;
/** Frames held after the voice ends. */
export const TAIL = 16;
/** Length of each transition between scenes (scenes overlap by this much). */
export const TRANSITION = 14;

export const getScene = (id: string): VoiceScene => {
  const s = VO.find((v) => v.id === id);
  if (!s) throw new Error(`No voiceover for ${id}. Run: python scripts/voiceover.py`);
  return s;
};

const msToFrames = (ms: number) => Math.round((ms / 1000) * FPS);

/** Scene length: voice + lead + tail, plus the transition overlap so nothing is cut off. */
export const sceneFrames = (id: string, extra = 0) =>
  LEAD + msToFrames(getScene(id).durationMs) + TAIL + extra;

const clean = (t: string) => t.toLowerCase().replace(/[^a-z0-9-]/g, "");

/**
 * Frame (inside the scene) when a word is spoken. `nth` picks a later repeat.
 * Falls back to `fallback` if the word is not found, so a script edit never crashes the video.
 */
export const wordAt = (id: string, word: string, nth = 0, fallback = 0): number => {
  const target = clean(word);
  const hits = getScene(id).words.filter((w) => clean(w.text) === target);
  const hit = hits[nth];
  return hit ? LEAD + msToFrames(hit.startMs) : fallback;
};
