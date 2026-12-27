import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { colors } from '../../shared/theme';
import { cercleOnde } from '../../shared/decor/Ondes';

const PLEIN: React.CSSProperties = { position: 'absolute', inset: 0 };
const DEVANT = 4; // la dernière vague passe devant la scène

// Hauteur de l'eau : deux sinus qui avancent, chaque vague à son allure
const eau = (x: number, k: number, t: number) =>
  1190 + k * 150 + Math.sin(x / (190 - k * 12) + k * 1.9 + t * (0.45 + k * 0.09)) * (30 + k * 4) + Math.sin(x / 83 + k * 2.7 - t * 0.7) * 9 + Math.sin(t * 0.8 + k) * 7;

const Vague: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const crete = Array.from({ length: 55 }, (_, i) => `${i * 20} ${eau(i * 20, k, t).toFixed(1)}`).join('L');
  return (
    <>
      <path d={`M${crete}L1080 1920L0 1920Z`} fill={colors.eau[[0, 0, 1, 1, 2][k]]} opacity={k === DEVANT ? 0.92 : 0.6 + k * 0.08} />
      <path d={`M${crete}`} fill="none" stroke={colors.socle[0]} strokeWidth={5 + k} opacity={0.75} />
      {/* reflets : ils glissent avec l'eau et sortent d'un bord avant de rentrer par l'autre */}
      {[0, 1, 2, 3].map((i) => {
        const w = 46 + ((i * 37 + k * 23) % 50);
        const x = ((i * 320 + k * 137 + t * (14 + k * 4)) % 1280) - 100;
        return <path key={i} d={`M${x} ${eau(x, k, t) + 48 + (i % 2) * 26}q${w / 2} -11 ${w} 0`} fill="none" stroke={colors.socle[0]} strokeWidth={6} strokeLinecap="round" opacity={0.6} />;
      })}
    </>
  );
};

const NUAGES = [
  { x: 150, y: 620, s: 1, o: 0.95, v: 7 },
  { x: 965, y: 760, s: 0.8, o: 0.85, v: 5 },
  { x: 70, y: 985, s: 0.62, o: 0.8, v: 4 },
];

// Le fond des vidéos : un soleil pâle à l'horizon, ses halos qui pulsent comme une onde (clin d'œil à Matière Sonore),
// des nuages ronds et la mer. `MerDevant` se pose par-dessus la scène
export const Mer: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: colors.creme }}>
      <svg width={1080} height={1920} style={PLEIN}>
        {[760, 610, 470].map((r, i) => {
          const pulse = Math.max(0, Math.sin((t / 3) * 2 * Math.PI + i * 0.9)) ** 3; // une impulsion toutes les 3 s, du centre vers l'extérieur
          return <path key={r} d={cercleOnde(540, 1160, r + pulse * 16, 9 + r * 0.012, i, t)} fill={colors.eau[0]} opacity={0.3 + i * 0.12 + pulse * 0.06} />;
        })}
        <circle cx={540} cy={1160} r={345} fill={colors.socle[0]} opacity={0.6} />
        {NUAGES.map((n) => (
          <g key={n.y} transform={`translate(${((n.x + n.v * t + 160) % 1400) - 160} ${n.y + Math.sin(t * 0.5 + n.x) * 5}) scale(${n.s})`} fill={colors.socle[0]} opacity={n.o}>
            <rect x={-110} y={-34} width={220} height={68} rx={34} />
            <circle cx={-32} cy={-38} r={48} />
            <circle cx={38} cy={-26} r={36} />
          </g>
        ))}
        {[0, 1, 2, 3].map((k) => (
          <Vague key={k} k={k} t={t} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const MerDevant: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  return (
    <svg width={1080} height={1920} style={PLEIN}>
      <Vague k={DEVANT} t={t} />
    </svg>
  );
};
