// Logo de la chaîne : Ghosty dans des cercles d'onde. Carré, pensé pour être recadré en rond (Instagram).
import { AbsoluteFill } from 'remotion';
import { cercleOnde } from '../shared/decor/Ondes';
import { GhostyCorps, GhostyVisage, type Expression, type Pose } from '../shared/ghosty/Ghosty';
import { Note } from '../shared/ghosty/NotesMusique';
import { SceneIso } from '../shared/iso/volumes';
import { colors } from '../shared/theme';

export type LogoProps = { fond: string; onde: string; opacite: number; expression: Expression; bras: 'enAir' | 'casque' | 'salut'; notes?: boolean };

// Jamais de jaune : il se perdrait sur le fond du logo
const NOTES = [
  { x: 330, y: 188, s: 2.4, r: -14, c: colors.do[1], double: true },
  { x: 548, y: 122, s: 2.1, r: 6, c: colors.bleu, double: false },
  { x: 715, y: 172, s: 2.4, r: 14, c: colors.sol[1], double: true },
  { x: 150, y: 640, s: 2.4, r: -12, c: colors.sol[1], double: false },
  { x: 925, y: 610, s: 2.5, r: 12, c: colors.do[1], double: false },
  { x: 225, y: 830, s: 1.9, r: -8, c: colors.bleu, double: true },
  { x: 850, y: 815, s: 1.9, r: 10, c: colors.bleu, double: true },
];

// Les cercles des vidéos, figés au passage d'une impulsion : ils ondulent, et s'effacent en s'éloignant du centre
const CERCLES = Array.from({ length: 7 }, (_, i) => {
  const r = 215 + i * 62;
  return { r, pulse: Math.exp(-(((r - 345) / 60) ** 2)) };
});

const BRAS = {
  enAir: { left: [-5.6, 1.9], right: [5.4, 1.9] },
  casque: { left: [-4.6, 0.6], right: [4.6, 0.6] },
  salut: { left: [-4.9, -3], right: [5.7, 1.7] },
} satisfies Record<string, Pick<Pose, 'left' | 'right'>>;

export const Logo: React.FC<LogoProps> = ({ fond, onde, opacite, expression, bras, notes = false }) => {
  const pose: Pose = { x: 540, y: notes ? 975 : 922, size: notes ? 1.66 : 1.95, tilt: 0.07, ...BRAS[bras], sway: 0.6, squash: 1 };
  return (
    <AbsoluteFill style={{ backgroundColor: fond, overflow: 'hidden' }}>
      <svg width={1080} height={1080} style={{ position: 'absolute' }}>
        {CERCLES.map(({ r, pulse }, i) => (
          <path key={r} d={cercleOnde(540, 560, r + pulse * 10, 9 + r * 0.02 + pulse * 9, i, 1.1)} fill="none" stroke={onde} strokeWidth={17 + pulse * 17} opacity={opacite * (1 - i / CERCLES.length) ** 1.3} />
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
      {notes ? (
        <svg width={1080} height={1080} style={{ position: 'absolute' }}>
          {NOTES.map((n) => (
            <g key={`${n.x}`} transform={`translate(${n.x} ${n.y}) rotate(${n.r}) scale(${n.s})`} fill={n.c} stroke={n.c}>
              <Note double={n.double} />
            </g>
          ))}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

export const LOGOS: Record<string, LogoProps> = {
  'logo-bleu': { fond: colors.bleu, onde: colors.eau[1], opacite: 0.85, expression: 'content', bras: 'salut' },
  'logo-nuit': { fond: colors.nuit, onde: colors.bleu, opacite: 1, expression: 'ecoute', bras: 'casque' },
  'logo-jaune': { fond: colors.commun[1], onde: colors.creme, opacite: 1, expression: 'content', bras: 'enAir', notes: true },
};
