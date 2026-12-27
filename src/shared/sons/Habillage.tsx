// Les petits sons d'habillage : transitions, objets qui bougent. Avec parcimonie, et toujours dans les blancs de la voix
import { Audio, Sequence } from 'remotion';
import descend from './descend.wav';
import goutte from './goutte.wav';
import monte from './monte.wav';
import pose from './pose.wav';
import scintille from './scintille.wav';
import vague from './vague.wav';

const SONS = {
  vague, // on change de scène
  monte, // ça monte, ou ça arrive
  descend, // ça descend, ou ça repart
  pose, // un volume se pose
  goutte, // un titre change
  scintille, // quelque chose apparaît
};
export type SonHabillage = { at: number; son: keyof typeof SONS; volume?: number };

export const Habillage: React.FC<{ sons: SonHabillage[] }> = ({ sons }) => (
  <>
    {sons.map(({ at, son, volume = 1 }) => (
      <Sequence key={`${at}-${son}`} from={at} layout="none">
        <Audio src={SONS[son]} volume={volume} />
      </Sequence>
    ))}
  </>
);
