// « Do et sol sonnent bien ensemble, parce que le sol, en fait, il était déjà dans le do. »
import { AbsoluteFill, Audio, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { GhostyEnVol } from '../../../shared/ghosty/GhostyEnVol';
import { BRAS, ghostyA, type Etape } from '../../../shared/ghosty/trajet';
import { isoMatrix } from '../../../shared/iso/projection';
import { Bloc, SceneIso } from '../../../shared/iso/volumes';
import { clamp, progress } from '../../../shared/lib/anim';
import { Titres } from '../../../shared/text/Titres';
import { audio, colors, police } from '../../../shared/theme';
import sonDo from '../audio/do.wav';
import doSol from '../audio/do_sol.wav';
import { SCENES, presence } from '../scenes';

const { from, durationInFrames: DUREE } = SCENES.chute;
const OUVRE = 62;

const TRAJET: Etape[] = [
  { at: 0, x: 945, y: 800, tilt: 0.08, ...BRAS.chant, face: 'chante' },
  { at: 18, x: 920, y: 1000, tilt: 0.05, ...BRAS.montreGauche, face: 'montre' },
  { at: 58, x: 920, y: 1000, tilt: 0.05, ...BRAS.montreGauche, face: 'montre' },
  { at: 76, x: 920, y: 900, tilt: 0.08, ...BRAS.enAir, face: 'surpris' },
  { at: 98, x: 920, y: 900, tilt: 0.08, ...BRAS.enAir, face: 'surpris' },
  { at: 112, x: 915, y: 880, tilt: 0.06, ...BRAS.chant, face: 'chante' },
  { at: DUREE, x: 915, y: 880, tilt: 0.06, ...BRAS.chant, face: 'chante' },
];

export const Chute: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ghosty = ghostyA(frame, { trajet: TRAJET, horloge: from, chants: [[104, DUREE + 20]], clignements: [44] });
  const pousse = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  // le sol sort du do en soulevant son couvercle
  const sort = spring({ frame: frame - OUVRE, fps, config: { damping: 12, stiffness: 70 } });
  const base = -2;
  const haut = base + 8.4 * pousse;
  const dessusSol = haut - 0.1 + 6.4 * sort;
  const souffle = Math.sin(frame / 10) * 0.18 * sort;
  const fin = (f: number) => interpolate(f + from, [from + DUREE - 26, from + DUREE - 2], [1, 0], clamp);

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
      <GhostyEnVol frame={frame} etat={ghosty} notes={[104]} />
      <Titres
        frame={frame}
        titres={[
          { de: 0, a: OUVRE - 2, lignes: ['Do et sol', 'sonnent bien'], couleur: colors.sol[1] },
          { de: OUVRE - 2, a: DUREE + 40, lignes: ['Le sol était', 'déjà dans le do'], couleur: colors.do[1] },
        ]}
      />
      <Audio src={sonDo} volume={(f) => audio.underVoice * 0.8 * progress(f, 4, 3) * (1 - progress(f, OUVRE, 6))} />
      <Sequence from={OUVRE} layout="none">
        <Audio src={doSol} volume={(f) => audio.underVoice * progress(f, 0, 3) * (0.65 + 0.35 * Math.exp(-f / 18)) * fin(f + OUVRE)} />
      </Sequence>
    </AbsoluteFill>
  );
};
