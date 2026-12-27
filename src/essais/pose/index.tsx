// Essai : où poser les objets ? Quatre façons de garder l'eau sans l'effet « case qui flotte au-dessus de la mer »
import '../../shared/text/police';
import { AbsoluteFill, Freeze, Sequence, useCurrentFrame } from 'remotion';
import { SCENES } from '../../episodes/01-do-et-sol-sonnent-bien/scenes';
import { Accroche } from '../../episodes/01-do-et-sol-sonnent-bien/scenes/Accroche';
import { Glissement } from '../../episodes/01-do-et-sol-sonnent-bien/scenes/Glissement';
import { SolCache } from '../../episodes/01-do-et-sol-sonnent-bien/scenes/SolCache';
import { Mer, MerDevant } from '../fonds/Mer';
import { cercleOnde } from '../../shared/decor/Ondes';
import type { EpisodeMeta } from '../../shared/episode';
import { Bloc, SceneIso } from '../../shared/iso/volumes';
import { colors, police } from '../../shared/theme';

export const meta: EpisodeMeta = { id: 'essai-pose', slug: 'pose', title: 'Essai : poser les objets', durationInFrames: 3900, fps: 30, width: 1080, height: 1920 };

const PLEIN: React.CSSProperties = { position: 'absolute', inset: 0 };
const T = 2.2;
const APLATI = 0.577; // un cercle posé au sol, vu en isométrique
const CENTRE = { x: 540, y: 1410 }; // le pied des objets

const Halos: React.FC<{ y: number }> = ({ y }) => (
  <>
    {[760, 610, 470].map((r, i) => (
      <path key={r} d={cercleOnde(540, y, r, 9 + r * 0.012, i, T)} fill={colors.eau[0]} opacity={0.3 + i * 0.12} />
    ))}
  </>
);
const auSol = (r: number, i: number, amplitude = 5) => <g transform={`translate(${CENTRE.x} ${CENTRE.y}) scale(1 ${APLATI})`}><path d={cercleOnde(0, 0, r, amplitude + r * 0.008, i, T)} /></g>;

// 1. La mer descend tout en bas, au premier plan seulement. L'objet reste dans un espace indéfini
const VAGUES_BASSES = [1690, 1755, 1825];
const vagueBasse = (x: number, k: number) => VAGUES_BASSES[k] + Math.sin(x / (175 - k * 15) + k * 2.1 + T) * 26 + Math.sin(x / 80 + k * 2.7) * 8;
const VagueBasse: React.FC<{ k: number }> = ({ k }) => {
  const crete = Array.from({ length: 55 }, (_, i) => `${i * 20} ${vagueBasse(i * 20, k).toFixed(1)}`).join('L');
  return (
    <>
      <path d={`M${crete}L1080 1920L0 1920Z`} fill={colors.eau[k]} />
      <path d={`M${crete}`} fill="none" stroke={colors.socle[0]} strokeWidth={6} opacity={0.8} />
    </>
  );
};
const Basse: React.FC = () => (
  <svg width={1080} height={1920} style={PLEIN}>
    <Halos y={1080} />
  </svg>
);
const BasseDevant: React.FC = () => (
  <svg width={1080} height={1920} style={PLEIN}>
    {[0, 1, 2].map((k) => (
      <VagueBasse key={k} k={k} />
    ))}
  </svg>
);

// 2. Posé dans l'eau : même mer, mais l'objet y touche. Ombre, écume et ronds partent de son pied
const DansLEau: React.FC = () => (
  <>
    <Mer />
    <svg width={1080} height={1920} style={PLEIN}>
      <g fill={colors.eau[3]} opacity={0.5}>{auSol(520, 1)}</g>
      {[570, 660, 770, 900].map((r, i) => (
        <g key={r} fill="none" stroke={colors.socle[0]} strokeWidth={15 - i * 3} opacity={0.95 - i * 0.2}>
          {auSol(r, i, 9)}
        </g>
      ))}
    </svg>
  </>
);

// 3. Posé sur une terrasse : un vrai sol, plus grand que l'écran, avec la mer autour
const Terrasse: React.FC = () => (
  <>
    <Mer />
    <SceneIso>
      <Bloc min={[-5, -5, -4.6]} max={[23, 23, -2.62]} tons={[colors.creme, colors.socle[1], colors.socle[2]]} />
    </SceneIso>
  </>
);

// 4. Pas d'horizon : rien que des ronds dans l'eau, à plat, qui partent de l'objet
const Ronds: React.FC = () => (
  <svg width={1080} height={1920} style={PLEIN}>
    {[1500, 1270, 1060, 870, 700, 550].map((r, i) => (
      <g key={r} fill={i % 2 ? colors.eau[1] : colors.eau[0]} opacity={i % 2 ? 0.34 : 0.5}>
        {auSol(r, i, 12)}
      </g>
    ))}
    {[700, 1060].map((r, i) => (
      <g key={r} fill="none" stroke={colors.socle[0]} strokeWidth={8 - i * 2} opacity={0.85}>
        {auSol(r, 4 - i * 2, 12)}
      </g>
    ))}
  </svg>
);

const POSES = [
  { Fond: Basse, Devant: BasseDevant },
  { Fond: DansLEau, Devant: MerDevant },
  { Fond: Terrasse, Devant: MerDevant },
  { Fond: Ronds, Devant: null },
];
const VUES = [
  { ...SCENES.accroche, Scene: Accroche, vue: 105 },
  { ...SCENES.solCache, Scene: SolCache, vue: 640 },
  { ...SCENES.glissement, Scene: Glissement, vue: 1090 },
];

// Image = 10 × façon de poser + scène
export const Episode: React.FC = () => {
  const n = useCurrentFrame();
  const { Fond, Devant } = POSES[Math.floor(n / 10) % POSES.length];
  const { from, durationInFrames, Scene, vue } = VUES[(n % 10) % VUES.length];
  return (
    <AbsoluteFill style={{ backgroundColor: colors.creme }}>
      <Freeze frame={66}>
        <Fond />
      </Freeze>
      <div style={{ ...police, position: 'absolute', top: 128, width: '100%', textAlign: 'center', fontSize: 62, letterSpacing: '-0.03em', color: colors.bleu }}>Ghost-Note</div>
      <Freeze frame={from + vue}>
        <Sequence from={from} durationInFrames={durationInFrames}>
          <Scene />
        </Sequence>
      </Freeze>
      {Devant ? (
        <Freeze frame={66}>
          <Devant />
        </Freeze>
      ) : null}
    </AbsoluteFill>
  );
};
