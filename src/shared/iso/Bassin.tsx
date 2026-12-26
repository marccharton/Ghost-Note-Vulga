import { useMemo } from 'react';
import { DoubleSide } from 'three';
import { colors, type Tons } from '../theme';
import { brut } from './volumes';

// Bassin où deux notes font chacune leurs ronds dans l'eau. Une formule : la somme de deux ondes circulaires.
// Les crêtes prennent la couleur de la note ; `commun` colore en jaune les endroits où elles se croisent.
export const Bassin: React.FC<{
  centre: [number, number]; demi: number; fond: number; niveau: number;
  a: [number, number]; b: [number, number];
  rapport: number; // fréquence de b / fréquence de a
  t: number; amplitude: number; tonsA: Tons; tonsB: Tons; commun: number;
}> = ({ centre, demi, fond, niveau, a, b, rapport, t, amplitude, tonsA, tonsB, commun }) => {
  const uniforms = useMemo(
    () => ({
      c: { value: [0, 0] }, d: { value: 1 }, z0: { value: 0 }, z1: { value: 1 }, pa: { value: [0, 0] }, pb: { value: [0, 0] },
      r: { value: 1 }, t: { value: 0 }, amp: { value: 0 }, commun: { value: 0 },
      eau: { value: colors.eau.map(brut) }, ca: { value: brut(tonsA[0]) }, cb: { value: brut(tonsB[0]) }, ca2: { value: brut(tonsA[1]) }, cb2: { value: brut(tonsB[1]) }, j: { value: brut(colors.commun[1]) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const ONDE = /* glsl */ `
    uniform vec2 pa,pb; uniform float r,t,amp;
    const float K=1.45; const float W=5.2;
    float pA(vec2 p){ return K*length(p-pa)-W*t; }
    float pB(vec2 p){ return r*(K*length(p-pb)-W*t); }
    float h(vec2 p){ return amp*(cos(pA(p))*exp(-.05*length(p-pa))+cos(pB(p))*exp(-.05*length(p-pb))); }`;
  return (
    <mesh frustumCulled={false}>
      <boxGeometry args={[1, 1, 1, 120, 120, 1]} />
      <shaderMaterial
        side={DoubleSide}
        uniforms={uniforms}
        uniforms-c-value={centre}
        uniforms-d-value={demi}
        uniforms-z0-value={fond}
        uniforms-z1-value={niveau}
        uniforms-pa-value={a}
        uniforms-pb-value={b}
        uniforms-r-value={rapport}
        uniforms-t-value={t}
        uniforms-amp-value={amplitude}
        uniforms-commun-value={commun}
        uniforms-cb-value={brut(tonsB[0])}
        uniforms-cb2-value={brut(tonsB[1])}
        vertexShader={/* glsl */ `${ONDE} uniform vec2 c; uniform float d,z0,z1; varying vec3 vP; varying vec3 vN; varying float vT;
          void main(){ vec2 p=c+position.xy*2.*d; float haut=step(0.,position.z); vT=z1+h(p); vP=vec3(p,mix(z0,vT,haut)); vN=normal;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(vP,1.); }`}
        fragmentShader={/* glsl */ `${ONDE} uniform float z0,z1,commun; uniform vec3 eau[7]; uniform vec3 ca,cb,ca2,cb2,j; varying vec3 vP; varying vec3 vN; varying float vT;
          void main(){
            vec3 col;
            if(vN.z>.5){
              vec2 p=vP.xy; vec2 e=vec2(.02,0.);
              vec3 n=normalize(vec3(-(h(p+e.xy)-h(p-e.xy))/.04,-(h(p+e.yx)-h(p-e.yx))/.04,1.));
              float l=dot(n,vec3(.45,-.55,.62)); bool clair=l>.42;
              col=l>.72?eau[0]:clair?eau[1]:eau[2];
              float a=cos(pA(p)),b=cos(pB(p)); bool A=a>.80&&length(p-pa)>1.6, B=b>.80&&length(p-pb)>1.6;
              if(amp>.02){ if(A) col=clair?ca:ca2; if(B) col=clair?cb:cb2; if(A&&B&&commun>.5) col=j; }
            } else {
              float u=(vP.z-z0)/(vT-z0);
              col=vT-vP.z<.3?eau[0]:u>.75?eau[3]:u>.5?eau[4]:u>.25?eau[5]:eau[6];
              if(vN.x>.5) col*=.9;
            }
            gl_FragColor=vec4(col,1.);
          }`}
      />
    </mesh>
  );
};
