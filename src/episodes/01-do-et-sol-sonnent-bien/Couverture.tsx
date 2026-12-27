// Couverture de l'épisode : une affiche, pas une capture. Lisible en tout petit, dans la grille du profil.
// Tout tient dans le recadrage 3:4 d'Instagram (de 240 à 1680 px de haut)
import '../../shared/text/police';
import { AbsoluteFill } from 'remotion';
import { GhostyCubes } from '../../marque/GhostyCubes';
import { Eau } from '../../shared/decor/Eau';
import { colors, police } from '../../shared/theme';

const ligne = (taille: number): React.CSSProperties => ({ fontSize: taille, lineHeight: 0.95, whiteSpace: 'nowrap' });

export const Couverture: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: colors.creme }}>
    <Eau />
    <GhostyCubes />
    <div style={{ ...police, position: 'absolute', top: 262, width: '100%', textAlign: 'center', color: colors.nuit, letterSpacing: '-0.03em' }}>
      <div style={ligne(116)}>Pourquoi</div>
      <div style={ligne(214)}>
        <span style={{ color: colors.do[1] }}>do</span> et <span style={{ color: colors.sol[1] }}>sol</span>
      </div>
      <div style={ligne(116)}>sonnent bien ?</div>
    </div>
  </AbsoluteFill>
);
