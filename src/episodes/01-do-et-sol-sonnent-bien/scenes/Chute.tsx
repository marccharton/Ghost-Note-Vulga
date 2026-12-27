// « Et donc voilà pourquoi do et sol sonnent bien ensemble, tout simplement parce que le sol, en fait, est déjà dans do, et il apparaît rapidement. »
import { AbsoluteFill, Audio, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Echo } from '../../../shared/decor/Eau';
import { GhostyEnVol } from '../../../shared/ghosty/GhostyEnVol';
import { BRAS, ghostyA, type Etape } from '../../../shared/ghosty/trajet';
import { isoMatrix } from '../../../shared/iso/projection';
import { Bloc, SceneIso } from '../../../shared/iso/volumes';
import { clamp, progress } from '../../../shared/lib/anim';
import { Titres } from '../../../shared/text/Titres';
import { audio, colors, police } from '../../../shared/theme';
import { Voix, dit } from '../../../shared/voix/Voix';
import sonDo from '../audio/do.wav';
import doSol from '../audio/do_sol.wav';
import h3 from '../audio/h3.wav';
import { SCENES, presence } from '../scenes';
import { CHUTE, enregistrement } from '../voix';

const { from, durationInFrames: DUREE } = SCENES.chute;
const v = (s: number) => dit(CHUTE.phrases, s);
const N = CHUTE.note;
const OUVRE = v(6.68); // « est déjà dans do » : le sol sort
export const ECHOS: Echo[] = [N('ensemble'), { ...N('dedans'), force: 0.8 }, { ...N('dedans'), serre: 3, force: 0.6 }, N('fin')];
const SONS = [
  { ...N('ensemble'), src: doSol, force: 1, traine: 12 },
  { ...N('dedans'), src: sonDo, force: 0.9, traine: 12 },
  { ...N('dedans'), de: N('dedans').de + 8, d: N('dedans').d - 8, src: h3, force: 0.4, traine: 12 },
  { ...N('fin'), src: doSol, force: 1, traine: 45 },
];

const TRAJET: Etape[] = [
  { at: 0, x: 945, y: 800, tilt: 0.08, ...BRAS.chant, face: 'chante' },
  { at: 18, x: 920, y: 1000, tilt: 0.05, ...BRAS.montreGauche, face: 'montre' },
  { at: N('ensemble').de - 8, x: 920, y: 1000, tilt: 0.05, ...BRAS.montreGauche, face: 'montre' },
  { at: N('ensemble').de + 4, x: 920, y: 960, tilt: 0.06, ...BRAS.chant, face: 'chante' },
  { at: N('ensemble').a - 2, x: 920, y: 960, tilt: 0.06, ...BRAS.chant, face: 'chante' },
  { at: N('ensemble').a + 14, x: 920, y: 1000, tilt: 0.05, ...BRAS.montreGauche, face: 'montre' },
  { at: OUVRE - 2, x: 920, y: 1000, tilt: 0.05, ...BRAS.montreGauche, face: 'montre' },
  { at: OUVRE + 14, x: 920, y: 900, tilt: 0.08, ...BRAS.enAir, face: 'surpris' },
  { at: N('dedans').de - 2, x: 920, y: 900, tilt: 0.08, ...BRAS.enAir, face: 'surpris' },
  { at: N('dedans').de + 10, x: 920, y: 890, tilt: 0.04, ...BRAS.casque, face: 'ecoute' },
  { at: N('dedans').a, x: 920, y: 890, tilt: 0.04, ...BRAS.casque, face: 'ecoute' },
  { at: N('dedans').a + 14, x: 915, y: 880, tilt: 0.05, ...BRAS.enAir, face: 'content' },
  { at: N('fin').de - 6, x: 915, y: 880, tilt: 0.05, ...BRAS.enAir, face: 'content' },
  { at: N('fin').de + 6, x: 915, y: 880, tilt: 0.06, ...BRAS.chant, face: 'chante' },
  { at: DUREE, x: 915, y: 880, tilt: 0.06, ...BRAS.chant, face: 'chante' },
];

export const Chute: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ghosty = ghostyA(frame, { trajet: TRAJET, horloge: from, chants: [[N('ensemble').de, N('ensemble').a], [N('fin').de, DUREE + 20]], clignements: [50, 200, 300] });
  const pousse = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  // le sol sort du do en soulevant son couvercle
  const sort = spring({ frame: frame - OUVRE, fps, config: { damping: 12, stiffness: 70 } });
  const base = -2;
  const haut = base + 8.4 * pousse;
  const dessusSol = haut - 0.1 + 6.4 * sort;
  const souffle = Math.sin(frame / 10) * 0.18 * sort;
  const son = (d: number, force: number, traine: number) => (f: number) => audio.entreVoix * force * interpolate(f, [0, 2, d - traine, d - 1], [0, 1, 1, 0], clamp) * (0.6 + 0.4 * Math.exp(-f / 16));

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: presence(frame, DUREE + 40) }}>
        <SceneIso>
          <Bloc min={[1.6, 1.6, base - 1]} max={[15.4, 15.4, base]} tons={colors.socle} />
          <Bloc min={[4, 4, base]} max={[13, 13, haut]} tons={colors.do} />
          {sort > 0.01 ? <Bloc min={[5.4, 5.4, haut - 0.4]} max={[11.6, 11.6, dessusSol + souffle]} tons={colors.sol} /> : null}
          <Bloc min={[4, 4, dessusSol + 0.1 + souffle * 1.6 + 0.5 * sort]} max={[13, 13, dessusSol + 1.4 + souffle * 1.6 + 0.5 * sort]} tons={colors.do} />
        </SceneIso>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <text transform={isoMatrix('droite', 13, 8.5, base + 2.9)} textAnchor="middle" fontSize={128} fill={colors.socle[0]} opacity={progress(frame, 8, 8)} style={police}>
            do
          </text>
          <text transform={isoMatrix('droite', 11.6, 8.5, dessusSol + souffle - 4.2)} textAnchor="middle" fontSize={100} fill={colors.socle[0]} opacity={progress(frame, OUVRE + 12, 8)} style={police}>
            sol
          </text>
        </svg>
      </AbsoluteFill>
      <GhostyEnVol frame={frame} etat={ghosty} notes={[N('ensemble').de, N('fin').de]} />
      <Titres
        frame={frame}
        titres={[
          { de: 0, a: v(4.86) - 2, lignes: ['Do et sol', 'sonnent bien'], couleur: colors.sol[1] },
          { de: v(4.86) - 2, a: v(8.1) - 2, lignes: ['Le sol est', 'déjà dans do'], couleur: colors.do[1] },
          { de: v(8.1) - 2, a: DUREE + 40, lignes: ['Il apparaît', 'rapidement'], couleur: colors.sol[1] },
        ]}
      />
      <Voix src={enregistrement('5-chute-traitee')} phrases={CHUTE.phrases} />
      {SONS.map((s) => (
        <Sequence key={s.de} from={s.de} durationInFrames={s.d} layout="none">
          <Audio src={s.src} volume={son(s.d, s.force, s.traine)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
