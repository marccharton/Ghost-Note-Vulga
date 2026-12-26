// Do, do dièse, sol : la même échelle d'harmoniques glisse à côté de celle du do.
// Hauteur = hauteur de note (échelle en demi-tons), donc l'échelle monte d'un bloc.
// Le jaune n'est jamais posé à la main : il s'allume quand deux harmoniques coïncident vraiment.
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import config from '../audio.config.json';
import { Ondes } from '../../../shared/decor/Ondes';
import { GhostyCorps, GhostyVisage, type Expression, type Pose } from '../../../shared/ghosty/Ghosty';
import { NotesMusique } from '../../../shared/ghosty/NotesMusique';
import { isoMatrix, project } from '../../../shared/iso/projection';
import { Bloc, SceneIso } from '../../../shared/iso/volumes';
import { clamp, progress } from '../../../shared/lib/anim';
import { melange, passage } from '../../../shared/lib/couleur';
import { octaves } from '../../../shared/lib/glissement';
import { Titre } from '../../../shared/text/Titre';
import { audio, colors, police } from '../../../shared/theme';
import commun16 from '../audio/commun16.wav';
import commun3 from '../audio/commun3.wav';
import commun6 from '../audio/commun6.wav';
import sonDo from '../audio/do.wav';
import sonGlissement from '../audio/glissement.wav';

export const DUREE = 840;

// Repères de la scène, en frames
const T = {
  echelle: 4,
  son: 24,
  copie: 78, // la deuxième échelle sort de la première
  copieFin: 108,
  liens: 112, // tout tombe en face
  dieseDebut: 198,
  diese: 270,
  monte: 390, // on va chercher la 16e
  haut: 462,
  descend: 540,
  bas: 592,
  solDebut: 606,
  sol: 690,
} as const;

const RANGS = Array.from({ length: 18 }, (_, i) => i + 1);
const LARGEUR = 8.2; // longueur d'un barreau
const Y = 11.35;
const DEMI = 0.45; // demi-profondeur d'un barreau
const EPAISSEUR = 0.5;
const CENTRE = 10.6; // altitude du milieu de l'écran
const demiTons = (rapport: number) => 12 * Math.log2(rapport);
const doux = Easing.inOut(Easing.cubic);

// 1 quand une harmonique de `rapport × do` tombe pile sur `f`, 0 dès qu'elle est à côté
const coincide = (ecart: number) => interpolate(Math.abs(ecart), [0.015, 0.06], [1, 0], clamp);

type Etape = { at: number; x: number; y: number; tilt: number; left: [number, number]; right: [number, number]; face: Expression };
const TRAJET: Etape[] = [
  { at: 0, x: 1300, y: 700, tilt: 0.25, left: [-5.6, 0.6], right: [5.2, -2.4], face: 'montre' },
  { at: 26, x: 945, y: 800, tilt: 0.05, left: [-4.6, 0.6], right: [4.6, 0.6], face: 'ecoute' },
  { at: 78, x: 945, y: 800, tilt: 0.05, left: [-4.6, 0.6], right: [4.6, 0.6], face: 'ecoute' },
  { at: 100, x: 945, y: 860, tilt: 0.08, left: [-6, -1.6], right: [4.6, -2.8], face: 'montre' },
  { at: 118, x: 945, y: 860, tilt: 0.08, left: [-6, -1.6], right: [4.6, -2.8], face: 'montre' },
  { at: 136, x: 945, y: 800, tilt: 0, left: [-5, 1.6], right: [4.7, 1.6], face: 'content' },
  { at: 200, x: 945, y: 800, tilt: 0, left: [-5, 1.6], right: [4.7, 1.6], face: 'content' },
  { at: 224, x: 945, y: 780, tilt: 0.06, left: [-4.6, -2.6], right: [4.6, -2.6], face: 'pense' },
  { at: 252, x: 945, y: 780, tilt: 0.06, left: [-4.6, -2.6], right: [4.6, -2.6], face: 'pense' },
  { at: 272, x: 945, y: 800, tilt: -0.06, left: [-4.3, 0.5], right: [4.3, 0.5], face: 'grimace' },
  { at: 388, x: 945, y: 800, tilt: -0.06, left: [-4.3, 0.5], right: [4.3, 0.5], face: 'grimace' },
  { at: 420, x: 945, y: 690, tilt: 0, left: [-5, 1.4], right: [4.6, -2.6], face: 'pense' },
  { at: 456, x: 945, y: 730, tilt: 0.05, left: [-5.8, -0.6], right: [4.6, -2.6], face: 'pense' },
  { at: 474, x: 945, y: 790, tilt: 0.08, left: [-6, -1.2], right: [4.8, 1.2], face: 'surpris' },
  { at: 536, x: 945, y: 790, tilt: 0.08, left: [-6, -1.2], right: [4.8, 1.2], face: 'surpris' },
  { at: 590, x: 945, y: 940, tilt: -0.04, left: [-4.3, 0.5], right: [4.3, 0.5], face: 'grimace' },
  { at: 612, x: 945, y: 940, tilt: -0.04, left: [-4.3, 0.5], right: [4.3, 0.5], face: 'grimace' },
  { at: 684, x: 945, y: 800, tilt: 0.04, left: [-5, 1], right: [5, 1], face: 'ecoute' },
  { at: 700, x: 945, y: 800, tilt: 0.08, left: [-5.4, 0.8], right: [4.7, 1.8], face: 'chante' },
  { at: 840, x: 945, y: 800, tilt: 0.08, left: [-5.4, 0.8], right: [4.7, 1.8], face: 'chante' },
];
const CLIGNEMENTS = [58, 170, 330, 510, 650];

const useGhosty = (frame: number) => {
  const at = TRAJET.map((e) => e.at);
  const lire = (f: number, v: (e: Etape) => number) => interpolate(f, at, TRAJET.map(v), { ...clamp, easing: doux });
  const x = lire(frame, (e) => e.x);
  const vx = x - lire(frame - 1, (e) => e.x);
  const vy = lire(frame, (e) => e.y) - lire(frame - 1, (e) => e.y);
  const chant = progress(frame, T.sol, 10);
  // il tremble tant que ça frotte
  const tremble = Math.sin(frame * 2.4) * 3.5 * interpolate(frame, [T.diese - 8, T.diese + 4, T.monte - 6, T.monte], [0, 1, 1, 0], clamp);
  const pose: Pose = {
    x: x + Math.sin(frame / 17) * 5 + tremble,
    y: lire(frame, (e) => e.y) + Math.sin(frame / 11) * 9 - Math.abs(Math.sin(((frame - T.sol) / 15) * Math.PI)) * 14 * chant,
    size: 0.62,
    tilt: lire(frame, (e) => e.tilt) - Math.max(-0.32, Math.min(0.32, vx * 0.012)) + Math.sin(((frame - T.sol) / 30) * Math.PI) * 0.12 * chant,
    left: [lire(frame, (e) => e.left[0]), lire(frame, (e) => e.left[1]) + Math.sin(frame / 8) * 0.25],
    right: [lire(frame, (e) => e.right[0]), lire(frame, (e) => e.right[1]) + Math.sin(frame / 8 + 1) * 0.25],
    sway: frame / 9 - vx * 0.03,
    squash: 1 + Math.min(0.14, Math.abs(vy) * 0.008),
  };
  let face = TRAJET[0].face;
  let blink = 0;
  TRAJET.forEach((e, i) => {
    if (i === 0) return;
    const m = Math.round(TRAJET[i - 1].at + Math.min(6, (e.at - TRAJET[i - 1].at) / 2));
    if (frame >= m) face = e.face;
    if (e.face !== TRAJET[i - 1].face) blink = Math.max(blink, 1 - Math.abs(frame - m) / 3);
  });
  CLIGNEMENTS.forEach((c) => (blink = Math.max(blink, 1 - Math.abs(frame - c) / 3)));
  return { pose, face, blink, mouth: 0.55 + 0.45 * Math.abs(Math.sin(((frame - T.sol) / 15) * Math.PI)) };
};

const TITRES: { de: number; a: number; lignes: [string, string]; couleur: string }[] = [
  { de: 0, a: 236, lignes: ['Do et do', 'tout tombe en face'], couleur: colors.do[1] },
  { de: 244, a: 652, lignes: ['Do et do dièse', 'ça frotte'], couleur: colors.frotte[2] },
  { de: 660, a: DUREE + 20, lignes: ['Do et sol', 'ça retombe en face'], couleur: colors.sol[1] },
];

// Les échelles se perdent sous le titre, en suivant la pente isométrique
const FONDU_HAUT = 'linear-gradient(210deg, transparent 800px, black 880px)';

export const Glissement: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ghosty = useGhosty(frame);

  // Où en est la deuxième échelle, en demi-tons au-dessus du do
  const decalage = 12 * octaves(config.glissement, frame / fps);
  // Voyage vers le haut : on monte et on écarte les barreaux pour les lire
  const voyage = interpolate(frame, [T.monte, T.haut, T.descend, T.bas], [0, 1, 1, 0], { ...clamp, easing: doux });
  const pas = 0.68 + 0.72 * voyage; // unités par demi-ton
  const vise = 18 + 28.5 * voyage; // demi-ton au centre de l'écran
  const altitude = (demi: number) => CENTRE + (demi - vise) * pas;

  const pousse = spring({ frame: frame - T.echelle, fps, config: { damping: 15, stiffness: 90 } });
  const copie = progress(frame, T.copie, T.copieFin - T.copie, doux);
  const xCopie = LARGEUR * copie;
  const sol = altitude(0) - 1.3;
  const leve = (z: number) => sol + (z - sol) * Math.max(0, pousse);

  const versDiese = interpolate(decalage, [0, demiTons(16 / 15)], [0, 1], clamp);
  const versSol = interpolate(decalage, [demiTons(16 / 15), demiTons(3 / 2)], [0, 1], clamp);
  const tonsB = versSol > 0 ? passage(colors.frotte, colors.sol, versSol) : passage(colors.do, colors.frotte, versDiese);

  const plusProche = (d: number, autres: number[]) => autres.reduce((m, a) => (Math.abs(a - d) < Math.abs(m) ? a - d : m), 99);
  const hA = RANGS.map((n) => demiTons(n));
  const hB = RANGS.map((n) => demiTons(n) + decalage);
  // au départ, l'allumage monte de bas en haut
  const allume = (h: number) => progress(frame, T.liens + h * 0.6, 7);
  const barreauxA = RANGS.map((n, i) => ({ n, z: altitude(hA[i]), commun: coincide(plusProche(hA[i], hB)) * allume(hA[i]) }));
  const barreauxB = RANGS.map((n, i) => ({ n, z: altitude(hB[i]), commun: coincide(plusProche(hB[i], hA)) * allume(hB[i]) }));

  const visible = (z: number) => z > -14 && z < 48;
  const barreau = (x: number, z: number) => ({ min: [x, Y - DEMI, leve(z)] as [number, number, number], max: [x + LARGEUR, Y + DEMI, leve(z) + EPAISSEUR] as [number, number, number] });
  const montant = (x: number) => <Bloc min={[x - 0.35, Y - 0.35, sol]} max={[x + 0.35, Y + 0.35, leve(altitude(60))]} tons={colors.socle} />;
  const xDroite = LARGEUR + xCopie;

  const etiquette = (cote: 'A' | 'B', b: { n: number; z: number; commun: number }) => {
    if (!visible(b.z)) return null;
    const [px, py] = cote === 'A' ? project(-0.5, Y, leve(b.z)) : project(xDroite + 0.5, Y, leve(b.z));
    // au-dessus de 8, les barreaux sont trop serrés pour être numérotés, sauf quand on monte les voir
    const o = (b.n > 8 ? progress(voyage, 0.55, 0.3) : 1) * progress(frame, cote === 'A' ? T.echelle + 14 : T.copieFin - 4, 8);
    return (
      <text key={cote + b.n} x={px + (cote === 'A' ? -12 : 14)} y={py + (cote === 'A' ? 2 : 4)} textAnchor={cote === 'A' ? 'end' : 'start'} fontSize={38 + 16 * b.commun} fill={colors.nuit} opacity={o} style={police}>
        ×{b.n}
      </text>
    );
  };

  const nom = (texte: string, x: number, opacity: number) => (
    <text transform={isoMatrix('gauche', x, Y + 2.2, sol - 1.72)} textAnchor="middle" fontSize={56} fill={colors.nuit} opacity={opacity} style={police}>
      {texte}
    </text>
  );

  const debutTitre = TITRES.find((t) => frame < t.a) ?? TITRES[TITRES.length - 1];
  const volumeFond = (f: number) => audio.underVoice * 0.55 * interpolate(f, [T.monte, T.haut, T.descend, T.bas], [1, 0.4, 0.4, 1], clamp) * interpolate(f, [DUREE - 40, DUREE - 4], [1, 0], clamp);
  const tinte = (f: number) => audio.underVoice * 0.5 * Math.exp(-f / 16);

  return (
    <AbsoluteFill>
      <Ondes cx={458} cy={1030} />
      <AbsoluteFill style={{ maskImage: FONDU_HAUT, WebkitMaskImage: FONDU_HAUT }}>
        <SceneIso>
          <Bloc min={[-1.6, Y - 2.2, sol - 2.3]} max={[LARGEUR * 2 + 1.6, Y + 2.2, sol]} tons={colors.socle} />
          {montant(0)}
          {barreauxA.map((b) => (visible(b.z) ? <Bloc key={b.n} {...barreau(0, b.z)} tons={melange(colors.do, colors.commun, b.commun)} /> : null))}
          {copie > 0 ? barreauxB.map((b) => (visible(b.z) ? <Bloc key={b.n} {...barreau(xCopie, b.z)} tons={melange(tonsB, colors.commun, b.commun)} /> : null)) : null}
          {montant(xDroite)}
        </SceneIso>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          {barreauxA.map((b) => etiquette('A', b))}
          {copie > 0 ? barreauxB.map((b) => etiquette('B', b)) : null}
          {nom('Do', LARGEUR * 0.5, progress(frame, T.echelle + 10, 8))}
          {nom('Do', LARGEUR * 1.5, progress(frame, T.copieFin - 6, 8) * (1 - progress(versDiese, 0.4, 0.2)))}
          {nom('Do dièse', LARGEUR * 1.5, progress(versDiese, 0.6, 0.3) * (1 - progress(versSol, 0.35, 0.2)))}
          {nom('Sol', LARGEUR * 1.5, progress(versSol, 0.6, 0.3))}
        </svg>
      </AbsoluteFill>
      <SceneIso>
        <GhostyCorps pose={ghosty.pose} />
      </SceneIso>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {[0, 72].map((d) => (frame > T.sol + d ? <NotesMusique key={d} frame={frame} from={T.sol + d} x={ghosty.pose.x} y={ghosty.pose.y} /> : null))}
        <GhostyVisage pose={ghosty.pose} expression={ghosty.face} blink={ghosty.blink} mouth={ghosty.mouth} />
      </svg>
      <div style={{ ...police, position: 'absolute', top: 128, width: '100%', textAlign: 'center', fontSize: 62, letterSpacing: '-0.03em', color: colors.bleu, opacity: progress(frame, 0, 8) }}>Ghost-Note</div>
      <AbsoluteFill style={{ opacity: 1 - progress(frame, debutTitre.a - 6, 6) }}>
        <Titre frame={frame - debutTitre.de} fps={fps} lignes={debutTitre.lignes} couleur={debutTitre.couleur} marque={false} />
      </AbsoluteFill>
      <Audio src={sonDo} volume={(f) => volumeFond(f) * progress(f, T.son, 3)} />
      <Audio src={sonGlissement} volume={(f) => volumeFond(f) * progress(f, T.copieFin - 6, 8)} />
      <Sequence from={T.haut + 6} layout="none">
        <Audio src={commun16} volume={(f) => tinte(f) * 0.35} />
      </Sequence>
      <Sequence from={T.sol} layout="none">
        <Audio src={commun3} volume={tinte} />
      </Sequence>
      <Sequence from={T.sol + 12} layout="none">
        <Audio src={commun6} volume={(f) => tinte(f) * 0.7} />
      </Sequence>
    </AbsoluteFill>
  );
};
