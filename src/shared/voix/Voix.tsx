// La voix de Marc, découpée par phrases : on écarte les phrases pour laisser la place aux notes.
// Tout se repère sur l'enregistrement : `dit()` donne l'image où un mot est prononcé.
import { Audio, Sequence, interpolate } from 'remotion';
import { clamp } from '../lib/anim';

const FPS = 30;
// de, a : extrait de l'enregistrement, en secondes. at : image de la scène où il commence
export type Phrase = { de: number; a: number; at: number };

const duree = (p: Phrase) => Math.round((p.a - p.de) * FPS);

// Image de la scène où tombe l'instant `s` de l'enregistrement
export const dit = (phrases: Phrase[], s: number): number => {
  const p = phrases.find((q) => s >= q.de && s <= q.a);
  if (!p) throw new Error(`Aucune phrase à ${s} s`);
  return p.at + Math.round((s - p.de) * FPS);
};

// `src` vide : enregistrement absent (il n'est pas dans le dépôt), la scène reste muette
export const Voix: React.FC<{ src?: string; phrases: Phrase[] }> = ({ src, phrases }) =>
  src
    ? phrases.map((p) => (
        <Sequence key={p.at} from={p.at} durationInFrames={duree(p)} layout="none">
          <Audio src={src} trimBefore={Math.round(p.de * FPS)} volume={(f) => interpolate(f, [0, 1, duree(p) - 3, duree(p) - 1], [0, 1, 1, 0], clamp)} />
        </Sequence>
      ))
    : null;
