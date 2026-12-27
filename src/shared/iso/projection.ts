// Repère isométrique : x vers la droite et le bas, y vers la gauche et le bas, z vers le haut.
export const ISO = { width: 1080, height: 1920, scale: 30, cx: 540, cy: 1055 } as const;
const C30 = Math.cos(Math.PI / 6);

// Pixels par unité de longueur réelle vue de face
export const PX = ISO.scale * Math.SQRT2 * C30;

export const project = (x: number, y: number, z: number): [number, number] => [
  ISO.cx + (x - y) * C30 * ISO.scale,
  ISO.cy + ((x + y) / 2 - z) * ISO.scale,
];

// Base de la caméra : droite, haut, vers l'œil
export const RIGHT = [Math.SQRT1_2, -Math.SQRT1_2, 0] as const;
export const UP = [-1 / Math.sqrt(6), -1 / Math.sqrt(6), 2 / Math.sqrt(6)] as const;
export const EYE = [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)] as const;

// Point 3D situé sous un pixel de l'écran, à une distance donnée vers l'œil
export const unproject = (sx: number, sy: number, depth = 0): [number, number, number] => {
  const a = (sx - ISO.cx) / PX;
  const b = (ISO.cy - sy) / PX;
  return [0, 1, 2].map((i) => RIGHT[i] * a + UP[i] * b + EYE[i] * depth) as [number, number, number];
};

// Texte SVG posé sur une face
export const isoMatrix = (face: 'droite' | 'gauche' | 'dessus', x: number, y: number, z: number): string => {
  const [px, py] = project(x, y, z);
  const m = face === 'droite' ? [C30, -0.5, 0, 1] : face === 'gauche' ? [C30, 0.5, 0, 1] : [C30, 0.5, -C30, 0.5];
  return `matrix(${m.join(' ')} ${px} ${py})`;
};
