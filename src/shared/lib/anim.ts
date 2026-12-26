// Helpers d'animation. Toutes les frames sont relatives à la scène.
import { interpolate } from 'remotion';

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Avancement 0 → 1 entre start et start + dur
export const progress = (
  frame: number,
  start: number,
  dur: number,
  easing: (t: number) => number = (t) => t,
): number => interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing });
