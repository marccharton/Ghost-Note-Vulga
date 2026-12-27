import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { colors } from '../theme';

const N = 9;
const POINTS = 160;

// Tracé d'un cercle qui ondule. `a` : amplitude de l'ondulation, `i` : rang du cercle, pour que deux voisins ne soient jamais identiques
export const cercleOnde = (cx: number, cy: number, r: number, a: number, i: number, t: number): string => {
  const d = Array.from({ length: POINTS }, (_, p) => {
    const g = (p / POINTS) * Math.PI * 2;
    const q = r + a * (Math.sin((3 + (i % 3)) * g + i * 1.7 + t * 0.9) * 0.7 + Math.sin((5 + (i % 2) * 2) * g + i * 0.8 - t * 1.3) * 0.3);
    return `${(cx + q * Math.cos(g)).toFixed(1)} ${(cy + q * Math.sin(g)).toFixed(1)}`;
  }).join('L');
  return `M${d}Z`;
};

// Cercles concentriques de Matière Sonore : ils respirent, et une impulsion part régulièrement du centre
export const Ondes: React.FC<{ cx: number; cy: number; every?: number }> = ({ cx, cy, every = 90 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const fronts = [0, 1, 2, 3].map((k) => (((frame % every) + k * every) / fps) * 330);
  return (
    <AbsoluteFill style={{ backgroundColor: colors.creme }}>
      <svg width="100%" height="100%">
        {Array.from({ length: N }, (_, i) => {
          const r = 120 + i * 130;
          const pulse = fronts.reduce((s, f) => s + Math.exp(-(((r - f) / 95) ** 2)), 0);
          const a = 5 + r * 0.012 + pulse * 7;
          return (
            <path key={i} d={cercleOnde(cx, cy, r + pulse * 22, a, i, t)} fill="none" stroke={colors.bleu} strokeWidth={26 * (1 - i / (N + 3)) * (1 + pulse * 0.35)} opacity={(0.27 + pulse * 0.13) * (1 - i / (N + 2))} />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
