// « Un son, c'est une onde. Mais c'est pas juste une onde. »
// Les quatre ondes sont là du début à la fin : on filtre, on n'en ajoute jamais.
import { AbsoluteFill, Audio, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { GhostyEnVol } from '../../../shared/ghosty/GhostyEnVol';
import { BRAS, ghostyA, type Etape } from '../../../shared/ghosty/trajet';
import { isoMatrix } from '../../../shared/iso/projection';
import { Bloc, Boule, SceneIso, TrancheEau } from '../../../shared/iso/volumes';
import { clamp, progress } from '../../../shared/lib/anim';
import { Titres } from '../../../shared/text/Titres';
import { audio, colors, police } from '../../../shared/theme';
import h1 from '../audio/h1.wav';
import h2 from '../audio/h2.wav';
import h3 from '../audio/h3.wav';
import h4 from '../audio/h4.wav';
import { SCENES, presence } from '../scenes';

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

// Le filtre : ce qu'on laisse passer, et à partir de quand. 0 = toute la note
const FILTRE = [
  { at: 22, solo: 1 },
  { at: 88, solo: 0 },
  { at: 222, solo: 1 },
  { at: 268, solo: 2 },
  { at: 304, solo: 3 },
  { at: 340, solo: 4 },
  { at: 378, solo: 0 },
];
// 1 = l'onde passe, 0 = elle est filtrée. Sert à la fois à la couleur et au son
const passe = (n: number, frame: number): number => {
  const i = FILTRE.reduce((k, f, j) => (frame >= f.at ? j : k), 0);
  const ouvert = (k: number) => (k < 0 || FILTRE[k].solo === 0 || FILTRE[k].solo === n ? 1 : 0);
  return interpolate(frame, [FILTRE[i].at, FILTRE[i].at + 5], [ouvert(i - 1), ouvert(i)], clamp);
};
const enveloppe = (frame: number): number => {
  if (frame < FILTRE[0].at) return 0;
  const f = FILTRE.reduce((k, e) => (frame >= e.at ? e.at : k), 0);
  return (0.5 + 0.5 * Math.exp(-(frame - f) / 14)) * interpolate(frame, [FILTRE[0].at, FILTRE[0].at + 2, DUREE - 24, DUREE - 3], [0, 1, 1, 0], clamp);
};

const montre = { left: [-4.4, -3] as [number, number], right: [6, -2.5] as [number, number] };
const TRAJET: Etape[] = [
  { at: 0, x: 640, y: 720, size: 0.74, tilt: 0.05, ...BRAS.repos, face: 'pense' },
  { at: 24, x: 178, y: 985, tilt: -0.08, ...montre, face: 'montre' },
  { at: 82, x: 178, y: 985, tilt: -0.08, ...montre, face: 'montre' },
  { at: 104, x: 800, y: 700, tilt: 0.1, ...BRAS.enAir, face: 'surpris' },
  { at: 136, x: 800, y: 700, tilt: 0.1, ...BRAS.enAir, face: 'surpris' },
  { at: 150, x: 800, y: 700, tilt: 0.06, ...BRAS.casque, face: 'ecoute' },
  { at: 214, x: 800, y: 700, tilt: 0.06, ...BRAS.casque, face: 'ecoute' },
  { at: 234, x: 178, y: 985, tilt: -0.08, ...montre, face: 'montre' },
  { at: 262, x: 178, y: 985, tilt: -0.08, ...montre, face: 'montre' },
  { at: 276, x: 272, y: 858, tilt: -0.08, ...montre, face: 'montre' },
  { at: 298, x: 272, y: 858, tilt: -0.08, ...montre, face: 'montre' },
  { at: 312, x: 372, y: 725, tilt: -0.08, ...montre, face: 'montre' },
  { at: 334, x: 372, y: 725, tilt: -0.08, ...montre, face: 'montre' },
  { at: 348, x: 490, y: 640, tilt: -0.08, ...montre, face: 'content' },
  { at: 372, x: 490, y: 640, tilt: -0.08, ...montre, face: 'content' },
  { at: 392, x: 810, y: 700, tilt: 0.08, ...BRAS.chant, face: 'chante' },
  { at: DUREE - 14, x: 810, y: 700, tilt: 0.08, ...BRAS.chant, face: 'chante' },
  { at: DUREE, x: 860, y: 800, tilt: 0.04, ...BRAS.repos, face: 'montre' },
];

export const Harmoniques: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ghosty = ghostyA(frame, { trajet: TRAJET, horloge: from, chants: [[384, DUREE - 14]], clignements: [58, 190, 288, 325] });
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
      <GhostyEnVol frame={frame} etat={ghosty} notes={[384]} />
      <Titres
        frame={frame}
        titres={[
          { de: 0, a: 84, lignes: ['Un son', 'c’est une onde'], couleur: colors.bleu },
          { de: 86, a: 218, lignes: ['Mais c’est pas', 'juste une onde'], couleur: colors.bleu },
          { de: 220, a: 374, lignes: ['Des multiples', 'de la première'], couleur: colors.do[1] },
          { de: 376, a: DUREE, lignes: ['Ça, c’est', 'les harmoniques'], couleur: colors.do[1] },
        ]}
      />
      {ONDES.map((o) => (
        <Audio key={o.n} src={o.sound} volume={(f) => (audio.underVoice / o.n) * passe(o.n, f) * enveloppe(f)} />
      ))}
    </AbsoluteFill>
  );
};
