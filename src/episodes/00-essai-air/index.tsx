// Essai de l'univers « Air » sur la scène 1 de 01-quinte.
// Les quatre ondes existent du début à la fin : on filtre, on n'en ajoute jamais.
// Sans sous-titres : le texte sera celui de Marc.
import '../../shared/air/police';
import { AbsoluteFill, Audio, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { EpisodeMeta } from '../../shared/episode';
import { clamp, progress } from '../../shared/lib/anim';
import { audio } from '../../shared/theme';
import { GhostyCorps, GhostyVisage, type Expression, type Pose } from '../../shared/air/Ghosty';
import { isoMatrix } from '../../shared/air/iso';
import { Ondes } from '../../shared/air/Ondes';
import { air, police } from '../../shared/air/theme';
import { Bloc, Boule, SceneIso, TrancheEau } from '../../shared/air/volumes';
import h1 from './audio/h1.wav';
import h2 from './audio/h2.wav';
import h3 from './audio/h3.wav';
import h4 from './audio/h4.wav';

export const meta: EpisodeMeta = {
  id: 'essai-air',
  slug: '00-essai-air',
  title: 'Essai : une note n’est jamais seule',
  durationInFrames: 360,
  fps: 30,
  width: 1080,
  height: 1920,
};

const X0 = 1.9;
const LONGUEUR = 16.2;
const NIVEAU = 2.5;

const ONDES = [
  { n: 1, amp: 1.75, sound: h1 },
  { n: 2, amp: 1.5, sound: h2 },
  { n: 3, amp: 1.25, sound: h3 },
  { n: 4, amp: 1.05, sound: h4 },
].map((o, i) => ({ ...o, at: 2 + i * 4, y: 16.4 - 4 * i, top: 1.6 + 2.6 * i, tons: i % 2 === 0 ? air.socle : air.clair }));

// Le filtre : ce qu'on laisse passer, et à partir de quand. 0 = toute la note
const FILTRE = [
  { at: 28, solo: 0 },
  { at: 90, solo: 1 },
  { at: 138, solo: 2 },
  { at: 186, solo: 3 },
  { at: 234, solo: 4 },
  { at: 282, solo: 0 },
];
const FONDU = 5;

// 1 = l'onde passe, 0 = elle est filtrée. Sert à la fois à la couleur et au son
const passe = (n: number, frame: number): number => {
  const i = FILTRE.reduce((k, f, j) => (frame >= f.at ? j : k), 0);
  const ouvert = (k: number) => (k < 0 || FILTRE[k].solo === 0 || FILTRE[k].solo === n ? 1 : 0);
  return interpolate(frame, [FILTRE[i].at, FILTRE[i].at + FONDU], [ouvert(i - 1), ouvert(i)], clamp);
};
// Petite attaque à chaque changement, puis le son se pose
const enveloppe = (frame: number): number => {
  if (frame < FILTRE[0].at) return 0;
  const f = FILTRE.reduce((k, e) => (frame >= e.at ? e.at : k), 0);
  return (0.5 + 0.5 * Math.exp(-(frame - f) / 14)) * interpolate(frame, [FILTRE[0].at, FILTRE[0].at + 2, 335, 358], [0, 1, 1, 0], clamp);
};

// Trajet de Ghosty : il écoute la note entière, saute d'une onde à l'autre, puis chante quand tout repasse
type Etape = { at: number; x: number; y: number; tilt: number; left: [number, number]; right: [number, number]; face: Expression };
const TRAJET: Etape[] = [
  { at: 0, x: 1290, y: 600, tilt: 0.3, left: [-5.6, 0.6], right: [5.2, -2.4], face: 'montre' },
  { at: 26, x: 800, y: 700, tilt: 0.05, left: [-4.8, -2.4], right: [4.8, -2.4], face: 'montre' },
  { at: 38, x: 800, y: 700, tilt: 0.1, left: [-4.6, 0.6], right: [4.6, 0.6], face: 'ecoute' },
  { at: 84, x: 800, y: 700, tilt: 0.04, left: [-4.6, 0.6], right: [4.6, 0.6], face: 'ecoute' },
  { at: 102, x: 178, y: 985, tilt: -0.1, left: [-4.4, -3.0], right: [6.0, -2.6], face: 'montre' },
  { at: 133, x: 178, y: 985, tilt: -0.06, left: [-4.4, -3.0], right: [6.0, -2.4], face: 'montre' },
  { at: 147, x: 272, y: 858, tilt: -0.1, left: [-4.4, -3.0], right: [6.0, -2.6], face: 'surpris' },
  { at: 181, x: 272, y: 858, tilt: -0.06, left: [-4.4, -3.0], right: [6.0, -2.4], face: 'surpris' },
  { at: 195, x: 372, y: 725, tilt: -0.1, left: [-4.4, -3.0], right: [6.0, -2.6], face: 'montre' },
  { at: 229, x: 372, y: 725, tilt: -0.06, left: [-4.4, -3.0], right: [6.0, -2.4], face: 'montre' },
  { at: 243, x: 490, y: 640, tilt: -0.1, left: [-4.4, -3.0], right: [6.0, -2.6], face: 'content' },
  { at: 277, x: 490, y: 640, tilt: -0.06, left: [-4.4, -3.0], right: [6.0, -2.4], face: 'content' },
  { at: 296, x: 790, y: 700, tilt: 0.1, left: [-5.6, 0.6], right: [5.2, 1.8], face: 'chante' },
  { at: 360, x: 790, y: 700, tilt: 0.1, left: [-5.6, 0.6], right: [5.2, 1.8], face: 'chante' },
];
const CHANT = 292;
const CLIGNEMENTS = [62, 118, 212];

const useGhosty = (frame: number) => {
  const at = TRAJET.map((e) => e.at);
  const lire = (f: number, v: (e: Etape) => number) => interpolate(f, at, TRAJET.map(v), { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const x = lire(frame, (e) => e.x);
  const y = lire(frame, (e) => e.y);
  const vx = x - lire(frame - 1, (e) => e.x);
  const vy = y - lire(frame - 1, (e) => e.y);
  const chant = progress(frame, CHANT, 10);
  const pose: Pose = {
    x: x + Math.sin(frame / 17) * 5,
    y: y + Math.sin(frame / 11) * 9 - Math.abs(Math.sin(((frame - CHANT) / 15) * Math.PI)) * 14 * chant,
    size: 0.72,
    tilt: lire(frame, (e) => e.tilt) - Math.max(-0.32, Math.min(0.32, vx * 0.012)) + Math.sin(((frame - CHANT) / 30) * Math.PI) * 0.12 * chant,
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
  return { pose, face, blink, mouth: 0.55 + 0.45 * Math.abs(Math.sin(((frame - CHANT) / 15) * Math.PI)) };
};

const Notes: React.FC<{ frame: number; x: number; y: number }> = ({ frame, x, y }) => (
  <>
    {Array.from({ length: 9 }, (_, i) => {
      const f = frame - CHANT - 2 - i * 8;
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
  const etats = ONDES.map((o) => {
    const monte = spring({ frame: frame - o.at, fps, config: { damping: 15, stiffness: 120 } });
    const remplit = spring({ frame: frame - o.at - 8, fps, config: { damping: 14, stiffness: 110 } });
    // corde n : n × 0,5 tour par seconde, sans jamais s'arrêter, même en sourdine
    const t = Math.max(0, frame - FILTRE[0].at) / fps;
    const amplitude = o.amp * progress(frame, FILTRE[0].at, 10, Easing.out(Easing.cubic)) * Math.cos(2 * Math.PI * o.n * 0.5 * t);
    return { ...o, z: -1 + (o.top + 1) * monte, niveau: NIVEAU * remplit, amplitude, gris: 1 - passe(o.n, frame), visible: frame >= o.at };
  });

  return (
    <AbsoluteFill>
      <Ondes cx={290} cy={760} />
      <SceneIso>
        {etats.map((o) =>
          o.visible ? (
            <group key={o.n}>
              <Bloc min={[1.2, o.y - 2, -1]} max={[18.8, o.y + 2, o.z]} tons={o.tons} gris={o.gris} />
              {o.niveau > 0.05 ? <TrancheEau origin={[X0, o.y, o.z]} length={LONGUEUR} halfDepth={1.35} level={o.niveau} modes={o.n} amplitude={o.amplitude} film={air.do} gris={o.gris} /> : null}
              {Array.from({ length: o.n - 1 }, (_, k) => {
                const s = spring({ frame: frame - (o.at + 14 + k * 3), fps, config: { damping: 10, stiffness: 160 } });
                return <Boule key={k} position={[X0 + (LONGUEUR * (k + 1)) / o.n, o.y + 0.55, o.z + o.niveau + 0.25 + (1 - s) * 5]} radius={0.62 * Math.min(1, s * 1.6)} tons={air.commun} gris={o.gris} />;
              })}
            </group>
          ) : null,
        )}
        <GhostyCorps pose={ghosty.pose} />
      </SceneIso>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {etats.map((o) => (
          <text key={o.n} transform={isoMatrix('droite', 18.8, o.y, o.z - 2.05)} textAnchor="middle" fontSize={58} fill={air.nuit} opacity={progress(frame, o.at + 8, 6) * (1 - 0.72 * o.gris)} style={police}>
            ×{o.n}
          </text>
        ))}
        {frame > CHANT ? <Notes frame={frame} x={ghosty.pose.x} y={ghosty.pose.y} /> : null}
        <GhostyVisage pose={ghosty.pose} expression={ghosty.face} blink={ghosty.blink} mouth={ghosty.mouth} />
      </svg>
      <Titre frame={frame} fps={fps} />
      {ONDES.map((o) => (
        <Audio key={o.n} src={o.sound} volume={(f) => (audio.underVoice / o.n) * passe(o.n, f) * enveloppe(f)} />
      ))}
    </AbsoluteFill>
  );
};
