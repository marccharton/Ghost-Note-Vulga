// Les mots de la voix, sur une ligne, au-dessus de la légende des applis. Rien pendant les notes
import { useCurrentFrame } from 'remotion';
import { ZONE } from '../cadre';
import { colors, police } from '../theme';
import type { SousTitre } from '../voix/montage';

const CENTRE = (ZONE.gauche + ZONE.droite) / 2;

export const SousTitres: React.FC<{ textes: SousTitre[] }> = ({ textes }) => {
  const frame = useCurrentFrame();
  const actuel = textes.find((t) => frame >= t.de && frame < t.a);
  if (!actuel) return null;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <text x={CENTRE} y={ZONE.bas - 22} textAnchor="middle" fontSize={54} fill={colors.nuit} stroke={colors.socle[0]} strokeWidth={16} paintOrder="stroke" strokeLinejoin="round" style={{ ...police, letterSpacing: '-0.02em' }}>
        {actuel.texte}
      </text>
    </svg>
  );
};
