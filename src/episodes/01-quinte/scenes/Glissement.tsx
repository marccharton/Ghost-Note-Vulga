// Do, do dièse, sol : la même échelle d'harmoniques glisse à côté de celle du do.
// Hauteur = hauteur de note (échelle en demi-tons), donc l'échelle monte d'un bloc.
// Le jaune n'est jamais posé à la main : il s'allume quand deux harmoniques coïncident vraiment.
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import config from '../audio.config.json';
import { GhostyEnVol } from '../../../shared/ghosty/GhostyEnVol';
import { BRAS, ghostyA, type Etape } from '../../../shared/ghosty/trajet';
import { isoMatrix, project } from '../../../shared/iso/projection';
import { Bloc, SceneIso } from '../../../shared/iso/volumes';
import { clamp, progress } from '../../../shared/lib/anim';
import { melange, passage } from '../../../shared/lib/couleur';
import { octaves } from '../../../shared/lib/glissement';
import { Titres, type TitreMinute } from '../../../shared/text/Titres';
import { audio, colors, police } from '../../../shared/theme';
import commun16 from '../audio/commun16.wav';
import commun12 from '../audio/commun12.wav';
import commun15 from '../audio/commun15.wav';
import commun18 from '../audio/commun18.wav';
import commun3 from '../audio/commun3.wav';
import commun6 from '../audio/commun6.wav';
import commun9 from '../audio/commun9.wav';
import sonDo from '../audio/do.wav';
import sonGlissement from '../audio/glissement.wav';
import { SCENES, presence } from '../scenes';

const { from, durationInFrames: DUREE } = SCENES.glissement;

// Repères de la scène, en frames
const T = {
  echelle: 4,
  son: 24,
  copie: 78, // la deuxième échelle sort de la première
  copieFin: 108,
  liens: 112, // tout tombe en face
  dieseDebut: 198,
  diese: 270,
  monte: 315, // on va chercher la 16e
  haut: 333,
  ratio: 346, // l'échelle passe en sourdine, le ratio arrive
  frotte: 424,
  descend: 465,
  bas: 483,
  sol: 549,
  recul: 600, // on voit les deux échelles en entier
  serie: 630, // les harmoniques communes s'allument une par une
} as const;

const RANGS = Array.from({ length: 18 }, (_, i) => i + 1);
// Harmoniques du do qu'on retrouve dans le sol : une sur trois
const COMMUNES = [
  { n: 3, son: commun3 },
  { n: 6, son: commun6 },
  { n: 9, son: commun9 },
  { n: 12, son: commun12 },
  { n: 15, son: commun15 },
  { n: 18, son: commun18 },
];
const ECART_SERIE = 9;
const LARGEUR = 8.2; // longueur d'un barreau
const Y = 11.35;
const DEMI = 0.45; // demi-profondeur d'un barreau
const CENTRE = 10.6; // altitude du milieu de l'écran
const demiTons = (rapport: number) => 12 * Math.log2(rapport);
const doux = Easing.inOut(Easing.cubic);

// 1 quand une harmonique de `rapport × do` tombe pile sur `f`, 0 dès qu'elle est à côté
const coincide = (ecart: number) => interpolate(Math.abs(ecart), [0.015, 0.06], [1, 0], clamp);

const TRAJET: Etape[] = [
  { at: 0, x: 945, y: 830, tilt: 0.04, ...BRAS.repos, face: 'montre' },
  { at: 26, x: 945, y: 800, tilt: 0.05, ...BRAS.casque, face: 'ecoute' },
  { at: 78, x: 945, y: 800, tilt: 0.05, ...BRAS.casque, face: 'ecoute' },
  { at: 100, x: 945, y: 860, tilt: 0.08, ...BRAS.montreGauche, face: 'montre' },
  { at: 118, x: 945, y: 860, tilt: 0.08, ...BRAS.montreGauche, face: 'montre' },
  { at: 136, x: 945, y: 800, tilt: 0, ...BRAS.enAir, face: 'content' },
  { at: 200, x: 945, y: 800, tilt: 0, ...BRAS.enAir, face: 'content' },
  { at: 224, x: 945, y: 780, tilt: 0.06, ...BRAS.repos, face: 'pense' },
  { at: 252, x: 945, y: 780, tilt: 0.06, ...BRAS.repos, face: 'pense' },
  { at: 270, x: 945, y: 800, tilt: -0.06, ...BRAS.casque, face: 'grimace' },
  { at: 314, x: 945, y: 800, tilt: -0.06, ...BRAS.casque, face: 'grimace' },
  { at: 333, x: 945, y: 760, tilt: 0.08, ...BRAS.montreGauche, face: 'surpris' },
  { at: 352, x: 945, y: 760, tilt: 0.08, ...BRAS.montreGauche, face: 'surpris' },
  { at: 374, x: 945, y: 740, tilt: 0.04, ...BRAS.repos, face: 'bof' },
  { at: 418, x: 945, y: 740, tilt: 0.04, ...BRAS.repos, face: 'bof' },
  { at: 434, x: 945, y: 750, tilt: -0.05, ...BRAS.casque, face: 'grimace' },
  { at: 495, x: 945, y: 810, tilt: -0.04, ...BRAS.casque, face: 'grimace' },
  { at: 545, x: 945, y: 800, tilt: 0.04, ...BRAS.casque, face: 'ecoute' },
  { at: 559, x: 945, y: 800, tilt: 0.08, ...BRAS.chant, face: 'chante' },
  { at: 598, x: 945, y: 800, tilt: 0.08, ...BRAS.chant, face: 'chante' },
  { at: 624, x: 945, y: 1210, tilt: 0.08, ...BRAS.montreGauche, face: 'montre' },
  { at: 632, x: 945, y: 1210, tilt: 0.08, ...BRAS.montreGauche, face: 'montre' },
  { at: 684, x: 945, y: 720, tilt: 0.08, ...BRAS.montreGauche, face: 'content' },
  { at: 704, x: 945, y: 720, tilt: 0.05, ...BRAS.enAir, face: 'content' },
  { at: 720, x: 945, y: 800, tilt: 0.08, ...BRAS.chant, face: 'chante' },
  { at: DUREE, x: 945, y: 800, tilt: 0.08, ...BRAS.chant, face: 'chante' },
];

const TITRES: TitreMinute[] = [
  { de: 0, a: 242, lignes: ['Do et do', 'tout tombe en face'], couleur: colors.do[1] },
  { de: 244, a: T.ratio, lignes: ['Do et do dièse', 'ça frotte'], couleur: colors.frotte[2] },
  { de: T.ratio, a: T.frotte, lignes: ['Le ratio', '16 pour 15'], couleur: colors.frotte[2] },
  { de: T.frotte, a: 519, lignes: ['16 pour 15', 'ça frotte'], couleur: colors.frotte[2] },
  { de: 521, a: T.recul, lignes: ['3 pour 2', 'ça retombe en face'], couleur: colors.sol[1] },
  { de: T.recul, a: DUREE, lignes: ['Do et sol', 's’entrecoupent'], couleur: colors.sol[1] },
];

// Deux ratios en cubes, tous de la même taille : on voit tout de suite lequel est simple
const CUBE = { demi: 0.75, haut: 0.68, pas: 0.79 };
const BAS_TOURS = 1600;
const TOURS = [
  { sx: 752, cubes: 3, at: T.ratio + 6, tons: colors.sol },
  { sx: 832, cubes: 2, at: T.ratio + 10, tons: colors.do },
  { sx: 932, cubes: 16, at: T.ratio + 18, tons: colors.commun },
  { sx: 1012, cubes: 15, at: T.ratio + 22, tons: colors.commun },
].map((t) => ({ ...t, x: 17 + (t.sx - 540) / 52, y: 17 - (t.sx - 540) / 52 }));

// Les échelles se perdent sous le titre, en suivant la pente isométrique
const fonduHaut = (recul: number) => `linear-gradient(210deg, transparent ${800 - 60 * recul}px, black ${880 - 80 * recul}px)`;

export const Glissement: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ghosty = ghostyA(frame, { trajet: TRAJET, horloge: from, chants: [[T.sol, 604], [712, DUREE + 10]], tremble: [[T.diese - 4, T.monte], [T.frotte + 4, T.bas + 14]], clignements: [58, 170, 398, 514, 660] });

  // Où en est la deuxième échelle, en demi-tons au-dessus du do
  const decalage = 12 * octaves(config.glissement, frame / fps);
  // Voyage vers le haut : on monte et on écarte les barreaux pour les lire
  const voyage = interpolate(frame, [T.monte, T.haut, T.descend, T.bas], [0, 1, 1, 0], { ...clamp, easing: doux });
  // À la fin, on recule : toute l'échelle tient à l'écran
  const recul = progress(frame, T.recul, 24, doux);
  const pas = 0.68 + 0.72 * voyage - 0.18 * recul; // unités par demi-ton
  const epaisseur = 0.5 - 0.18 * recul;
  const vise = 18 + 28.5 * voyage + 7 * recul; // demi-ton au centre de l'écran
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

  // pendant le ratio, seule l'harmonique commune reste en couleur
  const ratio = progress(frame, T.ratio, 8) * (1 - progress(frame, T.descend - 6, 8));
  // recul : tout s'éteint, puis chaque harmonique commune se rallume à son tour
  const eteint = progress(frame, T.recul + 4, 10);
  const rang = (cote: 'A' | 'B', n: number) => n / (cote === 'A' ? 3 : 2);
  const tour = (cote: 'A' | 'B', n: number) => T.serie + (rang(cote, n) - 1) * ECART_SERIE;
  const eclat = (cote: 'A' | 'B', b: { n: number; commun: number }) => b.commun * progress(frame, tour(cote, b.n), 4);
  const gris = (cote: 'A' | 'B', b: { n: number; commun: number }) => Math.max(ratio * (1 - b.commun), eteint * (1 - eclat(cote, b)));
  // le do est dessiné jusqu'à 18 : au-delà, le sol n'aurait plus rien en face
  const barreauxSol = frame < T.sol ? barreauxB : barreauxB.filter((b) => b.n <= 12);
  const visible = (z: number) => z > -14 && z < 48;
  const barreau = (x: number, z: number) => ({ min: [x, Y - DEMI, leve(z)] as [number, number, number], max: [x + LARGEUR, Y + DEMI, leve(z) + epaisseur] as [number, number, number] });
  const montant = (x: number) => <Bloc min={[x - 0.35, Y - 0.35, sol]} max={[x + 0.35, Y + 0.35, leve(altitude(60))]} tons={colors.socle} />;
  const xDroite = LARGEUR + xCopie;

  const etiquette = (cote: 'A' | 'B', b: { n: number; z: number; commun: number }) => {
    if (!visible(b.z)) return null;
    const [px, py] = cote === 'A' ? project(-0.5, Y, leve(b.z)) : project(xDroite + 0.5, Y, leve(b.z));
    // au-dessus de 8, les barreaux sont trop serrés pour être numérotés, sauf quand on monte les voir
    const o = (b.n > 8 ? Math.max(progress(voyage, 0.55, 0.3), eteint) : 1) * progress(frame, cote === 'A' ? T.echelle + 14 : T.copieFin - 4, 8);
    return (
      <text key={cote + b.n} x={px + (cote === 'A' ? -12 : 14)} y={py + (cote === 'A' ? 2 : 4)} textAnchor={cote === 'A' ? 'end' : 'start'} fontSize={38 + (16 + 26 * ratio - 8 * eteint) * b.commun + 26 * eteint * eclat(cote, b) * Math.exp(-Math.max(0, frame - tour(cote, b.n)) / 5)} fill={colors.nuit} opacity={o * (1 - ratio * (1 - b.commun)) * (1 - eteint * (1 - eclat(cote, b)))} style={police}>
        ×{b.n}
      </text>
    );
  };

  const nom = (texte: string, x: number, opacity: number) => (
    <text transform={isoMatrix('gauche', x, Y + 2.2, sol - 1.72)} textAnchor="middle" fontSize={56} fill={colors.nuit} opacity={opacity} style={police}>
      {texte}
    </text>
  );

  const volumeFond = (f: number) => audio.underVoice * 0.55 * interpolate(f, [T.monte, T.haut, T.frotte - 4, T.frotte + 6, T.recul, T.recul + 20, 700, 716], [1, 0.4, 0.4, 1, 1, 0.5, 0.5, 1], clamp) * interpolate(f, [DUREE - 40, DUREE - 4], [1, 0], clamp);
  const tinte = (f: number) => audio.underVoice * 0.5 * Math.exp(-f / 16);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: presence(frame, DUREE), maskImage: fonduHaut(recul), WebkitMaskImage: fonduHaut(recul) }}>
        <SceneIso>
          <Bloc min={[-1.6, Y - 2.2, sol - 2.3]} max={[LARGEUR * 2 + 1.6, Y + 2.2, sol]} tons={colors.socle} />
          {montant(0)}
          {barreauxA.map((b) => (visible(b.z) ? <Bloc key={b.n} {...barreau(0, b.z)} tons={melange(colors.do, colors.commun, b.commun)} gris={gris('A', b)} /> : null))}
          {copie > 0 ? barreauxSol.map((b) => (visible(b.z) ? <Bloc key={b.n} {...barreau(xCopie, b.z)} tons={melange(tonsB, colors.commun, b.commun)} gris={gris('B', b)} /> : null)) : null}
          {montant(xDroite)}
          {ratio > 0
            ? TOURS.map((t) =>
                Array.from({ length: t.cubes }, (_, k) => {
                  const s = spring({ frame: frame - t.at - k * 1.6, fps, config: { damping: 14, stiffness: 170 } }) * progress(ratio, 0, 0.6);
                  const c = CUBE.demi * Math.min(1, s * 1.3);
                  const z = (1055 + 34 * 15 - BAS_TOURS) / 30 + k * CUBE.pas;
                  return c > 0.02 ? <Bloc key={t.sx + '-' + k} min={[t.x - c, t.y - c, z]} max={[t.x + c, t.y + c, z + CUBE.haut]} tons={t.tons} /> : null;
                }),
              )
            : null}
        </SceneIso>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          {barreauxA.map((b) => etiquette('A', b))}
          {copie > 0 ? barreauxSol.map((b) => etiquette('B', b)) : null}
          {[
            { texte: '3 pour 2', x: 792, cubes: 3, at: T.ratio + 14 },
            { texte: '16 pour 15', x: 954, cubes: 16, at: T.ratio + 48 },
          ].map((e) => (
            <text key={e.texte} x={e.x} y={BAS_TOURS - 54 - e.cubes * CUBE.pas * 30} textAnchor="middle" fontSize={44} fill={colors.nuit} opacity={ratio * progress(frame, e.at, 6)} style={police}>
              {e.texte}
            </text>
          ))}
          {nom('Do', LARGEUR * 0.5, progress(frame, T.echelle + 10, 8))}
          {nom('Do', LARGEUR * 1.5, progress(frame, T.copieFin - 6, 8) * (1 - progress(versDiese, 0.4, 0.2)))}
          {nom('Do dièse', LARGEUR * 1.5, progress(versDiese, 0.6, 0.3) * (1 - progress(versSol, 0.35, 0.2)))}
          {nom('Sol', LARGEUR * 1.5, progress(versSol, 0.6, 0.3))}
        </svg>
      </AbsoluteFill>
      <GhostyEnVol frame={frame} etat={ghosty} notes={[T.sol, 712]} />
      <Titres frame={frame} titres={TITRES} />
      <Audio src={sonDo} volume={(f) => volumeFond(f) * progress(f, T.son, 3)} />
      <Audio src={sonGlissement} volume={(f) => volumeFond(f) * progress(f, T.copieFin - 6, 8)} />
      <Sequence from={T.haut - 3} layout="none">
        <Audio src={commun16} volume={(f) => tinte(f) * 0.2} />
      </Sequence>
      <Sequence from={T.sol} layout="none">
        <Audio src={commun3} volume={tinte} />
      </Sequence>
      <Sequence from={T.sol + 12} layout="none">
        <Audio src={commun6} volume={(f) => tinte(f) * 0.7} />
      </Sequence>
      {COMMUNES.map((c, k) => (
        <Sequence key={c.n} from={T.serie + k * ECART_SERIE} layout="none">
          <Audio src={c.son} volume={(f) => tinte(f) * (2.4 / c.n)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
