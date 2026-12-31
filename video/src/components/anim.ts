import { Easing, interpolate, spring } from "remotion";
import { FPS } from "../theme";

/** Bouncy pop-in: 0 → 1 with a little overshoot, starting at `start`. */
export const pop = (frame: number, start: number, damping = 11) =>
  spring({ frame: frame - start, fps: FPS, config: { damping, stiffness: 170, mass: 0.7 } });

/** Calm settle: 0 → 1, no overshoot. */
export const settle = (frame: number, start: number, durationInFrames = 18) =>
  spring({ frame: frame - start, fps: FPS, durationInFrames, config: { damping: 200 } });

/** Linear-ish progress between two frames with ease-out, clamped. */
export const prog = (frame: number, start: number, end: number, ease = Easing.out(Easing.cubic)) =>
  interpolate(frame, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Quick exit: 1 → 0 over `len` frames, starting at `start`. */
export const exitAt = (frame: number, start: number, len = 8) =>
  1 - prog(frame, start, start + len, Easing.in(Easing.cubic));

export const lerp = (t: number, a: number, b: number) => a + (b - a) * t;
