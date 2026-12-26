// Le mouvement de Ghosty : une liste d'étapes, et tout le vivant (flottement, clignements, chant, tremblement) s'ajoute seul.
import { Easing, interpolate } from 'remotion';
import { clamp } from '../lib/anim';
import type { Expression, Pose } from './Ghosty';

export type Etape = { at: number; x: number; y: number; tilt: number; left: [number, number]; right: [number, number]; face: Expression; size?: number };

// Raccourcis de bras, voir charte/GHOSTY.md
export const BRAS = {
  casque: { left: [-4.6, 0.6], right: [4.6, 0.6] },
  montreGauche: { left: [-6, -1.4], right: [4.6, -2.8] },
  enAir: { left: [-5, 1.6], right: [4.7, 1.6] },
  chant: { left: [-5.4, 0.8], right: [4.7, 1.8] },
  repos: { left: [-4.6, -2.6], right: [4.6, -2.6] },
} satisfies Record<string, Pick<Etape, 'left' | 'right'>>;

type Options = {
  trajet: Etape[];
  horloge?: number; // image de départ de la scène dans l'épisode : le flottement ne saute pas d'une scène à l'autre
  chants?: [number, number][]; // de, à
  tremble?: [number, number][];
  clignements?: number[];
};

const doux = Easing.inOut(Easing.cubic);
const pendant = (frame: number, plages: [number, number][], bord: number) =>
  plages.reduce((m, [a, b]) => Math.max(m, interpolate(frame, [a, a + bord, b - bord, b], [0, 1, 1, 0], clamp)), 0);

export const ghostyA = (frame: number, { trajet, horloge = 0, chants = [], tremble = [], clignements = [] }: Options) => {
  const at = trajet.map((e) => e.at);
  const lire = (f: number, v: (e: Etape) => number) => interpolate(f, at, trajet.map(v), { ...clamp, easing: doux });
  const f = frame + horloge;
  const x = lire(frame, (e) => e.x);
  const vx = x - lire(frame - 1, (e) => e.x);
  const vy = lire(frame, (e) => e.y) - lire(frame - 1, (e) => e.y);
  const chant = pendant(frame, chants, 10);
  const battement = Math.sin((f / 15) * Math.PI);
  const pose: Pose = {
    x: x + Math.sin(f / 17) * 5 + Math.sin(frame * 2.4) * 3.5 * pendant(frame, tremble, 6),
    y: lire(frame, (e) => e.y) + Math.sin(f / 11) * 9 - Math.abs(battement) * 14 * chant,
    size: lire(frame, (e) => e.size ?? 0.62),
    tilt: lire(frame, (e) => e.tilt) - Math.max(-0.32, Math.min(0.32, vx * 0.012)) + Math.sin((f / 30) * Math.PI) * 0.12 * chant,
    left: [lire(frame, (e) => e.left[0]), lire(frame, (e) => e.left[1]) + Math.sin(f / 8) * 0.25],
    right: [lire(frame, (e) => e.right[0]), lire(frame, (e) => e.right[1]) + Math.sin(f / 8 + 1) * 0.25],
    sway: f / 9 - vx * 0.03,
    squash: 1 + Math.min(0.14, Math.abs(vy) * 0.008),
  };
  // l'expression change au début du mouvement, cachée par un clignement
  let face = trajet[0].face;
  let blink = 0;
  trajet.forEach((e, i) => {
    if (i === 0) return;
    const avant = trajet[i - 1];
    const m = Math.round(avant.at + Math.min(6, (e.at - avant.at) / 2));
    if (frame >= m) face = e.face;
    if (e.face !== avant.face) blink = Math.max(blink, 1 - Math.abs(frame - m) / 3);
  });
  clignements.forEach((c) => (blink = Math.max(blink, 1 - Math.abs(frame - c) / 3)));
  return { pose, face, blink, mouth: 0.55 + 0.45 * Math.abs(battement) };
};
