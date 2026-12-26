// Épisode 01 : pour l'instant, seule la scène du glissement est animée. Les autres s'ajoutent à SCENES.
import '../../shared/text/police';
import { AbsoluteFill, Sequence } from 'remotion';
import type { EpisodeMeta, SceneBounds } from '../../shared/episode';
import { DUREE, Glissement } from './scenes/Glissement';

const SCENES = {
  glissement: { number: 5, from: 0, durationInFrames: DUREE },
} satisfies Record<string, SceneBounds>;

export const meta: EpisodeMeta = {
  id: 'quinte',
  slug: '01-quinte',
  title: 'Pourquoi la quinte sonne bien ?',
  durationInFrames: DUREE,
  fps: 30,
  width: 1080,
  height: 1920,
};

export const Episode: React.FC = () => (
  <AbsoluteFill>
    <Sequence from={SCENES.glissement.from} durationInFrames={SCENES.glissement.durationInFrames}>
      <Glissement />
    </Sequence>
  </AbsoluteFill>
);
