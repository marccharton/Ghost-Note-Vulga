import { AbsoluteFill, useVideoConfig } from 'remotion';
import { progress } from '../lib/anim';
import { Titre } from './Titre';

export type TitreMinute = { de: number; a: number; lignes: [string, string]; couleur: string };

// Titres qui se succèdent dans une scène. « Ghost-Note » est affiché une fois pour tout l'épisode
export const Titres: React.FC<{ frame: number; titres: TitreMinute[] }> = ({ frame, titres }) => {
  const { fps } = useVideoConfig();
  const t = titres.find((k) => frame >= k.de && frame < k.a);
  if (!t) return null;
  return (
    <AbsoluteFill style={{ opacity: 1 - progress(frame, t.a - 5, 5) }}>
      <Titre key={t.de} frame={frame - t.de + 3} fps={fps} lignes={t.lignes} couleur={t.couleur} marque={false} />
    </AbsoluteFill>
  );
};
