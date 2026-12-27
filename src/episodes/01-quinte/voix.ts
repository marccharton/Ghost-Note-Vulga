// Découpe de la voix. Les notes se jouent dans les blancs entre deux phrases, jamais sous la voix.
import type { Phrase } from '../../shared/voix/Voix';

// Enregistrements dans le Drive, à copier dans voix/ avant un rendu. Absents, l'épisode reste muet
const fichiers = require.context('./', true, /^\.\/voix\/.*\.wav$/);
export const enregistrement = (nom: string): string | undefined => {
  const cle = `./voix/${nom}.wav`;
  return fichiers.keys().includes(cle) ? (fichiers(cle) as string) : undefined;
};

export const ACCROCHE: Phrase[] = [
  { de: 0.28, a: 2.9, at: 12 }, // Do et sol, ça sonne bien ensemble
  { de: 3.3, a: 5.6, at: 130 }, // Mais do et do dièse, un peu moins
  { de: 5.74, a: 8.8, at: 229 }, // On dit que ça frotte. Eh bien, on va voir pourquoi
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

export const SOL_CACHE: Phrase[] = [
  { de: 0.2, a: 1.25, at: 8 }, // On part d'un do
  { de: 1.62, a: 3.7, at: 66 }, // 2 fois F, c'est encore un do
  { de: 4.04, a: 6.1, at: 156 }, // 3 fois F, c'est un sol
  { de: 6.88, a: 10, at: 250 }, // Quand on joue un do, il y a déjà un sol dedans
  { de: 11.28, a: 13.6, at: 396 }, // Le sol, c'est la troisième onde
  { de: 13.94, a: 16.7, at: 487 }, // Le do juste avant, c'est la deuxième onde
  { de: 16.92, a: 20.05, at: 592 }, // On dit qu'on a un rapport de 3 pour 2
  { de: 21.62, a: 24.88, at: 736 }, // Et plus le rapport est simple, plus c'est consonant
];

export const GLISSEMENT: Phrase[] = [
  { de: 0.18, a: 1.6, at: 10 }, // Prenons les harmoniques du do
  { de: 1.9, a: 5.75, at: 82 }, // À côté, on remet les mêmes, tout tombe donc en face
  { de: 6.98, a: 10.75, at: 228 }, // Maintenant, on glisse le deuxième do jusqu'au do dièse
  { de: 11.12, a: 12.85, at: 448 }, // Toutes les harmoniques se décalent
  { de: 14.08, a: 17.65, at: 500 }, // La première en commun n'arrive pas avant la 16e harmonique
  { de: 19.42, a: 23, at: 632 }, // Le ratio, c'est donc 16 pour 15
  { de: 24.88, a: 28.05, at: 745 }, // C'est plus compliqué que 3 pour 2, et donc ça frotte
  { de: 30.18, a: 32.1, at: 884 }, // Si on continue jusqu'au sol
  { de: 32.28, a: 34.85, at: 1042 }, // 3 pour 2, ça retombe en face
  { de: 36.38, a: 37.4, at: 1122 }, // Ça ne frotte plus
  { de: 38.04, a: 42.25, at: 1187 }, // Et en plus, do et sol s'entrecoupent à plein de fréquences différentes
];
