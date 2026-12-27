// Bornes des scènes, en images. Accroche et harmoniques sont calées sur la voix, voir voix.ts.
import { progress } from '../../shared/lib/anim';

const durees = { accroche: 300, harmoniques: 790, solCache: 600, glissement: 764, chute: 200 };

let curseur = 0;
const borne = (number: number, durationInFrames: number) => {
  const from = curseur;
  curseur += durationInFrames;
  return { number, from, durationInFrames };
};

export const SCENES = {
  accroche: borne(1, durees.accroche),
  harmoniques: borne(2, durees.harmoniques),
  solCache: borne(3, durees.solCache),
  glissement: borne(4, durees.glissement),
  chute: borne(5, durees.chute),
};
export const TOTAL = curseur;

// Le décor d'une scène apparaît et s'efface ; Ghosty et le fond, eux, continuent
export const presence = (frame: number, duree: number) => Math.min(progress(frame, 0, 6), 1 - progress(frame, duree - 7, 7));
