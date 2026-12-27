// Ghosty chante derrière deux cubes, do et sol. Dans le repère habituel, 1080 × 1920
import { AbsoluteFill } from 'remotion';
import { GhostyCorps, GhostyVisage, type Pose } from '../shared/ghosty/Ghosty';
import { Note } from '../shared/ghosty/NotesMusique';
import { ISO, isoMatrix } from '../shared/iso/projection';
import { Bloc, SceneIso } from '../shared/iso/volumes';
import { colors, police } from '../shared/theme';

const plein = { position: 'absolute', inset: 0 } as const;
const POSE: Pose = { x: 540, y: 1080, size: 1.75, tilt: 0.05, left: [-5.4, 1.6], right: [5.3, 1.7], sway: 0.6, squash: 1 };
const COTE = 7;
// Le point du sol sous un pixel : on place chaque cube par le centre de sa face du dessus
const auSol = (sx: number, sy: number): [number, number] => {
  const d = (sx - ISO.cx) / (ISO.scale * Math.cos(Math.PI / 6));
  const s = ((sy - ISO.cy) / ISO.scale) * 2;
  return [(s + d) / 2, (s - d) / 2];
};
const CUBES = [
  { nom: 'do', tons: colors.do, sol: auSol(318, 1385) },
  { nom: 'sol', tons: colors.sol, sol: auSol(762, 1385) },
];
const NOTES = [
  { x: 112, y: 880, r: -12, c: colors.do[1], double: false },
  { x: 950, y: 850, r: 12, c: colors.sol[1], double: true },
];

export const GhostyCubes: React.FC = () => (
  <AbsoluteFill>
    <SceneIso>
      <GhostyCorps pose={POSE} />
    </SceneIso>
    <svg width={1080} height={1920} style={plein}>
      <GhostyVisage pose={POSE} expression="chante" />
    </svg>
    <SceneIso>
      {CUBES.map(({ nom, tons, sol: [x, y] }) => (
        <Bloc key={nom} min={[x - COTE / 2, y - COTE / 2, -COTE]} max={[x + COTE / 2, y + COTE / 2, 0]} tons={tons} />
      ))}
    </SceneIso>
    <svg width={1080} height={1920} style={plein}>
      {CUBES.map(({ nom, sol: [x, y] }) => (
        <text key={nom} transform={isoMatrix('droite', x + COTE / 2, y, -COTE * 0.64)} textAnchor="middle" fontSize={COTE * 17} fill={colors.socle[0]} style={police}>
          {nom}
        </text>
      ))}
      {NOTES.map((n) => (
        <g key={n.x} transform={`translate(${n.x} ${n.y}) rotate(${n.r}) scale(2.6)`} fill={n.c} stroke={n.c}>
          <Note double={n.double} />
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);
