import { AbsoluteFill } from 'remotion';
import { SceneIso } from '../iso/volumes';
import { GhostyCorps, GhostyVisage } from './Ghosty';
import { NotesMusique } from './NotesMusique';
import type { ghostyA } from './trajet';

// Ghosty complet, au-dessus du décor. `notes` : images où une salve de notes part
export const GhostyEnVol: React.FC<{ frame: number; etat: ReturnType<typeof ghostyA>; notes?: number[] }> = ({ frame, etat, notes = [] }) => (
  <AbsoluteFill>
    <SceneIso>
      <GhostyCorps pose={etat.pose} />
    </SceneIso>
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {notes.map((n) => (frame > n ? <NotesMusique key={n} frame={frame} from={n} x={etat.pose.x} y={etat.pose.y} /> : null))}
      <GhostyVisage pose={etat.pose} expression={etat.face} blink={etat.blink} mouth={etat.mouth} />
    </svg>
  </AbsoluteFill>
);
