// Logo de la chaîne : Ghosty dans des cercles d'onde. Carré, pensé pour être recadré en rond (Instagram).
import { AbsoluteFill } from 'remotion';
import { GhostyCorps, GhostyVisage, type Expression, type Pose } from '../shared/ghosty/Ghosty';
import { SceneIso } from '../shared/iso/volumes';
import { colors } from '../shared/theme';

export type LogoProps = { fond: string; onde: string; opacite: number; expression: Expression; bras: 'enAir' | 'casque' | 'salut' };

const BRAS = {
  enAir: { left: [-5.6, 1.9], right: [5.4, 1.9] },
  casque: { left: [-4.6, 0.6], right: [4.6, 0.6] },
  salut: { left: [-4.9, -3], right: [5.7, 1.7] },
} satisfies Record<string, Pick<Pose, 'left' | 'right'>>;

export const Logo: React.FC<LogoProps> = ({ fond, onde, opacite, expression, bras }) => {
  const pose: Pose = { x: 540, y: 922, size: 1.95, tilt: 0.07, ...BRAS[bras], sway: 0.6, squash: 1 };
  return (
    <AbsoluteFill style={{ backgroundColor: fond, overflow: 'hidden' }}>
      <svg width={1080} height={1080} style={{ position: 'absolute' }}>
        {[330, 440].map((r, i) => (
          <circle key={r} cx={540} cy={540} r={r} fill="none" stroke={onde} strokeWidth={34 - i * 7} opacity={opacite * (1 - i * 0.22)} />
        ))}
      </svg>
      {/* la scène est en 1080 × 1920 : on cadre son milieu */}
      <div style={{ position: 'absolute', top: -420, width: 1080, height: 1920 }}>
        <SceneIso>
          <GhostyCorps pose={pose} />
        </SceneIso>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <GhostyVisage pose={pose} expression={expression} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const LOGOS: Record<string, LogoProps> = {
  'logo-bleu': { fond: colors.bleu, onde: colors.eau[1], opacite: 0.55, expression: 'content', bras: 'salut' },
  'logo-nuit': { fond: colors.nuit, onde: colors.bleu, opacite: 0.8, expression: 'ecoute', bras: 'casque' },
  'logo-jaune': { fond: colors.commun[1], onde: colors.creme, opacite: 0.7, expression: 'montre', bras: 'enAir' },
};
