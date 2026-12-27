// Le logo rond et le nom de la chaîne, en haut de toutes les vidéos
import { Img } from 'remotion';
import { colors, police } from '../shared/theme';
import avatar from './avatar.png';

export const Enseigne: React.FC = () => (
  <div style={{ position: 'absolute', top: 200, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20 }}>
    <Img src={avatar} style={{ width: 136, height: 136, borderRadius: '50%', border: `6px solid ${colors.socle[0]}`, boxSizing: 'border-box' }} />
    <span style={{ ...police, fontSize: 60, letterSpacing: '-0.03em', color: colors.bleu }}>Ghosty explique</span>
  </div>
);
