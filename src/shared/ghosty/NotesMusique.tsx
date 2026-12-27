import { interpolate } from 'remotion';
import { clamp } from '../lib/anim';
import { colors } from '../theme';

// Une croche, ou deux croches reliées. Dessinée autour de 0, à placer avec un transform
export const Note: React.FC<{ double?: boolean }> = ({ double = false }) => (
  <>
    <ellipse cx={-9} cy={20} rx={11} ry={8} transform="rotate(-20 -9 20)" stroke="none" />
    <path d={double ? 'M0 18V-24L30 -31V11' : 'M0 18V-26Q4 -14 16 -10'} fill="none" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    {double ? <ellipse cx={21} cy={13} rx={11} ry={8} transform="rotate(-20 21 13)" stroke="none" /> : null}
  </>
);

// Petites notes qui naissent autour de Ghosty quand il chante, à partir de la frame `from`
export const NotesMusique: React.FC<{ frame: number; from: number; x: number; y: number }> = ({ frame, from, x, y }) => (
  <>
    {Array.from({ length: 9 }, (_, i) => {
      const f = frame - from - 2 - i * 8;
      if (f < 0 || f > 45) return null;
      const side = i % 2 === 0 ? -1 : 1;
      const double = i % 3 === 1;
      const c = [colors.do[1], colors.sol[1], colors.commun[1], colors.bleu][i % 4];
      const s = interpolate(f, [0, 8, 34, 45], [0, 1, 1, 0], clamp) * (1.15 + (i % 3) * 0.2);
      return (
        <g key={i} transform={`translate(${x + side * (150 + (i % 3) * 32 + f * 0.7 + Math.sin(f / 6 + i) * 10)} ${y + 40 - f * 3.4}) rotate(${side * 10 + Math.sin(f / 7) * 12}) scale(${s})`} fill={c} stroke={c}>
          <Note double={double} />
        </g>
      );
    })}
  </>
);
