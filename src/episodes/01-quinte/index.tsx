// Épisode 01. Le fond, l'enseigne et Ghosty traversent tout l'épisode ; le reste change à chaque scène.
import '../../shared/text/police';
import { AbsoluteFill, Sequence } from 'remotion';
import { Enseigne } from '../../marque/Enseigne';
import { Cadre } from '../../shared/cadre';
import { Eau, type Echo } from '../../shared/decor/Eau';
import type { EpisodeMeta } from '../../shared/episode';
import { Habillage, type SonHabillage } from '../../shared/sons/Habillage';
import { SousTitres } from '../../shared/text/SousTitres';
import { colors } from '../../shared/theme';
import { SCENES, TOTAL } from './scenes';
import { Accroche, ECHOS as echosAccroche } from './scenes/Accroche';
import { Chute, ECHOS as echosChute } from './scenes/Chute';
import { Glissement, ECHOS as echosGlissement } from './scenes/Glissement';
import { Harmoniques, ECHOS as echosHarmoniques } from './scenes/Harmoniques';
import { SolCache, ECHOS as echosSolCache } from './scenes/SolCache';
import { ACCROCHE, CHUTE, GLISSEMENT, HARMONIQUES, SOL_CACHE } from './voix';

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
  { ...SCENES.accroche, Scene: Accroche, echos: echosAccroche, textes: ACCROCHE.sousTitres },
  { ...SCENES.harmoniques, Scene: Harmoniques, echos: echosHarmoniques, textes: HARMONIQUES.sousTitres },
  { ...SCENES.solCache, Scene: SolCache, echos: echosSolCache, textes: SOL_CACHE.sousTitres },
  { ...SCENES.glissement, Scene: Glissement, echos: echosGlissement, textes: GLISSEMENT.sousTitres },
  { ...SCENES.chute, Scene: Chute, echos: echosChute, textes: CHUTE.sousTitres },
];

// Les sons de chaque scène font bouger l'eau du fond
const ECHOS: Echo[] = ORDRE.flatMap(({ from, echos }) => echos.map((e) => ({ ...e, de: e.de + from, a: e.a + from })));
const SOUS_TITRES = ORDRE.flatMap(({ from, textes }) => textes.map((t) => ({ ...t, de: t.de + from, a: t.a + from })));
// Une vague couvre chaque changement de scène
const TRANSITIONS: SonHabillage[] = ORDRE.slice(1).map(({ from }) => ({ at: from - 17, son: 'vague' }));

export const Episode: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: colors.creme }}>
    <Cadre>
      <Eau echos={ECHOS} />
      {ORDRE.map(({ number, from, durationInFrames, Scene }) => (
        <Sequence key={number} from={from} durationInFrames={durationInFrames}>
          <Scene />
        </Sequence>
      ))}
    </Cadre>
    <Enseigne />
    <SousTitres textes={SOUS_TITRES} />
    <Habillage sons={TRANSITIONS} />
  </AbsoluteFill>
);
