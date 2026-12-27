// « Do et sol, ça sonne bien ensemble. Mais do et do dièse, un peu moins. On dit que ça frotte. Eh bien, on va voir pourquoi. »
import { AbsoluteFill, Audio, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Echo } from '../../../shared/decor/Eau';
import { GhostyEnVol } from '../../../shared/ghosty/GhostyEnVol';
import { BRAS, ghostyA, type Etape } from '../../../shared/ghosty/trajet';
import { Bassin } from '../../../shared/iso/Bassin';
import { project } from '../../../shared/iso/projection';
import { Bloc, Boule, SceneIso } from '../../../shared/iso/volumes';
import { clamp, progress } from '../../../shared/lib/anim';
import { passage } from '../../../shared/lib/couleur';
import { Titres } from '../../../shared/text/Titres';
import { Habillage, type SonHabillage } from '../../../shared/sons/Habillage';
import { audio, colors, police } from '../../../shared/theme';
import { Voix, dit } from '../../../shared/voix/Voix';
import doDiese from '../audio/do_diese.wav';
import doSol from '../audio/do_sol.wav';
import { SCENES, presence } from '../scenes';
import { ACCROCHE, enregistrement } from '../voix';

const { from, durationInFrames: DUREE } = SCENES.accroche;
const v = (s: number) => dit(ACCROCHE.phrases, s);
// diese, frotte, question : quand le mot est dit. sonSol, sonDiese : les notes, dans les blancs
const T = { diese: v(3.83), frotte: v(5.84), question: v(7.44), sonSol: ACCROCHE.note('sol').de, sonDiese: ACCROCHE.note('diese').de };
const NOTE = ACCROCHE.note('sol').d;
// Ce que l'eau du fond ressent : le bassin qui se pose, puis les deux notes
export const ECHOS: Echo[] = [
  { de: 2, a: 6, force: 0.7 },
  { de: T.sonSol, a: T.sonSol + NOTE },
  { de: T.sonDiese, a: T.sonDiese + NOTE, frotte: true },
];
const HABILLAGE: SonHabillage[] = [
  { at: 1, son: 'pose' }, // le bassin se pose
  { at: ACCROCHE.note('sol').a - 6, son: 'monte' }, // on passe au do dièse
  { at: v(6.86) + 3, son: 'goutte' }, // la question arrive
];

const TRAJET: Etape[] = [
  { at: 0, x: 540, y: 740, size: 0.84, tilt: 0.05, ...BRAS.repos, face: 'content' },
  { at: T.sonSol - 8, x: 540, y: 740, size: 0.84, tilt: 0.05, ...BRAS.repos, face: 'content' },
  { at: T.sonSol + 4, x: 540, y: 740, size: 0.84, tilt: 0.05, ...BRAS.chant, face: 'chante' },
  { at: T.sonSol + NOTE - 4, x: 540, y: 740, size: 0.84, tilt: 0.05, ...BRAS.chant, face: 'chante' },
  { at: T.diese + 6, x: 540, y: 740, size: 0.84, tilt: 0, ...BRAS.repos, face: 'pense' },
  { at: T.sonDiese - 6, x: 540, y: 740, size: 0.84, tilt: 0, ...BRAS.repos, face: 'pense' },
  { at: T.sonDiese + 5, x: 540, y: 755, size: 0.84, tilt: -0.05, ...BRAS.casque, face: 'grimace' },
  { at: T.question - 6, x: 540, y: 755, size: 0.84, tilt: -0.05, ...BRAS.casque, face: 'grimace' },
  { at: T.question + 8, x: 540, y: 740, size: 0.84, tilt: 0.1, ...BRAS.repos, face: 'pense' },
  { at: DUREE - 14, x: 540, y: 740, size: 0.84, tilt: 0.1, ...BRAS.repos, face: 'pense' },
  { at: DUREE, x: 640, y: 720, size: 0.74, tilt: 0.05, ...BRAS.repos, face: 'pense' },
];

const A: [number, number] = [6, 12];
const B: [number, number] = [12, 6];

export const Accroche: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const ghosty = ghostyA(frame, { trajet: TRAJET, horloge: from, chants: [[T.sonSol, T.sonSol + NOTE]], tremble: [[T.sonDiese, T.frotte + 30]], clignements: [36, 160, 300] });
  const change = progress(frame, T.diese - 6, 10);
  const tonsB = passage(colors.sol, colors.frotte, change);
  // quand ça frotte, l'amplitude bat ; sur la question, l'eau se calme
  const bat = interpolate(change, [0, 1], [1, 0.55 + 0.45 * Math.abs(Math.cos(t * 9))]);
  // l'eau s'agite plus fort pendant qu'on entend les notes
  const joue = [T.sonSol, T.sonDiese].reduce((m, d) => Math.max(m, interpolate(frame, [d - 2, d + 4, d + NOTE - 8, d + NOTE + 8], [0, 1, 1, 0], clamp)), 0);
  const amplitude = 0.62 * (0.55 + 0.45 * joue) * progress(frame, 2, 14) * bat * (1 - 0.75 * progress(frame, T.question - 6, 20));
  const pose = (p: [number, number]) => 3.1 + Math.sin(t * 5.2 + p[0]) * 0.35 * (amplitude / 0.62);
  const nom = (texte: string, p: [number, number], couleur: string, o: number) => {
    const [x, y] = project(p[0], p[1], pose(p) + 2.3);
    return (
      <text x={x} y={y} textAnchor="middle" fontSize={66} fill={couleur} stroke={colors.socle[0]} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round" opacity={o} style={police}>
        {texte}
      </text>
    );
  };
  const son = (d: number) => (f: number) => audio.entreVoix * progress(f, 0, 2) * interpolate(f, [d - 10, d], [1, 0], clamp) * (0.65 + 0.35 * Math.exp(-f / 14));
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
      <GhostyEnVol frame={frame} etat={ghosty} notes={[T.sonSol]} />
      <Titres
        frame={frame}
        titres={[
          { de: -14, a: v(3.4) - 6, lignes: ['Do et sol', 'ça sonne bien'], couleur: colors.sol[1] },
          { de: v(3.4) - 6, a: T.frotte - 2, lignes: ['Do et do dièse', 'un peu moins'], couleur: colors.frotte[2] },
          { de: T.frotte - 2, a: T.question - 8, lignes: ['On dit que', 'ça frotte'], couleur: colors.frotte[2] },
          { de: T.question - 8, a: DUREE, lignes: ['On va voir', 'pourquoi'], couleur: colors.nuit },
        ]}
      />
      <Habillage sons={HABILLAGE} />
      <Voix src={enregistrement('1-accroche-traitee')} phrases={ACCROCHE.phrases} />
      <Sequence from={T.sonSol} durationInFrames={NOTE} layout="none">
        <Audio src={doSol} volume={son(NOTE)} />
      </Sequence>
      <Sequence from={T.sonDiese} durationInFrames={NOTE} layout="none">
        <Audio src={doDiese} volume={son(NOTE)} />
      </Sequence>
    </AbsoluteFill>
  );
};
