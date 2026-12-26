// Registre des épisodes : ajouter un épisode = une ligne ici.
import type { EpisodeModule } from '../shared/episode';
import * as essaiAir from './00-essai-air';
import * as quinte from './01-quinte';

export const episodes: EpisodeModule[] = [quinte, essaiAir];
