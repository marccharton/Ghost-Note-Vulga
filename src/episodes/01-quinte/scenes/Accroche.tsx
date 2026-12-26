// « Do et sol, ça sonne bien. Do et do dièse, ça frotte. Pourquoi ? »
import { AbsoluteFill, Audio, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { GhostyEnVol } from '../../../shared/ghosty/GhostyEnVol';
import { BRAS, ghostyA, type Etape } from '../../../shared/ghosty/trajet';
import { Bassin } from '../../../shared/iso/Bassin';
import { project } from '../../../shared/iso/projection';
import { Bloc, Boule, SceneIso } from '../../../shared/iso/volumes';
import { clamp, progress } from '../../../shared/lib/anim';
import { passage } from '../../../shared/lib/couleur';
import { Titres } from '../../../shared/text/Titres';
import { audio, colors, police } from '../../../shared/theme';
import doDiese from '../audio/do_diese.wav';
import doSol from '../audio/do_sol.wav';
import { SCENES, presence } from '../scenes';

const { from, durationInFrames: DUREE } = SCENES.accroche;
const T = { sol: 6, diese: 70, question: 132 };

const TRAJET: Etape[] = [
  { at: 0, x: 540, y: 740, size: 0.84, tilt: 0.05, ...BRAS.chant, face: 'chante' },
  { at: 62, x: 540, y: 740, size: 0.84, tilt: 0.05, ...BRAS.chant, face: 'chante' },
  { at: 78, x: 540, y: 755, size: 0.84, tilt: -0.05, ...BRAS.casque, face: 'grimace' },
  { at: 126, x: 540, y: 755, size: 0.84, tilt: -0.05, ...BRAS.casque, face: 'grimace' },
  { at: 142, x: 540, y: 740, size: 0.84, tilt: 0.1, ...BRAS.repos, face: 'pense' },
  { at: 160, x: 540, y: 740, size: 0.84, tilt: 0.1, ...BRAS.repos, face: 'pense' },
  { at: DUREE, x: 640, y: 720, size: 0.74, tilt: 0.05, ...BRAS.repos, face: 'pense' },
];

const A: [number, number] = [6, 12];
const B: [number, number] = [12, 6];

export const Accroche: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const ghosty = ghostyA(frame, { trajet: TRAJET, horloge: from, chants: [[0, 68]], tremble: [[T.diese + 4, T.question - 4]], clignements: [152] });
  const change = progress(frame, T.diese - 6, 10);
  const tonsB = passage(colors.sol, colors.frotte, change);
  // quand ça frotte, l'amplitude bat ; sur la question, l'eau se calme
  const bat = interpolate(change, [0, 1], [1, 0.55 + 0.45 * Math.abs(Math.cos(t * 9))]);
  const amplitude = 0.62 * progress(frame, 2, 14) * bat * (1 - 0.75 * progress(frame, T.question - 6, 20));
  const pose = (p: [number, number]) => 3.1 + Math.sin(t * 5.2 + p[0]) * 0.35 * (amplitude / 0.62);
  const nom = (texte: string, p: [number, number], couleur: string, o: number) => {
    const [x, y] = project(p[0], p[1], pose(p) + 2.3);
    return (
      <text x={x} y={y} textAnchor="middle" fontSize={66} fill={couleur} stroke={colors.socle[0]} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round" opacity={o} style={police}>
        {texte}
      </text>
    );
  };
  const son = (d: number) => (f: number) => audio.underVoice * progress(f, 0, 2) * interpolate(f, [d - 10, d], [1, 0], clamp) * (0.65 + 0.35 * Math.exp(-f / 14));
  const arrive = spring({ frame: frame + 6, fps, config: { damping: 15, stiffness: 120 } });

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: presence(frame + 6, DUREE + 6), transform: `translateY(${(1 - arrive) * 120}px)` }}>
        <SceneIso>
          <Bloc min={[0.2, 0.2, -2.6]} max={[17.8, 17.8, -1.6]} tons={colors.socle} />
          <Bassin centre={[9, 9]} demi={8} fond={-1.6} niveau={2.4} a={A} b={B} rapport={change < 0.5 ? 3 / 2 : 16 / 15} t={t} amplitude={amplitude} tonsA={colors.do} tonsB={tonsB} commun={change < 0.5 ? 1 : 0} />
          <Boule position={[A[0], A[1], pose(A)]} radius={1.15} tons={colors.do} />
          <Boule position={[B[0], B[1], pose(B)]} radius={1.15} tons={tonsB} />
        </SceneIso>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          {nom('do', A, colors.do[1], 1)}
          {nom('sol', B, colors.sol[1], 1 - progress(change, 0.2, 0.3))}
          {nom('do dièse', B, colors.frotte[2], progress(change, 0.5, 0.3))}
        </svg>
      </AbsoluteFill>
      <GhostyEnVol frame={frame} etat={ghosty} notes={[-20]} />
      <Titres
        frame={frame}
        titres={[
          { de: -14, a: T.diese - 2, lignes: ['Do et sol', 'ça sonne bien'], couleur: colors.sol[1] },
          { de: T.diese - 2, a: T.question - 2, lignes: ['Do et do dièse', 'ça frotte'], couleur: colors.frotte[2] },
          { de: T.question - 2, a: DUREE, lignes: ['Pourquoi ?', ''], couleur: colors.nuit },
        ]}
      />
      <Sequence from={T.sol} durationInFrames={62} layout="none">
        <Audio src={doSol} volume={son(62)} />
      </Sequence>
      <Sequence from={T.diese} durationInFrames={62} layout="none">
        <Audio src={doDiese} volume={son(62)} />
      </Sequence>
    </AbsoluteFill>
  );
};
