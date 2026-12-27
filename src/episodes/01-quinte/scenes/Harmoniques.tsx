// « Un son, c'est une onde. Mais ce n'est pas juste une onde. »
// Les quatre ondes sont là du début à la fin : on filtre, on n'en ajoute jamais.
import { AbsoluteFill, Audio, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { GhostyEnVol } from '../../../shared/ghosty/GhostyEnVol';
import { BRAS, ghostyA, type Etape } from '../../../shared/ghosty/trajet';
import { isoMatrix } from '../../../shared/iso/projection';
import { Bloc, Boule, SceneIso, TrancheEau } from '../../../shared/iso/volumes';
import { clamp, progress } from '../../../shared/lib/anim';
import { Titres } from '../../../shared/text/Titres';
import { audio, colors, police } from '../../../shared/theme';
import { Voix, dit } from '../../../shared/voix/Voix';
import h1 from '../audio/h1.wav';
import h2 from '../audio/h2.wav';
import h3 from '../audio/h3.wav';
import h4 from '../audio/h4.wav';
import { SCENES, presence } from '../scenes';
import { HARMONIQUES, enregistrement } from '../voix';

const { from, durationInFrames: DUREE } = SCENES.harmoniques;
const X0 = 1.9;
const LONGUEUR = 16.2;
const NIVEAU = 2.5;

const ONDES = [
  { n: 1, amp: 1.75, sound: h1 },
  { n: 2, amp: 1.5, sound: h2 },
  { n: 3, amp: 1.25, sound: h3 },
  { n: 4, amp: 1.05, sound: h4 },
].map((o, i) => ({ ...o, at: i * 3, y: 16.4 - 4 * i, top: 1.6 + 2.6 * i, tons: i % 2 === 0 ? colors.socle : colors.clair }));

// Les moments où chaque mot est dit
const v = (s: number) => dit(HARMONIQUES, s);
const T = { onde: v(0.96), mais: v(2.4), autres: v(5.7), multiples: v(7), fondamentale: v(9.9), f2: v(13.1), f3: v(14.4), f4: v(15.75), ces: v(18.7), appelle: v(19.6), sonTout: 733 };

// Le filtre : ce qu'on met en couleur, et à partir de quand. 0 = toute la note
const FILTRE = [
  { at: T.onde, solo: 1 },
  { at: T.autres, solo: 0 },
  { at: T.fondamentale, solo: 1 },
  { at: T.f2, solo: 2 },
  { at: T.f3, solo: 3 },
  { at: T.f4, solo: 4 },
  { at: T.ces, solo: 0 },
];
// Ce qu'on entend, dans les blancs de la voix
const SONS = [
  { de: 52, a: 87, solo: 1 },
  { de: 280, a: 327, solo: 0 },
  { de: 404, a: 434, solo: 1 },
  { de: 478, a: 507, solo: 2 },
  { de: 539, a: 567, solo: 3 },
  { de: 618, a: 649, solo: 4 },
  { de: T.sonTout, a: DUREE - 2, solo: 0 },
];
// 1 = l'onde passe, 0 = elle est filtrée. Sert à la fois à la couleur et au son
const passe = (n: number, frame: number): number => {
  const i = FILTRE.reduce((k, f, j) => (frame >= f.at ? j : k), 0);
  const ouvert = (k: number) => (k < 0 || FILTRE[k].solo === 0 || FILTRE[k].solo === n ? 1 : 0);
  return interpolate(frame, [FILTRE[i].at, FILTRE[i].at + 5], [ouvert(i - 1), ouvert(i)], clamp);
};
// Seule, une harmonique est un peu remontée pour rester audible sur un téléphone
const volume = (n: number, frame: number): number => {
  const s = SONS.find((k) => frame >= k.de && frame < k.a);
  if (!s || (s.solo !== 0 && s.solo !== n)) return 0;
  const enveloppe = (0.6 + 0.4 * Math.exp(-(frame - s.de) / 14)) * interpolate(frame, [s.de, s.de + 2, s.a - 10, s.a - 1], [0, 1, 1, 0], clamp);
  return 0.8 * audio.entreVoix * (s.solo === 0 ? 1 / n : 1 / Math.sqrt(n)) * enveloppe;
};

const montre = { left: [-4.4, -3] as [number, number], right: [6, -2.5] as [number, number] };
const TRAJET: Etape[] = [
  { at: 0, x: 640, y: 720, size: 0.74, tilt: 0.05, ...BRAS.repos, face: 'pense' },
  { at: T.onde + 2, x: 178, y: 985, tilt: -0.08, ...montre, face: 'montre' },
  { at: T.mais + 40, x: 178, y: 985, tilt: -0.08, ...montre, face: 'montre' },
  { at: T.autres, x: 800, y: 700, tilt: 0.1, ...BRAS.enAir, face: 'surpris' },
  { at: T.multiples + 20, x: 800, y: 700, tilt: 0.1, ...BRAS.enAir, face: 'surpris' },
  { at: 278, x: 800, y: 700, tilt: 0.06, ...BRAS.casque, face: 'ecoute' },
  { at: 326, x: 800, y: 700, tilt: 0.06, ...BRAS.casque, face: 'ecoute' },
  { at: T.fondamentale + 6, x: 178, y: 985, tilt: -0.08, ...montre, face: 'montre' },
  { at: T.f2 - 10, x: 178, y: 985, tilt: -0.08, ...montre, face: 'montre' },
  { at: T.f2 + 6, x: 272, y: 858, tilt: -0.08, ...montre, face: 'montre' },
  { at: T.f3 - 8, x: 272, y: 858, tilt: -0.08, ...montre, face: 'montre' },
  { at: T.f3 + 6, x: 372, y: 725, tilt: -0.08, ...montre, face: 'montre' },
  { at: T.f4 - 8, x: 372, y: 725, tilt: -0.08, ...montre, face: 'montre' },
  { at: T.f4 + 6, x: 490, y: 640, tilt: -0.08, ...montre, face: 'content' },
  { at: T.ces, x: 490, y: 640, tilt: -0.08, ...montre, face: 'content' },
  { at: T.appelle, x: 810, y: 700, tilt: 0.08, ...BRAS.repos, face: 'content' },
  { at: T.sonTout - 6, x: 810, y: 700, tilt: 0.08, ...BRAS.repos, face: 'content' },
  { at: T.sonTout + 6, x: 810, y: 700, tilt: 0.08, ...BRAS.chant, face: 'chante' },
  { at: DUREE - 14, x: 810, y: 700, tilt: 0.08, ...BRAS.chant, face: 'chante' },
  { at: DUREE, x: 860, y: 800, tilt: 0.04, ...BRAS.repos, face: 'montre' },
];

export const Harmoniques: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ghosty = ghostyA(frame, { trajet: TRAJET, horloge: from, chants: [[T.sonTout, DUREE - 14]], clignements: [62, 160, 250, 400, 478, 550] });
  const etats = ONDES.map((o) => {
    const monte = spring({ frame: frame - o.at, fps, config: { damping: 15, stiffness: 140 } });
    const remplit = spring({ frame: frame - o.at - 5, fps, config: { damping: 14, stiffness: 130 } });
    const t = Math.max(0, frame - FILTRE[0].at) / fps;
    const amplitude = o.amp * progress(frame, FILTRE[0].at, 10, Easing.out(Easing.cubic)) * Math.cos(2 * Math.PI * o.n * 0.5 * t);
    return { ...o, z: -1 + (o.top + 1) * monte, niveau: NIVEAU * remplit, amplitude, gris: 1 - passe(o.n, frame), visible: frame >= o.at };
  });

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: presence(frame, DUREE) }}>
        <SceneIso>
          {etats.map((o) =>
            o.visible ? (
              <group key={o.n}>
                <Bloc min={[1.2, o.y - 2, -1]} max={[18.8, o.y + 2, o.z]} tons={o.tons} gris={o.gris} />
                {o.niveau > 0.05 ? <TrancheEau origin={[X0, o.y, o.z]} length={LONGUEUR} halfDepth={1.35} level={o.niveau} modes={o.n} amplitude={o.amplitude} film={colors.do} gris={o.gris} /> : null}
                {Array.from({ length: o.n - 1 }, (_, k) => {
                  const s = spring({ frame: frame - (o.at + 10 + k * 3), fps, config: { damping: 10, stiffness: 160 } });
                  return <Boule key={k} position={[X0 + (LONGUEUR * (k + 1)) / o.n, o.y + 0.55, o.z + o.niveau + 0.25 + (1 - s) * 5]} radius={0.62 * Math.min(1, s * 1.6)} tons={colors.commun} gris={o.gris} />;
                })}
              </group>
            ) : null,
          )}
        </SceneIso>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          {etats.map((o) => (
            <text key={o.n} transform={isoMatrix('droite', 18.8, o.y, o.z - 2.05)} textAnchor="middle" fontSize={58} fill={colors.nuit} opacity={progress(frame, o.at + 8, 6) * (1 - 0.72 * o.gris)} style={police}>
              {o.n === 1 ? 'F' : `${o.n}F`}
            </text>
          ))}
        </svg>
      </AbsoluteFill>
      <GhostyEnVol frame={frame} etat={ghosty} notes={[T.sonTout]} />
      <Titres
        frame={frame}
        titres={[
          { de: 0, a: T.mais - 1, lignes: ['Un son', 'c’est une onde'], couleur: colors.bleu },
          { de: T.mais - 1, a: v(4.34), lignes: ['Mais ce n’est pas', 'juste une onde'], couleur: colors.bleu },
          { de: v(4.34), a: T.multiples, lignes: ['C’est une onde', 'plus plein d’autres'], couleur: colors.bleu },
          { de: T.multiples, a: v(9), lignes: ['Des multiples', 'de la première'], couleur: colors.do[1] },
          { de: v(9), a: T.f2 - 4, lignes: ['F', 'la fondamentale'], couleur: colors.do[1] },
          { de: T.f2 - 4, a: T.f3 - 4, lignes: ['Puis', '2 fois F'], couleur: colors.do[1] },
          { de: T.f3 - 4, a: T.f4 - 4, lignes: ['Puis', '3 fois F'], couleur: colors.do[1] },
          { de: T.f4 - 4, a: T.ces - 2, lignes: ['Puis', '4 fois F'], couleur: colors.do[1] },
          { de: T.ces - 2, a: DUREE, lignes: ['Ces multiples', 'les harmoniques'], couleur: colors.do[1] },
        ]}
      />
      <Voix src={enregistrement('2-harmoniques-traitee')} phrases={HARMONIQUES} />
      {ONDES.map((o) => (
        <Audio key={o.n} src={o.sound} volume={(f) => volume(o.n, f)} />
      ))}
    </AbsoluteFill>
  );
};
