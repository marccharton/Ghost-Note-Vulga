declare module '*.wav' {
  const src: string;
  export default src;
}

// Cherche des fichiers au moment du bundle, sans erreur s'il n'y en a pas
declare const require: {
  context: (dossier: string, sousDossiers: boolean, filtre: RegExp) => { (cle: string): unknown; keys: () => string[] };
};
