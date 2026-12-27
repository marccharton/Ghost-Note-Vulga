// Fichier de sous-titres d'un épisode, calé sur la vidéo entière.
// Usage : node scripts/generer-srt.mjs 01-do-et-sol-sonnent-bien sortie.srt
// Les scènes sont lues dans l'ordre où voix.ts les exporte.
import { readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

const [slug, sortie] = process.argv.slice(2);
if (!slug || !sortie) throw new Error('Usage : node scripts/generer-srt.mjs <slug> <sortie.srt>');
const racine = new URL('../src/', import.meta.url);
const charge = (fichier, requis) => {
  const js = ts.transpileModule(readFileSync(new URL(fichier, racine), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports = {};
  new Function('exports', 'require', js)(exports, requis);
  return exports;
};
const montage = charge('shared/voix/montage.ts', () => ({}));
const requis = Object.assign(() => montage, { context: () => Object.assign(() => '', { keys: () => [] }) });
const scenes = Object.values(charge(`episodes/${slug}/voix.ts`, requis)).filter((s) => s?.sousTitres);

let debut = 0;
const cues = [];
scenes.forEach(({ sousTitres, duree }) => {
  sousTitres.forEach(({ de, a, texte }) => {
    const avant = cues.at(-1);
    // on recolle les morceaux d'une même phrase, jusqu'à la ponctuation
    if (avant && avant.a === de + debut && !/[.,?!]$/.test(avant.texte)) Object.assign(avant, { a: a + debut, texte: `${avant.texte} ${texte}` });
    else cues.push({ de: de + debut, a: a + debut, texte });
  });
  debut += duree;
});

const temps = (image) => new Date(Math.round((image / 30) * 1000)).toISOString().slice(11, 23).replace('.', ',');
// deux lignes au-delà de 42 caractères, coupées au plus près du milieu
const lignes = (t) => {
  if (t.length <= 42) return t;
  const espaces = [...t.matchAll(/ /g)].map((m) => m.index);
  const c = espaces.reduce((m, i) => (Math.abs(i - t.length / 2) < Math.abs(m - t.length / 2) ? i : m));
  return `${t.slice(0, c)}\n${t.slice(c + 1)}`;
};
writeFileSync(sortie, cues.map((c, i) => `${i + 1}\n${temps(c.de)} --> ${temps(c.a)}\n${lignes(c.texte)}\n`).join('\n'));
console.log(`${cues.length} sous-titres, vidéo de ${temps(debut)}`);
