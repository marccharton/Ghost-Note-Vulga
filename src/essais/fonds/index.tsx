// Essai : cinq fonds derrière les scènes de la vidéo 1. Fond 0 = le fond actuel
import '../../shared/text/police';
import { AbsoluteFill, Freeze, Sequence, useCurrentFrame } from 'remotion';
import { SCENES } from '../../episodes/01-do-et-sol-sonnent-bien/scenes';
import { Accroche } from '../../episodes/01-do-et-sol-sonnent-bien/scenes/Accroche';
import { Chute } from '../../episodes/01-do-et-sol-sonnent-bien/scenes/Chute';
import { Glissement } from '../../episodes/01-do-et-sol-sonnent-bien/scenes/Glissement';
import { Harmoniques } from '../../episodes/01-do-et-sol-sonnent-bien/scenes/Harmoniques';
import { SolCache } from '../../episodes/01-do-et-sol-sonnent-bien/scenes/SolCache';
import { Ondes, cercleOnde } from '../../shared/decor/Ondes';
import type { EpisodeMeta } from '../../shared/episode';
import { ISO } from '../../shared/iso/projection';
import { Bloc, SceneIso } from '../../shared/iso/volumes';
import { colors, police } from '../../shared/theme';

export const meta: EpisodeMeta = { id: 'essai-fonds', slug: 'fonds', title: 'Essai : fonds', durationInFrames: 3700, fps: 30, width: 1080, height: 1920 };

const T = 2.2; // l'instant figé, en secondes
const plein: React.CSSProperties = { position: 'absolute', inset: 0 };

// 1. Une trame de points, posée sur la grille isométrique. L'onde passe dedans : les points grossissent sur son passage
const Points: React.FC = () => (
  <svg width={1080} height={1920} style={plein}>
    {Array.from({ length: 66 }, (_, j) =>
      Array.from({ length: 21 }, (_l, i) => {
        const x = i * 54 + (j % 2) * 27;
        const y = j * 30;
        const d = Math.hypot(x - 540, (y - 980) * 1.15);
        const titre = Math.min(1, Math.max(0, (y - 400) / 160)); // le titre reste net
        const onde = titre * Math.max(0, Math.cos(d / 62 - T * 3)) ** 2;
        return <circle key={`${i}-${j}`} cx={x} cy={y} r={2.6 + onde * 6.5} fill={colors.bleu} opacity={(0.05 + 0.09 * titre) + onde * 0.24} />;
      }),
    )}
  </svg>
);

// 2. La mer. Au loin, un soleil pâle qui se lève, avec des halos concentriques qui pulsent comme une onde, et des nuages ronds.
// À la surface, une ligne d'écume et des reflets. La dernière vague passe devant la scène
const vague = (x: number, k: number) => 1190 + k * 150 + Math.sin(x / (190 - k * 12) + k * 1.9 + T) * (30 + k * 4) + Math.sin(x / 83 + k * 2.7) * 9;
const Vague: React.FC<{ k: number }> = ({ k }) => {
  const crete = Array.from({ length: 55 }, (_, i) => `${i * 20} ${vague(i * 20, k).toFixed(1)}`).join('L');
  return (
    <>
      <path d={`M${crete}L1080 1920L0 1920Z`} fill={colors.eau[[0, 0, 1, 1, 2][k]]} opacity={k === 4 ? 0.92 : 0.6 + k * 0.08} />
      <path d={`M${crete}`} fill="none" stroke={colors.socle[0]} strokeWidth={5 + k} opacity={0.75} />
      {[0, 1, 2, 3].map((i) => {
        const x = (i * 290 + k * 137 + T * 20) % 1080;
        const w = 46 + ((i * 37 + k * 23) % 50);
        return <path key={i} d={`M${x} ${vague(x, k) + 48 + (i % 2) * 26}q${w / 2} -11 ${w} 0`} fill="none" stroke={colors.socle[0]} strokeWidth={6} strokeLinecap="round" opacity={0.6} />;
      })}
    </>
  );
};
const Nuage: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={colors.socle[0]} opacity={o}>
    <rect x={-110} y={-34} width={220} height={68} rx={34} />
    <circle cx={-32} cy={-38} r={48} />
    <circle cx={38} cy={-26} r={36} />
  </g>
);
const Mer: React.FC = () => (
  <svg width={1080} height={1920} style={plein}>
    {[760, 610, 470].map((r, i) => (
      <path key={r} d={cercleOnde(540, 1160, r, 9 + r * 0.012, i, T)} fill={colors.eau[0]} opacity={0.3 + i * 0.12} />
    ))}
    <circle cx={540} cy={1160} r={345} fill={colors.socle[0]} opacity={0.85} />
    <Nuage x={150} y={620} s={1} o={0.95} />
    <Nuage x={965} y={760} s={0.8} o={0.85} />
    <Nuage x={70} y={985} s={0.62} o={0.8} />
    {[0, 1, 2, 3].map((k) => (
      <Vague key={k} k={k} />
    ))}
  </svg>
);
const MerDevant: React.FC = () => (
  <svg width={1080} height={1920} style={plein}>
    <Vague k={4} />
  </svg>
);

// 3. Les mêmes cercles, mais pleins et ton sur ton : plus de traits, juste des halos qui s'emboîtent
const Halos: React.FC = () => (
  <svg width={1080} height={1920} style={plein}>
    {[1180, 960, 760, 570, 400].map((r, i) => (
      <path key={r} d={cercleOnde(540, 1000, r, 16 + r * 0.022, i, T)} fill={i % 2 ? colors.eau[0] : colors.eau[1]} opacity={i % 2 ? 0.55 : 0.2} />
    ))}
  </svg>
);

// 4. Une architecture au loin : de grandes barres et des escaliers, presque de la couleur du fond
const D = -30;
const BARRES = [
  { u: -17.5, haut: 560 }, { u: -13.5, haut: 700 }, { u: -9.5, haut: 840 }, { u: -5.5, haut: 1000 }, { u: -1.5, haut: 1160 },
  { u: 2.5, haut: 1060 }, { u: 6.5, haut: 900 }, { u: 10.5, haut: 620 }, { u: 14.5, haut: 760 }, { u: 18.5, haut: 500 },
];
const Architecture: React.FC = () => (
  <div style={{ ...plein, opacity: 0.38 }}>
    <SceneIso>
      {BARRES.map(({ u, haut }, i) => {
        const s = D + (i % 2) * 4;
        const [x, y] = [(s + u) / 2, (s - u) / 2];
        const z = s / 2 + (ISO.cy - haut) / ISO.scale;
        return <Bloc key={u} min={[x - 2, y - 2, z - 70]} max={[x + 2, y + 2, z]} tons={i % 3 === 1 ? colors.clair : colors.socle} />;
      })}
    </SceneIso>
  </div>
);

const FONDS = [null, Points, Mer, Halos, Architecture];

const ORDRE = [
  { ...SCENES.accroche, Scene: Accroche, vue: 90 },
  { ...SCENES.harmoniques, Scene: Harmoniques, vue: 245 },
  { ...SCENES.solCache, Scene: SolCache, vue: 640 },
  { ...SCENES.glissement, Scene: Glissement, vue: 1090 },
  { ...SCENES.chute, Scene: Chute, vue: 150 },
];

// Image = 10 × fond + scène
export const Episode: React.FC = () => {
  const n = useCurrentFrame();
  const fond = Math.floor(n / 10) % FONDS.length;
  const { from, durationInFrames, Scene, vue } = ORDRE[(n % 10) % ORDRE.length];
  const Fond = FONDS[fond];
  return (
    <AbsoluteFill style={{ backgroundColor: colors.creme }}>
      <Freeze frame={66}>{Fond ? <Fond /> : <Ondes cx={480} cy={960} />}</Freeze>
      <div style={{ ...police, position: 'absolute', top: 128, width: '100%', textAlign: 'center', fontSize: 62, letterSpacing: '-0.03em', color: colors.bleu }}>Ghost-Note</div>
      <Freeze frame={from + vue}>
        <Sequence from={from} durationInFrames={durationInFrames}>
          <Scene />
        </Sequence>
      </Freeze>
      {fond === 2 ? <MerDevant /> : null}
    </AbsoluteFill>
  );
};
