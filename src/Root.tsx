import { Composition, Folder, Still } from 'remotion';
import { episodes } from './episodes';
import { Couverture } from './episodes/01-do-et-sol-sonnent-bien/Couverture';
import { essais } from './essais';
import { Banniere } from './marque/Banniere';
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
      <Still id="couverture-do-et-sol" component={Couverture} width={1080} height={1920} />
    </Folder>
    <Folder name="essais">{compositions(essais)}</Folder>
    <Folder name="marque">
      <Still id="banniere" component={Banniere} width={1600} height={640} />
      {Object.entries(LOGOS).map(([id, props]) => (
        <Still key={id} id={id} component={Logo} defaultProps={props} width={1080} height={1080} />
      ))}
    </Folder>
  </>
);
