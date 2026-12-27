// Glissement d'une note vers une autre. L'image et le son lisent la même liste d'étapes (audio.config.json).
export type EtapeGlissement = { t: number; rapport: number[] }; // t en secondes, rapport [3, 2] = quinte

// Hauteur en octaves au temps t. Même formule que scripts/generate-audio.mjs
export const octaves = (etapes: EtapeGlissement[], t: number): number => {
  const v = etapes.map((e) => Math.log2(e.rapport[0] / e.rapport[1]));
  const i = etapes.findIndex((e) => e.t > t);
  if (i === 0) return v[0];
  if (i < 0) return v[v.length - 1];
  const u = (t - etapes[i - 1].t) / (etapes[i].t - etapes[i - 1].t);
  return v[i - 1] + (v[i] - v[i - 1]) * (0.5 - 0.5 * Math.cos(Math.PI * u));
};
