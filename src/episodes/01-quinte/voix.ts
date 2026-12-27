// Découpe de la voix. Les notes se jouent dans les blancs entre deux phrases, jamais sous la voix.
import { montage } from '../../shared/voix/montage';

// Enregistrements dans le Drive, à copier dans voix/ avant un rendu. Absents, l'épisode reste muet
const fichiers = require.context('./', true, /^\.\/voix\/.*\.wav$/);
export const enregistrement = (nom: string): string | undefined => {
  const cle = `./voix/${nom}.wav`;
  return fichiers.keys().includes(cle) ? (fichiers(cle) as string) : undefined;
};

const ALLURE = 1 / 1.125; // les repères ont été pris sur une voix ralentie ; ici, vitesse d'origine
export const ACCROCHE = montage(15, [
  { dit: [0.38, 2.68], texte: ['Do et sol,', 'ça sonne bien ensemble.'] },
  { note: 'sol', d: 36 },
  { pause: 7 },
  { dit: [3.4, 5.32], texte: ['Mais do et do dièse,', 'un peu moins.'] },
  { note: 'diese', d: 36 },
  { dit: [5.84, 6.86], texte: ['On dit que ça frotte.'] },
  { pause: 13 },
  { dit: [7.44, 8.58], texte: ['Eh bien, on va voir pourquoi.'] },
], 20, ALLURE);

// Les scènes 2 à 5 démarrent à l'image 18 : la vague de transition a le temps de passer
export const HARMONIQUES = montage(18, [
  { dit: [0.24, 1.86], texte: ['Un son, c’est une onde.'] },
  { note: 'f', d: 28 },
  { dit: [2.78, 5.3], texte: ['Mais ce n’est pas', 'juste une onde.'] },
  { pause: 4 },
  { dit: [5.76, 7.48], texte: ['C’est une onde,', 'plus plein d’autres,'] },
  { pause: 3 },
  { dit: [7.92, 9.82], texte: ['qui sont des multiples', 'de la première.'] },
  { note: 'tout', d: 42 },
  { dit: [10.2, 12.94], texte: ['On a donc F,', 'la fondamentale,'] },
  { note: 'f1', d: 27 },
  { dit: [14.14, 15.6], texte: ['puis 2 fois F,'] },
  { note: 'f2', d: 27 },
  { dit: [16.22, 17.26], texte: ['3 fois F,'] },
  { note: 'f3', d: 27 },
  { dit: [17.74, 19.44], texte: ['4 fois F, etc.'] },
  { note: 'f4', d: 29 },
  { dit: [21.1, 24.06], texte: ['Ces multiples, on appelle ça', 'les harmoniques.'] },
  { note: 'fin', d: 46 },
], 14, ALLURE);

export const SOL_CACHE = montage(18, [
  { dit: [0.34, 1.1], texte: ['On part d’un do.'] },
  { note: 'f1', d: 28 },
  { dit: [1.94, 3.92], texte: ['2 fois F, c’est encore un do.'] },
  { note: 'f2', d: 28 },
  { dit: [4.66, 6.64], texte: ['3 fois F, c’est un sol.'] },
  { note: 'f3', d: 30 },
  { dit: [7.84, 11], texte: ['Quand on joue un do,', 'il y a déjà un sol dedans.'] },
  { note: 'tout', d: 56 },
  { dit: [12.8, 15.06], texte: ['Le sol, c’est', 'la troisième onde.'] },
  { note: 'sol', d: 24 },
  { dit: [15.8, 18.5], texte: ['Le do juste avant,', 'c’est la deuxième onde.'] },
  { note: 'do', d: 24 },
  { dit: [19.16, 22.2], texte: ['On dit qu’on a un rapport', 'de 3 pour 2.'] },
  { note: 'quinte', d: 42 },
  { dit: [24.42, 26.06], texte: ['Et plus le rapport est simple,'] },
  { pause: 5 },
  { dit: [26.66, 27.86], texte: ['plus c’est consonant.'] },
  { note: 'fin', d: 50 },
], 14, ALLURE);

export const GLISSEMENT = montage(18, [
  { dit: [0.3, 1.56], texte: ['Prenons les harmoniques du do.'] },
  { note: 'do', d: 26 },
  { dit: [2.26, 4.12], texte: ['À côté, on remet les mêmes,'] },
  { pause: 8 },
  { dit: [4.82, 6.26], texte: ['tout tombe donc en face.'] },
  { note: 'unisson', d: 28 },
  { dit: [7.96, 11.84], texte: ['Maintenant, on glisse', 'le deuxième do', 'jusqu’au do dièse.'] },
  { note: 'versDiese', d: 100 },
  { dit: [12.62, 14.24], texte: ['Toutes les harmoniques', 'se décalent.'] },
  { pause: 6 },
  { dit: [15.94, 19.6], texte: ['La première en commun', 'n’arrive pas avant', 'la 16e harmonique.'] },
  { note: 'seize', d: 26 },
  { dit: [21.96, 25.66], texte: ['Le ratio, c’est donc', '16 pour 15.'] },
  { pause: 8 },
  { dit: [28.1, 29.8], texte: ['C’est plus compliqué', 'que 3 pour 2,'] },
  { pause: 6 },
  { dit: [30.42, 31.3], texte: ['et donc ça frotte.'] },
  { note: 'frotte', d: 44 },
  { dit: [34.08, 35.94], texte: ['Si on continue jusqu’au sol,'] },
  { note: 'versSol', d: 94 },
  { dit: [36.44, 39.02], texte: ['3 pour 2,', 'ça retombe en face.'] },
  { pause: 6 },
  { dit: [41.02, 41.78], texte: ['Ça ne frotte plus.'] },
  { note: 'quinte', d: 36 },
  { dit: [42.92, 47.28], texte: ['Et en plus, do et sol', 's’entrecoupent à plein', 'de fréquences différentes.'] },
  { pause: 4 },
  { note: 'serie', d: 56 },
  { note: 'fin', d: 46 },
], 14, ALLURE);

export const CHUTE = montage(18, [
  { dit: [0.22, 3.46], texte: ['Et donc voilà pourquoi', 'do et sol, ça sonne bien', 'ensemble,'] },
  { note: 'ensemble', d: 40 },
  { dit: [3.78, 7.8], texte: ['tout simplement parce que', 'le sol, en fait,', 'est déjà dans do,'] },
  { note: 'dedans', d: 44 },
  { dit: [8.1, 9.86], texte: ['et il apparaît rapidement.'] },
  { note: 'fin', d: 78 },
], 6, ALLURE);
