// Tokens de l'univers « Air » (essai) : fond crème et bleu de Matière Sonore, une couleur fixe par note.
// Chaque teinte de volume a 3 tons : dessus, face droite, face gauche.
export const air = {
  creme: '#F7F4EF',
  nuit: '#0D1A2E',
  bleu: '#0096C7',
  encre: '#16224A', // traits du visage de Ghosty
  joue: '#FF7FA0',
  do: ['#FF7FA0', '#F21D5E', '#B01257'],
  sol: ['#B490FF', '#7B2FFF', '#4F16BE'],
  commun: ['#FFE680', '#FFC933', '#F0A21C'],
  clair: ['#D5F1F8', '#A5DDEC', '#6FC3DB'],
  socle: ['#FFFFFF', '#E6EDF2', '#C5D5E0'],
  fantome: ['#FFFFFF', '#E9ECFB', '#BFC6EC'],
  // eau : 3 tons de surface puis 4 couches de profondeur
  eau: ['#D9F6FC', '#A9E6F4', '#74D0E8', '#4FC0DF', '#1FA9D2', '#0096C7', '#0079A8'],
} as const;

export type Tons = readonly [string, string, string];

export const police: React.CSSProperties = {
  fontFamily: 'Recursive Ghosty',
  fontWeight: 1000,
  fontVariationSettings: '"CASL" 1, "slnt" 0, "MONO" 0, "CRSV" 0',
};
