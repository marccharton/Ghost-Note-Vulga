// Monte une scène à partir de la voix : les phrases s'enchaînent, et les notes se glissent dans les blancs.
// On décrit la suite, tout le reste (images de départ, durée de la scène) est calculé.
import type { Phrase } from './Voix';

const FPS = 30;
const AVANCE = 0.1; // on garde un souffle avant le premier mot
const TRAINE = 0.25; // et la fin naturelle du dernier
const MARGE = 3; // images entre la voix et une note

// dit : [début, fin] de la voix dans l'enregistrement, en secondes. d, pause : en images
type Element = { dit: [number, number] } | { note: string; d: number } | { pause: number };
export type Note = { de: number; a: number; d: number };

export const montage = (depart: number, elements: Element[], reste = 14, allure = 1) => {
  const phrases: Phrase[] = [];
  const notes: Record<string, Note> = {};
  let curseur = depart;
  elements.forEach((e) => {
    if ('dit' in e) {
      const [s, f] = e.dit;
      phrases.push({ de: s - AVANCE, a: f + TRAINE, at: curseur - Math.round(AVANCE * allure * FPS), allure });
      curseur += Math.round((f - s) * allure * FPS) + MARGE;
    } else if ('note' in e) {
      notes[e.note] = { de: curseur, a: curseur + e.d, d: e.d };
      curseur += e.d + MARGE;
    } else curseur += e.pause;
  });
  const note = (nom: string): Note => {
    if (!notes[nom]) throw new Error(`Note inconnue : ${nom}`);
    return notes[nom];
  };
  return { phrases, note, duree: curseur - MARGE + reste };
};
