// Instagram, TikTok et YouTube posent leurs boutons et leur légende par-dessus la vidéo.
// Le Cadre réduit la scène pour que tout ce qui compte tienne dans la zone que rien ne recouvre.
import { createContext, useContext } from 'react';
import { AbsoluteFill } from 'remotion';

// Zone commune aux trois applis, en pixels : la plus prudente des trois sur chaque côté
export const ZONE = { haut: 200, bas: 1500, gauche: 48, droite: 936 } as const;

export type Placement = { k: number; x: number; y: number };
const PLEIN: Placement = { k: 1, x: 0, y: 0 };
export const PROTEGE: Placement = { k: 0.76, x: 75, y: 150 };

const Contexte = createContext<Placement>(PLEIN);
export const useCadre = () => useContext(Contexte);

export const Cadre: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Contexte.Provider value={PROTEGE}>
    <AbsoluteFill style={{ transformOrigin: '0 0', transform: `translate(${PROTEGE.x}px, ${PROTEGE.y}px) scale(${PROTEGE.k})` }}>{children}</AbsoluteFill>
  </Contexte.Provider>
);

// Retour au plein écran à l'intérieur d'un Cadre : les titres et les volumes se placent eux-mêmes
export const HorsCadre: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { k, x, y } = useCadre();
  if (k === 1) return <>{children}</>;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `scale(${1 / k}) translate(${-x}px, ${-y}px)` }}>{children}</div>;
};

export const SansCadre: React.FC<{ children: React.ReactNode }> = ({ children }) => <Contexte.Provider value={PLEIN}>{children}</Contexte.Provider>;
