// Mélange de deux teintes de la charte, ton par ton
import { colors, type Tons } from '../theme';

const rgb = (c: string): number[] => (c.startsWith('#') ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : (c.match(/\d+/g) ?? []).map(Number));

export const melange = (a: Tons, b: Tons, t: number): Tons =>
  a.map((c, i) => {
    const [p, q] = [rgb(c), rgb(b[i])];
    return `rgb(${p.map((v, k) => Math.round(v + (q[k] - v) * t)).join(', ')})`;
  }) as unknown as Tons;

// Passage d'une note à une autre : par le blanc du socle, pour ne pas traverser un gris sale
export const passage = (a: Tons, b: Tons, t: number): Tons => (t < 0.5 ? melange(a, colors.socle, t * 1.7) : melange(colors.socle, b, 1 - (1 - t) * 1.7));
