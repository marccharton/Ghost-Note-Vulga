// Génère les WAV d'un épisode à partir de src/episodes/<slug>/audio.config.json
// Usage : node scripts/generate-audio.mjs 01-do-et-sol-sonnent-bien (cherche dans src/episodes puis src/essais)
//
// Types de sons :
//   "note" : chaque fréquence avec 8 harmoniques d'amplitude 1/n (timbre doux)
//   "sine" : sinus pur, pour isoler une harmonique
//   "glissement" : une note qui suit config.glissement, la même liste d'étapes que l'image
// Enveloppe : attaque 10 ms, relâchement 300 ms. Sortie mono 16 bits.

import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const slug = process.argv[2];
if (!slug) {
  console.error('Usage : node scripts/generate-audio.mjs <slug-episode>');
  process.exit(1);
}

const episodeDir = ['episodes', 'essais'].map((d) => join(root, 'src', d, slug)).find((d) => existsSync(d));
if (!episodeDir) {
  console.error(`Dossier introuvable : ${slug}`);
  process.exit(1);
}
const config = JSON.parse(readFileSync(join(episodeDir, 'audio.config.json'), 'utf8'));
const sampleRate = config.sampleRate ?? 48000;
const outDir = join(episodeDir, 'audio');
mkdirSync(outDir, { recursive: true });

const HARMONICS = 8;

// Hauteur du glissement en octaves au temps t. Même formule que src/shared/lib/glissement.ts
function octaves(etapes, t) {
  const v = etapes.map((e) => Math.log2(e.rapport[0] / e.rapport[1]));
  const i = etapes.findIndex((e) => e.t > t);
  if (i === 0) return v[0];
  if (i < 0) return v[v.length - 1];
  const u = (t - etapes[i - 1].t) / (etapes[i].t - etapes[i - 1].t);
  return v[i - 1] + (v[i] - v[i - 1]) * (0.5 - 0.5 * Math.cos(Math.PI * u));
}
const ATTACK = 0.01;
const RELEASE = 0.3;

function render(sound) {
  const length = Math.round(sound.duration * sampleRate);
  const data = new Float32Array(length);
  const partials = [];
  const phases = sound.type === 'glissement' ? new Float64Array(length) : null;
  if (phases) {
    for (let i = 1; i < length; i++) phases[i] = phases[i - 1] + (config.f0 * 2 ** octaves(config.glissement, i / sampleRate)) / sampleRate;
  }
  for (const f of phases ? [1] : sound.freqs) {
    if (sound.type === 'sine') {
      partials.push({ freq: f, amp: 1 });
    } else {
      for (let n = 1; n <= HARMONICS; n++) partials.push({ freq: f * n, amp: 1 / n });
    }
  }
  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    let v = 0;
    for (const p of partials) v += p.amp * Math.sin(2 * Math.PI * p.freq * (phases ? phases[i] : t));
    const env = Math.min(1, t / ATTACK, (sound.duration - t) / RELEASE);
    data[i] = v * Math.max(0, env);
  }
  // Normalisation à -3 dBFS
  let peak = 0;
  for (const v of data) peak = Math.max(peak, Math.abs(v));
  const gain = peak > 0 ? 0.707 / peak : 0;
  for (let i = 0; i < length; i++) data[i] *= gain;
  return data;
}

function toWav(samples) {
  const buffer = Buffer.alloc(44 + samples.length * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + samples.length * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  return buffer;
}

for (const sound of config.sounds) {
  const file = join(outDir, `${sound.id}.wav`);
  writeFileSync(file, toWav(render(sound)));
  console.log(`✓ ${sound.id}.wav (${sound.duration} s)`);
}
console.log(`${config.sounds.length} sons générés dans ${outDir}`);
