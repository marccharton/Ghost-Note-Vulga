// Découpe de la voix. Les notes se jouent dans les blancs entre deux phrases, jamais sous la voix.
import type { Phrase } from '../../shared/voix/Voix';

// Enregistrements dans le Drive, à copier dans voix/ avant un rendu. Absents, l'épisode reste muet
const fichiers = require.context('./', true, /^\.\/voix\/.*\.wav$/);
export const enregistrement = (nom: string): string | undefined => {
  const cle = `./voix/${nom}.wav`;
  return fichiers.keys().includes(cle) ? (fichiers(cle) as string) : undefined;
};

export const ACCROCHE: Phrase[] = [
  { de: 0.25, a: 2.6, at: 3 }, // Do et sol, ça sonne bien ensemble
  { de: 2.9, a: 5, at: 112 }, // Mais do et do dièse, un peu moins
  { de: 5.08, a: 7.85, at: 212 }, // On dit que ça frotte. Eh bien, on va voir pourquoi
];

export const HARMONIQUES: Phrase[] = [
  { de: 0.12, a: 1.9, at: 2 }, // Un son, c'est une onde
  { de: 2.36, a: 8.9, at: 86 }, // Mais ce n'est pas juste une onde... des multiples de la première
  { de: 8.98, a: 11.7, at: 326 }, // On a donc F, la fondamentale
  { de: 12.5, a: 14.05, at: 434 }, // puis 2 fois F
  { de: 14.32, a: 15.5, at: 506 }, // 3 fois F
  { de: 15.66, a: 17.5, at: 566 }, // 4 fois F, etc.
  { de: 18.66, a: 21.6, at: 648 }, // Ces multiples, on appelle ça les harmoniques
];
