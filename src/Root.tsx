import { Composition, Folder, Still } from 'remotion';
import { episodes } from './episodes';
import { COUVERTURES } from './episodes/01-quinte/Couverture';
import { essais } from './essais';
import { LOGOS, Logo } from './marque/Logo';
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
    <Folder name="couvertures">
      {Object.entries(COUVERTURES).map(([id, C]) => (
        <Still key={id} id={id} component={C} width={1080} height={1920} />
      ))}
    </Folder>
    <Folder name="essais">{compositions(essais)}</Folder>
    <Folder name="marque">
      {Object.entries(LOGOS).map(([id, props]) => (
        <Still key={id} id={id} component={Logo} defaultProps={props} width={1080} height={1080} />
      ))}
    </Folder>
  </>
);
