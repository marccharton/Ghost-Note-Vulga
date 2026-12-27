// Bannière du README : le nom de la chaîne et Ghosty. Format paysage, coins arrondis transparents
import '../shared/text/police';
import { AbsoluteFill } from 'remotion';
import { Eau } from '../shared/decor/Eau';
import { colors, police } from '../shared/theme';
import { GhostyCubes } from './GhostyCubes';

// Une scène de 1080 × 1920, réduite ou agrandie, posée dans la bannière
const Cadrage: React.FC<{ x: number; y: number; k: number; children: React.ReactNode }> = ({ x, y, k, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: '0 0' }}>{children}</div>
);

export const Banniere: React.FC = () => (
  <AbsoluteFill style={{ borderRadius: 48, overflow: 'hidden', backgroundColor: colors.creme }}>
    <Cadrage x={0} y={-760} k={1.4815}>
      <Eau />
    </Cadrage>
    <Cadrage x={880} y={-478} k={0.645}>
      <GhostyCubes />
    </Cadrage>
    <div style={{ position: 'absolute', left: 84, top: 0, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 38, ...police, letterSpacing: '-0.03em' }}>
      <div style={{ fontSize: 178, lineHeight: 0.92, color: colors.nuit }}>
        Ghosty
        <br />
        <span style={{ color: colors.do[1] }}>explique</span>
      </div>
      <div style={{ fontSize: 42, lineHeight: 1.2, letterSpacing: '-0.015em', color: colors.nuit }}>
        La théorie musicale et l’acoustique,
        <br />
        en images et en sons
      </div>
    </div>
  </AbsoluteFill>
);
