// Épisode 01. Le fond, « Ghost-Note » et Ghosty traversent tout l'épisode ; le reste change à chaque scène.
import '../../shared/text/police';
import { AbsoluteFill, Sequence } from 'remotion';
import { Eau, type Echo } from '../../shared/decor/Eau';
import type { EpisodeMeta } from '../../shared/episode';
import { colors, police } from '../../shared/theme';
import { SCENES, TOTAL } from './scenes';
import { Accroche, ECHOS as echosAccroche } from './scenes/Accroche';
import { Chute } from './scenes/Chute';
import { Glissement } from './scenes/Glissement';
import { Harmoniques } from './scenes/Harmoniques';
import { SolCache } from './scenes/SolCache';

export const meta: EpisodeMeta = {
  id: 'quinte',
  slug: '01-quinte',
  title: 'Pourquoi la quinte sonne bien ?',
  durationInFrames: TOTAL,
  fps: 30,
  width: 1080,
  height: 1920,
};

const ORDRE = [
  { ...SCENES.accroche, Scene: Accroche },
  { ...SCENES.harmoniques, Scene: Harmoniques },
  { ...SCENES.solCache, Scene: SolCache },
  { ...SCENES.glissement, Scene: Glissement },
  { ...SCENES.chute, Scene: Chute },
];

// Les sons de chaque scène font bouger l'eau du fond
const ECHOS: Echo[] = [{ from: SCENES.accroche.from, echos: echosAccroche }].flatMap(({ from, echos }) => echos.map((e) => ({ ...e, de: e.de + from, a: e.a + from })));

export const Episode: React.FC = () => (
  <AbsoluteFill>
    <Eau echos={ECHOS} />
    <div style={{ ...police, position: 'absolute', top: 128, width: '100%', textAlign: 'center', fontSize: 62, letterSpacing: '-0.03em', color: colors.bleu }}>Ghost-Note</div>
    {ORDRE.map(({ number, from, durationInFrames, Scene }) => (
      <Sequence key={number} from={from} durationInFrames={durationInFrames}>
        <Scene />
      </Sequence>
    ))}
  </AbsoluteFill>
);
