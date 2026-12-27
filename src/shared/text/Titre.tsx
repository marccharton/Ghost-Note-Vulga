import { spring } from 'remotion';
import { progress } from '../lib/anim';
import { colors, police } from '../theme';

// « Ghost-Note » puis le titre de la scène sur deux lignes, la seconde en couleur.
// `marque={false}` garde la place de « Ghost-Note » sans l'afficher, quand plusieurs titres se succèdent
export const Titre: React.FC<{ frame: number; fps: number; lignes: [string, string]; couleur: string; marque?: boolean; protege?: boolean }> = ({ frame, fps, lignes, couleur, marque = true, protege = false }) => (
  <div style={{ ...police, position: 'absolute', top: protege ? 278 : 128, width: '100%', textAlign: 'center', color: colors.nuit, letterSpacing: '-0.03em' }}>
    {protege ? null : <div style={{ fontSize: 62, color: colors.bleu, opacity: marque ? progress(frame, 0, 8) : 0, marginBottom: 6 }}>Ghost-Note</div>}
    {lignes.map((t, i) => {
      const s = spring({ frame: frame - 3 - i * 5, fps, config: { damping: 13, stiffness: 150 } });
      return (
        <div key={t} style={{ whiteSpace: 'nowrap', fontSize: Math.min(protege ? 118 : 132, t.length > 14 ? 1780 / t.length : 132), lineHeight: 0.96, color: i ? couleur : undefined, opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * 70}px) scale(${0.85 + 0.15 * s})` }}>
          {t}
        </div>
      );
    })}
  </div>
);
