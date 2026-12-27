// Couvertures de l'épisode : une affiche, pas une capture. Lisible en tout petit, dans la grille du profil.
// Tout tient dans le recadrage 3:4 d'Instagram (de 240 à 1680 px de haut)
import '../../shared/text/police';
import { AbsoluteFill } from 'remotion';
import { Eau } from '../../shared/decor/Eau';
import { GhostyCorps, GhostyVisage, type Expression, type Pose } from '../../shared/ghosty/Ghosty';
import { Note } from '../../shared/ghosty/NotesMusique';
import { isoMatrix, unproject } from '../../shared/iso/projection';
import { Bloc, Boule, SceneIso } from '../../shared/iso/volumes';
import { colors, police, type Tons } from '../../shared/theme';

type Point3 = [number, number, number];
const plein = { position: 'absolute', inset: 0 } as const;

const TitreCouverture: React.FC = () => {
  const ligne = (taille: number): React.CSSProperties => ({ fontSize: taille, lineHeight: 0.95, whiteSpace: 'nowrap' });
  return (
    <div style={{ ...police, position: 'absolute', top: 262, width: '100%', textAlign: 'center', color: colors.nuit, letterSpacing: '-0.03em' }}>
      <div style={ligne(116)}>Pourquoi</div>
      <div style={ligne(214)}>
        <span style={{ color: colors.do[1] }}>do</span> et <span style={{ color: colors.sol[1] }}>sol</span>
      </div>
      <div style={ligne(116)}>sonnent bien ?</div>
    </div>
  );
};

const Ghosty: React.FC<{ pose: Pose; face: Expression }> = ({ pose, face }) => (
  <AbsoluteFill>
    <SceneIso>
      <GhostyCorps pose={pose} />
    </SceneIso>
    <svg width={1080} height={1920} style={plein}>
      <GhostyVisage pose={pose} expression={face} />
    </svg>
  </AbsoluteFill>
);

// Un cube avec son nom, posé par le centre de sa face du dessus à l'écran
const CUBE = 7;
const auSol = (sx: number, sy: number): [number, number] => {
  const d = (sx - 540) / (30 * Math.cos(Math.PI / 6));
  const s = ((sy - 1055) / 30) * 2;
  return [(s + d) / 2, (s - d) / 2];
};
const Cubes: React.FC<{ cubes: { sx: number; sy: number; nom: string; tons: Tons; cote?: number }[] }> = ({ cubes }) => (
  <AbsoluteFill>
    <SceneIso>
      {cubes.map(({ sx, sy, nom, tons, cote = CUBE }) => {
        const [x, y] = auSol(sx, sy);
        return <Bloc key={nom} min={[x - cote / 2, y - cote / 2, -cote]} max={[x + cote / 2, y + cote / 2, 0]} tons={tons} />;
      })}
    </SceneIso>
    <svg width={1080} height={1920} style={plein}>
      {cubes.map(({ sx, sy, nom, cote = CUBE }) => {
        const [x, y] = auSol(sx, sy);
        return (
          <text key={nom} transform={isoMatrix('droite', x + cote / 2, y, -cote * 0.64)} textAnchor="middle" fontSize={cote * 17} fill={colors.socle[0]} style={police}>
            {nom}
          </text>
        );
      })}
    </svg>
  </AbsoluteFill>
);

const Notes: React.FC<{ notes: { x: number; y: number; s: number; r: number; c: string; double?: boolean }[] }> = ({ notes }) => (
  <svg width={1080} height={1920} style={plein}>
    {notes.map((n) => (
      <g key={n.x} transform={`translate(${n.x} ${n.y}) rotate(${n.r}) scale(${n.s})`} fill={n.c} stroke={n.c}>
        <Note double={n.double} />
      </g>
    ))}
  </svg>
);

const Fond: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: colors.creme }}>
    <Eau />
    {children}
    <TitreCouverture />
  </AbsoluteFill>
);

// a : Ghosty entre deux cubes
const Cote: React.FC = () => (
  <Fond>
    <Ghosty pose={{ x: 540, y: 1080, size: 1.75, tilt: 0.05, left: [-5.4, 1.6], right: [5.3, 1.7], sway: 0.6, squash: 1 }} face="chante" />
    <Cubes cubes={[{ sx: 318, sy: 1385, nom: 'do', tons: colors.do }, { sx: 762, sy: 1385, nom: 'sol', tons: colors.sol }]} />
    <Notes notes={[{ x: 112, y: 880, s: 2.6, r: -12, c: colors.do[1] }, { x: 950, y: 850, s: 2.6, r: 12, c: colors.sol[1], double: true }]} />
  </Fond>
);

// b, retenue : Ghosty porte une note dans chaque main
const Mains: React.FC = () => {
  const pose: Pose = { x: 540, y: 1235, size: 1.95, tilt: 0, left: [-5.5, 2.2], right: [5.5, 2.2], sway: 0.6, squash: 1 };
  const R = 3.9;
  const billes = [
    { sx: 188, sy: 985, nom: 'do', tons: colors.do },
    { sx: 892, sy: 985, nom: 'sol', tons: colors.sol },
  ];
  return (
    <Fond>
      <Ghosty pose={pose} face="content" />
      <SceneIso>
        {billes.map((b) => (
          <Boule key={b.nom} position={unproject(b.sx, b.sy, 20) as Point3} radius={R} tons={b.tons} />
        ))}
      </SceneIso>
      <svg width={1080} height={1920} style={plein}>
        {billes.map((b) => (
          <text key={b.nom} x={b.sx} y={b.sy + 38} textAnchor="middle" fontSize={128} fill={colors.socle[0]} style={police}>
            {b.nom}
          </text>
        ))}
      </svg>
    </Fond>
  );
};

export const COUVERTURES: Record<string, React.FC> = { 'couverture-quinte-a': Cote, 'couverture-quinte-b': Mains };
