// « On part d'un do. 2 fois F, c'est encore un do. 3 fois F, c'est un sol. » puis « On a un rapport de 3 pour 2. »
// Huit marches, hauteur proportionnelle à la fréquence. Même filtre : tout est là, on allume ce dont on parle.
import { AbsoluteFill, Audio, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Echo } from '../../../shared/decor/Eau';
import { GhostyEnVol } from '../../../shared/ghosty/GhostyEnVol';
import { BRAS, ghostyA, type Etape } from '../../../shared/ghosty/trajet';
import { isoMatrix } from '../../../shared/iso/projection';
import { Bloc, SceneIso } from '../../../shared/iso/volumes';
import { clamp, progress } from '../../../shared/lib/anim';
import { Titres } from '../../../shared/text/Titres';
import { audio, colors, police, type Tons } from '../../../shared/theme';
import { Voix, dit } from '../../../shared/voix/Voix';
import sonDo from '../audio/do.wav';
import doSol from '../audio/do_sol.wav';
import h1 from '../audio/h1.wav';
import h2 from '../audio/h2.wav';
import h3 from '../audio/h3.wav';
import quinte from '../audio/quinte.wav';
import { SCENES, presence } from '../scenes';
import { SOL_CACHE, enregistrement } from '../voix';

const { from, durationInFrames: DUREE } = SCENES.solCache;
// Les moments où chaque mot est dit
const v = (s: number) => dit(SOL_CACHE.phrases, s);
const T = { un: v(0.84), deux: v(1.94), trois: v(4.66), tout: v(7.85), leSol: v(12.8), tourSol: v(13.61), leDo: v(15.79), tourDo: v(17.72), rapport: v(19.15), simple: v(24.43) };
// Les notes, dans les blancs de la voix. `force` : une harmonique seule est un peu plus douce
const n = SOL_CACHE.note;
const SON = { h1: n('f1').de, h2: n('f2').de, h3: n('f3').de, tout: n('tout').de, solDedans: n('tout').de + 22, sol: n('sol').de, do: n('do').de, quinte: n('quinte').de, fin: n('fin').de };
const SONS = [
  { at: SON.h1, d: n('f1').d, src: h1, force: 0.8, serre: 1 },
  { at: SON.h2, d: n('f2').d, src: h2, force: 0.57, serre: 2 },
  { at: SON.h3, d: n('f3').d, src: h3, force: 0.46, serre: 3 },
  { at: SON.tout, d: n('tout').d, src: sonDo, force: 1, serre: 1 },
  { at: SON.solDedans, d: 34, src: h3, force: 0.4, serre: 3 },
  { at: SON.sol, d: n('sol').d, src: h3, force: 0.46, serre: 3 },
  { at: SON.do, d: n('do').d, src: h2, force: 0.57, serre: 2 },
  { at: SON.quinte, d: n('quinte').d, src: quinte, force: 0.9, serre: 1.5 },
  { at: SON.fin, d: n('fin').d, src: doSol, force: 1, serre: 1 },
];
export const ECHOS: Echo[] = SONS.map((s) => ({ de: s.at, a: s.at + s.d, serre: s.serre, force: s.at === SON.solDedans ? 0.6 : 1 }));

const SOL_Z = -1.6;
const MARCHE = 1.85;
const FILTRE: { at: number; allumes: number[] }[] = [
  { at: T.un, allumes: [1] },
  { at: T.deux, allumes: [1, 2] },
  { at: T.trois, allumes: [3] },
  { at: T.tout, allumes: [1, 2, 3, 4, 5, 6, 7, 8] },
  { at: SON.solDedans, allumes: [3] },
  { at: T.leDo, allumes: [2, 3] },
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
  { at: T.un + 6, x: 610, y: 1330, tilt: 0.05, ...BRAS.montreGauche, face: 'montre' },
  { at: T.deux - 6, x: 610, y: 1330, tilt: 0.05, ...BRAS.montreGauche, face: 'montre' },
  { at: T.deux + 10, x: 680, y: 1260, tilt: 0.05, ...BRAS.montreGauche, face: 'content' },
  { at: T.trois - 6, x: 680, y: 1260, tilt: 0.05, ...BRAS.montreGauche, face: 'content' },
  { at: T.trois + 12, x: 745, y: 1200, tilt: 0.08, ...BRAS.montreGauche, face: 'surpris' },
  { at: T.tout, x: 745, y: 1200, tilt: 0.08, ...BRAS.montreGauche, face: 'surpris' },
  { at: T.tout + 22, x: 930, y: 980, tilt: 0.04, ...BRAS.repos, face: 'montre' },
  { at: SON.tout - 8, x: 930, y: 980, tilt: 0.04, ...BRAS.repos, face: 'montre' },
  { at: SON.tout + 4, x: 930, y: 980, tilt: 0.04, ...BRAS.casque, face: 'ecoute' },
  { at: T.leSol, x: 930, y: 980, tilt: 0.04, ...BRAS.casque, face: 'ecoute' },
  { at: T.tourSol, x: 940, y: 900, tilt: 0.05, ...BRAS.montreGauche, face: 'montre' },
  { at: T.rapport, x: 940, y: 900, tilt: 0.05, ...BRAS.montreGauche, face: 'montre' },
  { at: v(21.15), x: 930, y: 880, tilt: 0, ...BRAS.enAir, face: 'content' },
  { at: T.simple, x: 930, y: 880, tilt: 0, ...BRAS.enAir, face: 'content' },
  { at: T.simple + 16, x: 930, y: 880, tilt: 0.04, ...BRAS.repos, face: 'content' },
  { at: SON.fin - 8, x: 930, y: 880, tilt: 0.04, ...BRAS.repos, face: 'content' },
  { at: SON.fin + 4, x: 930, y: 880, tilt: 0.06, ...BRAS.chant, face: 'chante' },
  { at: DUREE - 8, x: 930, y: 880, tilt: 0.06, ...BRAS.chant, face: 'chante' },
  { at: DUREE, x: 945, y: 830, tilt: 0.04, ...BRAS.repos, face: 'montre' },
];

const CUBE = 2.7;
const TOURS = [
  { nom: 'sol', x: 17, y: 7.6, cubes: 3, at: T.tourSol, tons: colors.sol },
  { nom: 'do', x: 13.4, y: 11.2, cubes: 2, at: T.tourDo, tons: colors.do },
];

export const SolCache: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ghosty = ghostyA(frame, { trajet: TRAJET, horloge: from, chants: [[SON.fin, DUREE - 8]], clignements: [66, 130, 210, 300, 450, 540, 650, 780] });
  const marches = Array.from({ length: 8 }, (_, i) => {
    const n = i + 1;
    const s = spring({ frame: frame - i * 2, fps, config: { damping: 15, stiffness: 130 } });
    return { n, y: 16 - 2 * n, h: Math.max(0.01, MARCHE * n * s), gris: 1 - allume(n, frame), tons: tonsDe(n) };
  });
  const note = (d: number, force: number) => (f: number) => audio.entreVoix * force * interpolate(f, [0, 2, d - 11, d - 1], [0, 1, 1, 0], clamp) * (0.6 + 0.4 * Math.exp(-f / 14));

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
      <GhostyEnVol frame={frame} etat={ghosty} notes={[SON.fin]} />
      <Titres
        frame={frame}
        titres={[
          { de: 0, a: T.deux - 2, lignes: ['On part', 'd’un do'], couleur: colors.do[1] },
          { de: T.deux - 2, a: T.trois - 2, lignes: ['2 fois F', 'encore un do'], couleur: colors.do[1] },
          { de: T.trois - 2, a: T.tout - 2, lignes: ['3 fois F', 'c’est un sol'], couleur: colors.sol[1] },
          { de: T.tout - 2, a: T.leSol - 2, lignes: ['Dans un do', 'déjà un sol'], couleur: colors.sol[1] },
          { de: T.leSol - 2, a: T.leDo - 2, lignes: ['Le sol', 'la 3e onde'], couleur: colors.sol[1] },
          { de: T.leDo - 2, a: T.rapport - 2, lignes: ['Le do', 'la 2e onde'], couleur: colors.do[1] },
          { de: T.rapport - 2, a: T.simple - 2, lignes: ['Un rapport', 'de 3 pour 2'], couleur: colors.sol[1] },
          { de: T.simple - 2, a: DUREE, lignes: ['Rapport simple', 'c’est consonant'], couleur: colors.sol[1] },
        ]}
      />
      <Voix src={enregistrement('3-sol-cache-traitee')} phrases={SOL_CACHE.phrases} />
      {SONS.map((s) => (
        <Sequence key={s.at} from={s.at} durationInFrames={s.d} layout="none">
          <Audio src={s.src} volume={note(s.d, s.force)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
