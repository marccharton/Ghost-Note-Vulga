// Essai de l'univers « Air » sur la scène 1 de 01-quinte (300 frames). Même storyboard, nouveau rendu.
import '../../shared/air/police';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { EpisodeMeta } from '../../shared/episode';
import { clamp, progress } from '../../shared/lib/anim';
import { audio } from '../../shared/theme';
import { GhostyCorps, GhostyVisage, type Expression, type Pose } from '../../shared/air/Ghosty';
import { isoMatrix } from '../../shared/air/iso';
import { Ondes } from '../../shared/air/Ondes';
import { air, police } from '../../shared/air/theme';
import { Bloc, Boule, SceneIso, TrancheEau } from '../../shared/air/volumes';
import doNote from './audio/do.wav';
import h2 from './audio/h2.wav';
import h3 from './audio/h3.wav';
import h4 from './audio/h4.wav';

export const meta: EpisodeMeta = {
  id: 'essai-air',
  slug: '00-essai-air',
  title: 'Essai : une note n’est jamais seule',
  durationInFrames: 300,
  fps: 30,
  width: 1080,
  height: 1920,
};

const ENSEMBLE = 230;
const X0 = 1.9;
const LONGUEUR = 16.2;
const NIVEAU = 2.5;

const ONDES = [
  { n: 1, at: 30, amp: 1.75, sound: doNote, volume: 1 },
  { n: 2, at: 90, amp: 1.5, sound: h2, volume: 0.45 },
  { n: 3, at: 140, amp: 1.25, sound: h3, volume: 0.35 },
  { n: 4, at: 190, amp: 1.05, sound: h4, volume: 0.28 },
].map((o, i) => ({ ...o, y: 16.4 - 4 * i, top: 1.6 + 2.6 * i, tons: i % 2 === 0 ? air.socle : air.clair }));

// Trajet de Ghosty : il recule d'un cran à chaque nouvelle onde, puis chante quand tout vibre ensemble
type Etape = { at: number; x: number; y: number; tilt: number; left: [number, number]; right: [number, number]; face: Expression };
const TRAJET: Etape[] = [
  { at: 0, x: -190, y: 640, tilt: -0.25, left: [-5.2, -2.4], right: [5.6, 0.6], face: 'montre' },
  { at: 26, x: 400, y: 905, tilt: -0.05, left: [-5, -2.6], right: [4.8, -3.6], face: 'montre' },
  { at: 52, x: 400, y: 905, tilt: 0.1, left: [-4.6, 0.6], right: [4.6, 0.6], face: 'ecoute' },
  { at: 88, x: 400, y: 905, tilt: 0.04, left: [-4.6, 0.6], right: [4.6, 0.6], face: 'ecoute' },
  { at: 100, x: 345, y: 820, tilt: 0.1, left: [-5.2, 1.5], right: [5.2, 1.5], face: 'surpris' },
  { at: 113, x: 345, y: 820, tilt: 0.06, left: [-5.2, 1.5], right: [5.2, 1.5], face: 'surpris' },
  { at: 122, x: 345, y: 820, tilt: -0.08, left: [-4.6, -3], right: [6, -2], face: 'montre' },
  { at: 138, x: 345, y: 820, tilt: -0.08, left: [-4.6, -3], right: [6, -2], face: 'montre' },
  { at: 150, x: 285, y: 735, tilt: 0.12, left: [-5.2, 1.5], right: [5.2, 1.5], face: 'surpris' },
  { at: 163, x: 285, y: 735, tilt: 0.06, left: [-5.2, 1.5], right: [5.2, 1.5], face: 'surpris' },
  { at: 172, x: 285, y: 735, tilt: -0.08, left: [-4.6, -3], right: [6, -2], face: 'montre' },
  { at: 188, x: 285, y: 735, tilt: -0.08, left: [-4.6, -3], right: [6, -2], face: 'montre' },
  { at: 200, x: 235, y: 660, tilt: 0.1, left: [-5, 2.8], right: [5, 2.8], face: 'content' },
  { at: 216, x: 235, y: 660, tilt: 0.05, left: [-5, 2.8], right: [5, 2.8], face: 'content' },
  { at: 240, x: 790, y: 700, tilt: 0.1, left: [-5.6, 0.6], right: [5.2, 1.8], face: 'chante' },
  { at: 300, x: 790, y: 700, tilt: 0.1, left: [-5.6, 0.6], right: [5.2, 1.8], face: 'chante' },
];
const CLIGNEMENTS = [70, 132, 182];

const useGhosty = (frame: number) => {
  const at = TRAJET.map((e) => e.at);
  const lire = (f: number, v: (e: Etape) => number) => interpolate(f, at, TRAJET.map(v), { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const x = lire(frame, (e) => e.x);
  const y = lire(frame, (e) => e.y);
  const vx = x - lire(frame - 1, (e) => e.x);
  const vy = y - lire(frame - 1, (e) => e.y);
  const chant = progress(frame, 236, 10);
  const pose: Pose = {
    x: x + Math.sin(frame / 17) * 5,
    y: y + Math.sin(frame / 11) * 9 - Math.abs(Math.sin(((frame - 240) / 15) * Math.PI)) * 14 * chant,
    size: 0.72,
    tilt: lire(frame, (e) => e.tilt) - vx * 0.012 + Math.sin(((frame - 240) / 30) * Math.PI) * 0.12 * chant,
    left: [lire(frame, (e) => e.left[0]), lire(frame, (e) => e.left[1]) + Math.sin(frame / 8) * 0.25],
    right: [lire(frame, (e) => e.right[0]), lire(frame, (e) => e.right[1]) + Math.sin(frame / 8 + 1) * 0.25],
    sway: frame / 9 - vx * 0.03,
    squash: 1 + Math.min(0.14, Math.abs(vy) * 0.008),
  };
  // l'expression change au milieu du mouvement, cachée par un clignement
  let face = TRAJET[0].face;
  let blink = 0;
  TRAJET.forEach((e, i) => {
    if (i === 0) return;
    const m = Math.round(TRAJET[i - 1].at + Math.min(6, (e.at - TRAJET[i - 1].at) / 2));
    if (frame >= m) face = e.face;
    if (e.face !== TRAJET[i - 1].face) blink = Math.max(blink, 1 - Math.abs(frame - m) / 3);
  });
  CLIGNEMENTS.forEach((c) => (blink = Math.max(blink, 1 - Math.abs(frame - c) / 3)));
  return { pose, face, blink, mouth: 0.55 + 0.45 * Math.abs(Math.sin(((frame - 240) / 15) * Math.PI)) };
};

const Notes: React.FC<{ frame: number; x: number; y: number }> = ({ frame, x, y }) => (
  <>
    {Array.from({ length: 9 }, (_, i) => {
      const f = frame - 238 - i * 9;
      if (f < 0 || f > 45) return null;
      const side = i % 2 === 0 ? -1 : 1;
      const double = i % 3 === 1;
      const c = [air.do[1], air.sol[1], air.commun[1], air.bleu][i % 4];
      const s = interpolate(f, [0, 8, 34, 45], [0, 1, 1, 0], clamp) * (1.15 + (i % 3) * 0.2);
      return (
        <g key={i} transform={`translate(${x + side * (150 + (i % 3) * 32 + f * 0.7 + Math.sin(f / 6 + i) * 10)} ${y + 40 - f * 3.4}) rotate(${side * 10 + Math.sin(f / 7) * 12}) scale(${s})`} fill={c} stroke={c}>
          <ellipse cx={-9} cy={20} rx={11} ry={8} transform="rotate(-20 -9 20)" stroke="none" />
          <path d={double ? 'M0 18V-24L30 -31V11' : 'M0 18V-26Q4 -14 16 -10'} fill="none" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          {double ? <ellipse cx={21} cy={13} rx={11} ry={8} transform="rotate(-20 21 13)" stroke="none" /> : null}
        </g>
      );
    })}
  </>
);

// Voix provisoire, calée sur l'arrivée des ondes
const PHRASES: { until: number; words: [string, number][] }[] = [
  { until: 88, words: [['Quand', 14], ['une', 20], ['corde', 26], ['vibre,', 34], ['elle', 46], ['vibre', 52], ['entière…', 60]] },
  { until: 216, words: [['…mais', 88], ['aussi', 93], ['en', 97], ['deux,', 101], ['en', 143], ['trois,', 148], ['en', 192], ['quatre.', 197]] },
  { until: 301, words: [['Chaque', 217], ['morceau', 222], ['ajoute', 229], ['une', 235], ['note', 239], ['plus', 244], ['aiguë :', 249], ['ce', 262], ['sont', 266], ['les', 270], ['harmoniques.', 274]] },
];

const Voix: React.FC<{ frame: number }> = ({ frame }) => {
  const p = PHRASES.find((q) => frame < q.until);
  if (!p || frame < p.words[0][1] - 4) return null;
  return (
    <div style={{ ...police, position: 'absolute', left: 90, right: 90, top: 1668, textAlign: 'center', textWrap: 'balance', fontSize: 48, lineHeight: 1.2, color: air.nuit }}>
      {p.words.map(([w, at], i) => {
        const actif = frame >= at && frame < (p.words[i + 1]?.[1] ?? p.until);
        return (
          <span key={i} style={{ color: actif ? air.do[1] : undefined }}>
            {w}{' '}
          </span>
        );
      })}
    </div>
  );
};

const Titre: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => (
  <div style={{ ...police, position: 'absolute', top: 128, width: '100%', textAlign: 'center', color: air.nuit, letterSpacing: '-0.03em' }}>
    <div style={{ fontSize: 62, color: air.bleu, opacity: progress(frame, 0, 8), marginBottom: 6 }}>Ghost-Note</div>
    {['Une note n’est', 'jamais seule'].map((t, i) => {
      const s = spring({ frame: frame - 3 - i * 5, fps, config: { damping: 13, stiffness: 150 } });
      return (
        <div key={t} style={{ fontSize: 132, lineHeight: 0.96, color: i ? air.do[1] : undefined, opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * 70}px) scale(${0.85 + 0.15 * s})` }}>
          {t}
        </div>
      );
    })}
  </div>
);

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ghosty = useGhosty(frame);
  const ensemble = interpolate(frame, [ENSEMBLE, ENSEMBLE + 8, ENSEMBLE + 45], [0, 1, 0.25], clamp);
  const etats = ONDES.map((o) => {
    const monte = spring({ frame: frame - (o.at - 14), fps, config: { damping: 15, stiffness: 120 } });
    const remplit = spring({ frame: frame - (o.at - 4), fps, config: { damping: 14, stiffness: 110 } });
    const lance = progress(frame, o.at + 2, 10, Easing.out(Easing.cubic));
    // corde n : n × 0,5 tour par seconde ; un départ plus ample, puis l'onde se pose
    const t = Math.max(0, frame - o.at) / fps;
    const ampleur = o.amp * lance * (0.82 + 0.3 * Math.exp(-t * 1.6) + 0.22 * ensemble);
    return { ...o, monte, z: -1 + (o.top + 1) * monte, niveau: NIVEAU * remplit, amplitude: ampleur * Math.cos(2 * Math.PI * o.n * 0.5 * t), visible: frame >= o.at - 14 };
  });

  return (
    <AbsoluteFill>
      <Ondes cx={290} cy={760} />
      <SceneIso>
        {etats.map((o) =>
          o.visible ? (
            <group key={o.n}>
              <Bloc min={[1.2, o.y - 2, -1]} max={[18.8, o.y + 2, o.z]} tons={o.tons} />
              {o.niveau > 0.05 ? <TrancheEau origin={[X0, o.y, o.z]} length={LONGUEUR} halfDepth={1.35} level={o.niveau} modes={o.n} amplitude={o.amplitude} film={air.do} /> : null}
              {Array.from({ length: o.n - 1 }, (_, k) => {
                const s = spring({ frame: frame - (o.at + 8 + k * 4), fps, config: { damping: 10, stiffness: 160 } });
                return <Boule key={k} position={[X0 + (LONGUEUR * (k + 1)) / o.n, o.y + 0.55, o.z + o.niveau + 0.25 + (1 - s) * 5]} radius={0.62 * Math.min(1, s * 1.6)} tons={air.commun} />;
              })}
            </group>
          ) : null,
        )}
        <GhostyCorps pose={ghosty.pose} />
      </SceneIso>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {etats.map((o) => (
          <text key={o.n} transform={isoMatrix('droite', 18.8, o.y, o.z - 2.05)} textAnchor="middle" fontSize={58} fill={air.nuit} opacity={progress(frame, o.at - 2, 6)} style={police}>
            ×{o.n}
          </text>
        ))}
        {frame > 236 ? <Notes frame={frame} x={ghosty.pose.x} y={ghosty.pose.y} /> : null}
        <GhostyVisage pose={ghosty.pose} expression={ghosty.face} blink={ghosty.blink} mouth={ghosty.mouth} />
      </svg>
      <Titre frame={frame} fps={fps} />
      <Voix frame={frame} />
      {ONDES.map((o) => (
        <Sequence key={o.n} from={o.at} layout="none">
          <Audio src={o.sound} volume={audio.underVoice * o.volume} />
        </Sequence>
      ))}
      {ONDES.map((o) => (
        <Sequence key={o.n} from={ENSEMBLE} layout="none">
          <Audio src={o.sound} volume={audio.underVoice * o.volume * (o.n === 1 ? 1 : 0.5)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
