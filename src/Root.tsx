import { Composition, Folder } from 'remotion';
import { episodes } from './episodes';
import { essais } from './essais';
import type { EpisodeModule } from './shared/episode';

const compositions = (modules: EpisodeModule[]) =>
  modules.map(({ meta, Episode }) => (
    <Composition
      key={meta.id}
      id={meta.id}
      component={Episode}
      durationInFrames={meta.durationInFrames}
      fps={meta.fps}
      width={meta.width}
      height={meta.height}
    />
  ));

// Une <Composition> par module des registres src/episodes/index.ts et src/essais/index.ts
export const Root: React.FC = () => (
  <>
    <Folder name="episodes">{compositions(episodes)}</Folder>
    <Folder name="essais">{compositions(essais)}</Folder>
  </>
);
