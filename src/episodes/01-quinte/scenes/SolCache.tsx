// « Pars d'un do. 2 fois F, c'est encore un do. 3 fois F, c'est un sol. » puis « 3 pour 2 : c'est la quinte. »
// Huit marches, hauteur proportionnelle à la fréquence. Même filtre : tout est là, on allume ce dont on parle.
import { AbsoluteFill, Audio, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { GhostyEnVol } from '../../../shared/ghosty/GhostyEnVol';
import { BRAS, ghostyA, type Etape } from '../../../shared/ghosty/trajet';
import { isoMatrix } from '../../../shared/iso/projection';
import { Bloc, SceneIso } from '../../../shared/iso/volumes';
import { clamp, progress } from '../../../shared/lib/anim';
import { Titres } from '../../../shared/text/Titres';
import { audio, colors, police, type Tons } from '../../../shared/theme';
import sonDo from '../audio/do.wav';
import h1 from '../audio/h1.wav';
import h2 from '../audio/h2.wav';
import h3 from '../audio/h3.wav';
import quinte from '../audio/quinte.wav';
import { SCENES, presence } from '../scenes';

const { from, durationInFrames: DUREE } = SCENES.solCache;
const T = { un: 26, deux: 78, trois: 156, tout: 236, tourSol: 322, tourDo: 372, quinte: 430, simple: 512 };

const SOL_Z = -1.6;
const MARCHE = 1.85;
const FILTRE: { at: number; allumes: number[] }[] = [
  { at: T.un, allumes: [1] },
  { at: T.deux, allumes: [1, 2] },
  { at: T.trois, allumes: [3] },
  { at: T.tout, allumes: [1, 2, 3, 4, 5, 6, 7, 8] },
  { at: T.tourSol, allumes: [2, 3] },
];
const allume = (n: number, frame: number) => {
  const i = FILTRE.reduce((k, f, j) => (frame >= f.at ? j : k), -1);
  if (i < 0) return 1;
  const v = (k: number) => (k < 0 || FILTRE[k].allumes.includes(n) ? 1 : 0);
  return interpolate(frame, [FILTRE[i].at, FILTRE[i].at + 6], [v(i - 1), v(i)], clamp);
};
const tonsDe = (n: number): Tons => (n === 3 || n === 6 ? colors.sol : [1, 2, 4, 8].includes(n) ? colors.do : colors.clair);

const TRAJET: Etape[] = [
  { at: 0, x: 860, y: 800, tilt: 0.04, ...BRAS.repos, face: 'montre' },
  { at: 30, x: 610, y: 1330, tilt: 0.05, ...BRAS.montreGauche, face: 'montre' },
  { at: 74, x: 610, y: 1330, tilt: 0.05, ...BRAS.montreGauche, face: 'montre' },
  { at: 90, x: 680, y: 1260, tilt: 0.05, ...BRAS.montreGauche, face: 'content' },
  { at: 150, x: 680, y: 1260, tilt: 0.05, ...BRAS.montreGauche, face: 'content' },
  { at: 168, x: 745, y: 1200, tilt: 0.08, ...BRAS.montreGauche, face: 'surpris' },
  { at: 228, x: 745, y: 1200, tilt: 0.08, ...BRAS.montreGauche, face: 'surpris' },
  { at: 250, x: 930, y: 980, tilt: 0.04, ...BRAS.casque, face: 'ecoute' },
  { at: 316, x: 930, y: 980, tilt: 0.04, ...BRAS.casque, face: 'ecoute' },
  { at: 338, x: 940, y: 900, tilt: 0.05, ...BRAS.montreGauche, face: 'montre' },
  { at: 424, x: 940, y: 900, tilt: 0.05, ...BRAS.montreGauche, face: 'montre' },
  { at: 440, x: 930, y: 880, tilt: 0, ...BRAS.enAir, face: 'content' },
  { at: 506, x: 930, y: 880, tilt: 0, ...BRAS.enAir, face: 'content' },
  { at: 524, x: 930, y: 880, tilt: 0.06, ...BRAS.chant, face: 'chante' },
  { at: DUREE - 14, x: 930, y: 880, tilt: 0.06, ...BRAS.chant, face: 'chante' },
  { at: DUREE, x: 945, y: 830, tilt: 0.04, ...BRAS.repos, face: 'montre' },
];

const CUBE = 2.7;
const TOURS = [
  { nom: 'sol', x: 17, y: 7.6, cubes: 3, at: T.tourSol + 6, tons: colors.sol },
  { nom: 'do', x: 13.4, y: 11.2, cubes: 2, at: T.tourDo, tons: colors.do },
];

export const SolCache: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ghosty = ghostyA(frame, { trajet: TRAJET, horloge: from, chants: [[516, DUREE - 14]], clignements: [56, 126, 200, 390, 478] });
  const marches = Array.from({ length: 8 }, (_, i) => {
    const n = i + 1;
    const s = spring({ frame: frame - i * 2, fps, config: { damping: 15, stiffness: 130 } });
    return { n, y: 16 - 2 * n, h: Math.max(0.01, MARCHE * n * s), gris: 1 - allume(n, frame), tons: tonsDe(n) };
  });
  const tinte = (f: number) => audio.underVoice * 0.9 * progress(f, 0, 2) * Math.exp(-f / 26);
  const tenue = (d: number) => (f: number) => audio.underVoice * progress(f, 0, 3) * interpolate(f, [d - 14, d], [1, 0], clamp) * (0.6 + 0.4 * Math.exp(-f / 16));

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: presence(frame, DUREE) }}>
        <SceneIso>
          <Bloc min={[-0.8, -0.8, SOL_Z - 1]} max={[19.4, 17, SOL_Z]} tons={colors.socle} />
          {marches.map((m) => (
            <Bloc key={m.n} min={[0, m.y, SOL_Z]} max={[9.4, m.y + 2, SOL_Z + m.h]} tons={m.tons} gris={m.gris} />
          ))}
          {TOURS.map((t) =>
            Array.from({ length: t.cubes }, (_, k) => {
              const s = spring({ frame: frame - t.at - k * 12, fps, config: { damping: 13, stiffness: 150 } });
              if (frame < t.at + k * 12) return null;
              const z = SOL_Z + k * (CUBE + 0.16) + (1 - s) * 7;
              const c = (CUBE / 2) * Math.min(1, s * 1.5);
              return <Bloc key={t.nom + k} min={[t.x - c, t.y - c, z]} max={[t.x + c, t.y + c, z + CUBE]} tons={t.tons} />;
            }),
          )}
        </SceneIso>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          {marches.map((m) => (
            <text key={m.n} transform={isoMatrix('dessus', 8.9, m.y + 1.62, SOL_Z + m.h)} textAnchor="end" fontSize={46} fill={m.gris > 0.5 || m.n === 5 || m.n === 7 ? colors.nuit : colors.socle[0]} opacity={progress(frame, 14, 8) * (1 - 0.7 * m.gris)} style={police}>
              {m.n === 1 ? 'F' : `${m.n}F`}
              {m.n <= 3 ? <tspan opacity={progress(frame, [T.un, T.deux, T.trois][m.n - 1], 6)}>{m.n === 3 ? '  Sol' : '  Do'}</tspan> : null}
            </text>
          ))}
          {TOURS.map((t) =>
            Array.from({ length: t.cubes }, (_, k) => (
              <text key={t.nom + k} transform={isoMatrix('droite', t.x + CUBE / 2, t.y, SOL_Z + k * (CUBE + 0.16) + 0.62)} textAnchor="middle" fontSize={62} fill={colors.socle[0]} opacity={progress(frame, t.at + k * 12 + 10, 5)} style={police}>
                {k + 1}
              </text>
            )),
          )}
          {TOURS.map((t) => (
            <text key={t.nom} transform={isoMatrix('dessus', t.x + 0.1, t.y + 0.75, SOL_Z + t.cubes * (CUBE + 0.16) - 0.16)} textAnchor="middle" fontSize={50} fill={colors.socle[0]} opacity={progress(frame, t.at + t.cubes * 12 + 6, 6)} style={police}>
              {t.nom}
            </text>
          ))}
        </svg>
      </AbsoluteFill>
      <GhostyEnVol frame={frame} etat={ghosty} notes={[516]} />
      <Titres
        frame={frame}
        titres={[
          { de: 0, a: T.deux - 2, lignes: ['Pars', 'd’un do'], couleur: colors.do[1] },
          { de: T.deux - 2, a: T.trois - 2, lignes: ['2 fois F', 'encore un do'], couleur: colors.do[1] },
          { de: T.trois - 2, a: T.tout - 2, lignes: ['3 fois F', 'c’est un sol'], couleur: colors.sol[1] },
          { de: T.tout - 2, a: T.tourSol - 4, lignes: ['Dans un do', 'y a déjà un sol'], couleur: colors.sol[1] },
          { de: T.tourSol - 4, a: T.quinte - 2, lignes: ['Le sol, la 3e', 'le do, la 2e'], couleur: colors.do[1] },
          { de: T.quinte - 2, a: T.simple - 2, lignes: ['3 pour 2', 'c’est la quinte'], couleur: colors.sol[1] },
          { de: T.simple - 2, a: DUREE, lignes: ['Rapport simple', 'c’est consonant'], couleur: colors.sol[1] },
        ]}
      />
      {[
        { at: T.un, son: h1 },
        { at: T.deux, son: h2 },
        { at: T.trois, son: h3 },
        { at: T.tourSol + 6, son: h3 },
        { at: T.tourDo, son: h2 },
      ].map((s) => (
        <Sequence key={s.at} from={s.at} durationInFrames={78} layout="none">
          <Audio src={s.son} volume={tinte} />
        </Sequence>
      ))}
      <Sequence from={T.tout} durationInFrames={82} layout="none">
        <Audio src={sonDo} volume={tenue(82)} />
      </Sequence>
      <Sequence from={T.tout + 30} durationInFrames={52} layout="none">
        <Audio src={h3} volume={(f) => tinte(f) * 0.6} />
      </Sequence>
      <Sequence from={T.quinte} durationInFrames={145} layout="none">
        <Audio src={quinte} volume={tenue(145)} />
      </Sequence>
    </AbsoluteFill>
  );
};
