// Essai : cinq fonds derrière la même scène, une image par fond. 0 = le fond actuel
import '../../shared/text/police';
import { AbsoluteFill, Freeze, useCurrentFrame } from 'remotion';
import { Harmoniques } from '../../episodes/01-quinte/scenes/Harmoniques';
import { Ondes, cercleOnde } from '../../shared/decor/Ondes';
import type { EpisodeMeta } from '../../shared/episode';
import { ISO } from '../../shared/iso/projection';
import { Bloc, SceneIso } from '../../shared/iso/volumes';
import { colors, police } from '../../shared/theme';

export const meta: EpisodeMeta = { id: 'essai-fonds', slug: 'fonds', title: 'Essai : fonds', durationInFrames: 300, fps: 30, width: 1080, height: 1920 };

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
        const onde = Math.max(0, Math.cos(d / 62 - T * 3)) ** 2;
        return <circle key={`${i}-${j}`} cx={x} cy={y} r={2.6 + onde * 6.5} fill={colors.bleu} opacity={0.14 + onde * 0.24} />;
      }),
    )}
  </svg>
);

// 2. La mer : des couches d'eau en bas de l'écran, la scène flotte dessus
const Mer: React.FC = () => (
  <svg width={1080} height={1920} style={plein}>
    {[0, 1, 2, 3, 4].map((k) => {
      const haut = 1190 + k * 150;
      const pts = Array.from({ length: 55 }, (_, i) => {
        const x = i * 20;
        return `${x} ${(haut + Math.sin(x / (190 - k * 12) + k * 1.9 + T) * (30 + k * 4) + Math.sin(x / 83 + k * 2.7) * 9).toFixed(1)}`;
      });
      return <path key={k} d={`M${pts.join('L')}L1080 1920L0 1920Z`} fill={colors.eau[k < 2 ? 0 : k < 4 ? 1 : 2]} opacity={0.5 + k * 0.08} />;
    })}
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

export const Episode: React.FC = () => {
  const Fond = FONDS[useCurrentFrame() % FONDS.length];
  return (
    <AbsoluteFill style={{ backgroundColor: colors.creme }}>
      <Freeze frame={66}>{Fond ? <Fond /> : <Ondes cx={480} cy={960} />}</Freeze>
      <div style={{ ...police, position: 'absolute', top: 128, width: '100%', textAlign: 'center', fontSize: 62, letterSpacing: '-0.03em', color: colors.bleu }}>Ghost-Note</div>
      <Freeze frame={245}>
        <Harmoniques />
      </Freeze>
    </AbsoluteFill>
  );
};
