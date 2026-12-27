// Le logo rond et le nom de la chaîne, discrets, dans le coin en haut à gauche
import { Img } from 'remotion';
import { ZONE } from '../shared/cadre';
import { colors, police } from '../shared/theme';
import avatar from './avatar.png';

export const Enseigne: React.FC = () => (
  <div style={{ position: 'absolute', top: 200, left: ZONE.gauche, display: 'flex', alignItems: 'center', gap: 12 }}>
    <Img src={avatar} style={{ width: 64, height: 64, borderRadius: '50%', border: `3px solid ${colors.socle[0]}`, boxSizing: 'border-box' }} />
    <span style={{ ...police, fontSize: 34, letterSpacing: '-0.03em', color: colors.bleu }}>Ghosty explique</span>
  </div>
);
