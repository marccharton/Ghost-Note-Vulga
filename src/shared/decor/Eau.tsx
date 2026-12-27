import { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { DoubleSide, Matrix4, Vector3 } from 'three';
import { EYE, ISO, PX, RIGHT, UP, unproject } from '../iso/projection';
import { HorsCadre, SansCadre, useCadre } from '../cadre';
import { SceneIso, brut } from '../iso/volumes';
import { melange } from '../lib/couleur';
import { colors, type Tons } from '../theme';

// Un son qui touche l'eau, en images de l'épisode. `serre` : 2 = vagues deux fois plus serrées. `frotte` : les vagues se battent au lieu de rester régulières
export type Echo = { de: number; a: number; force?: number; frotte?: boolean; serre?: number };

const MAX = 8;
const TRAJET_MAX = 4; // secondes : au-delà, l'onde est sortie de l'écran
const axe = (v: readonly [number, number, number]) => new Vector3(...v);

// Du plus clair au plus foncé. La mer reste pâle : c'est un fond
const demi = (a: string, b: string) => melange([a, a, a] as Tons, [b, b, b] as Tons, 0.5)[0];
const TONS = [colors.creme, demi(colors.creme, colors.eau[0]), colors.eau[0], demi(colors.eau[0], colors.eau[1]), colors.eau[1], colors.eau[2]];

// Le fond des vidéos : la surface de l'eau, vue dans le même repère isométrique que les objets.
// Au repos elle respire. Quand un son joue, il part du pied de l'objet et se propage jusqu'aux bords
export const Eau: React.FC<{ echos?: Echo[] }> = ({ echos = [] }) => {
  const { fps } = useVideoConfig();
  const { k, x, y } = useCadre();
  const t = useCurrentFrame() / fps;
  const actifs = echos.filter((e) => t >= e.de / fps && t < e.a / fps + TRAJET_MAX).slice(-MAX);
  const notes = Array.from({ length: MAX }, (_, i) => actifs[i]).flatMap((e) => (e ? [e.de / fps, e.a / fps, e.force ?? 1, e.frotte ? 1 : 0, e.serre ?? 1] : [0, 0, 0, 0, 1]));
  const uniforms = useMemo(() => ({ t: { value: 0 }, cadre: { value: [1, 0, 0] }, notes: { value: new Array(MAX * 5).fill(0) }, tons: { value: TONS.map(brut) }, blanc: { value: brut(colors.socle[0]) } }), []);
  const matrix = new Matrix4().makeBasis(axe(RIGHT).multiplyScalar(ISO.width / PX), axe(UP).multiplyScalar(ISO.height / PX), axe(EYE)).setPosition(...unproject(ISO.width / 2, ISO.height / 2, -60));
  return (
    <AbsoluteFill style={{ backgroundColor: colors.creme }}>
      <HorsCadre>
        <SansCadre>
          <SceneIso>
            <mesh matrix={matrix} matrixAutoUpdate={false} frustumCulled={false}>
              <planeGeometry args={[1, 1]} />
              <shaderMaterial
                side={DoubleSide}
                depthTest={false}
                depthWrite={false}
                uniforms={uniforms}
                uniforms-t-value={t}
                uniforms-cadre-value={[k, x, y]}
                uniforms-notes-value={notes}
                vertexShader={/* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
                fragmentShader={
                  /* glsl */ `
              uniform float t; uniform vec3 cadre; uniform float notes[${MAX * 5}]; uniform vec3 tons[6]; uniform vec3 blanc; varying vec2 vUv;
              const vec2 PIED = vec2(9.); const float Z0 = -2.6; // le pied des objets, sur le sol
              const float VITESSE = 24., LONGUEUR = 5.2, BORD = 11.; // BORD : l'onde part du bord de l'objet, en meme temps que le son
              // point du sol sous un pixel : l'inverse exact de project()
              vec2 sol(vec2 uv){
                vec2 px = (vec2(uv.x, 1. - uv.y) * vec2(${ISO.width.toFixed(1)}, ${ISO.height.toFixed(1)}) - cadre.yz) / cadre.x;
                float a = (px.x - ${ISO.cx.toFixed(1)}) / (.8660254 * ${ISO.scale.toFixed(1)});
                float b = (px.y - ${ISO.cy.toFixed(1)}) / ${ISO.scale.toFixed(1)} + Z0;
                return vec2(b + a * .5, b - a * .5) - PIED;
              }
              float onde(vec2 p){
                float r = length(p), g = atan(p.y, p.x), s = 0.;
                for(int i = 0; i < ${MAX}; i++){
                  float de = notes[i*5], a = notes[i*5+1], force = notes[i*5+2], frotte = notes[i*5+3], serre = notes[i*5+4];
                  if(force == 0.) continue;
                  float loin = max(0., r - BORD), u = t - loin / VITESSE; // l'onde met du temps a arriver
                  float env = smoothstep(de, de + .1, u) * (1. - smoothstep(a - .1, a + .3, u)) * exp(-loin / 30.) * .85 * force;
                  float ph = 6.28318 * (r * serre / LONGUEUR - t * VITESSE / LONGUEUR * (1. + .12 * (serre - 1.))); // plus serre, a peine plus vite : l'oeil suit
                  float calme = sin(ph);
                  float agite = .62 * sin(ph * 1.25 + 1.3 * sin(g * 5. + t * 3.)) + .5 * sin(ph * 1.72 - 1.1 * sin(g * 7. - t * 4.));
                  s += env * mix(calme, agite, frotte);
                }
                return s;
              }
              float marche(float bord, float v){ float w = fwidth(v) * .75 + 1e-4; return smoothstep(bord - w, bord + w, v); }
              void main(){
                vec2 p = sol(vUv);
                float h = onde(p);
                p += vec2(h * .55); // la crete monte vers le haut de l'ecran
                h = onde(p);
                float g = atan(p.y, p.x);
                float r = length(p) * cadre.x + .42 * sin(3. * g + t * .9) + .28 * sin(5. * g - t * 1.2) + .3 * sin(t * 1.1);
                // les anneaux au repos, de l'exterieur vers l'interieur
                float v = marche(-40.8, -r) + 2. * marche(-34.6, -r) - marche(-28.9, -r) + marche(-23.7, -r) - marche(-19.1, -r) + marche(-15., -r);
                float eau = marche(-40.8, -r);
                // le son creuse et eclaircit l'eau, par aplats
                float creux = marche(.2, -h) + marche(.52, -h), crete = marche(.3, h);
                float niveau = clamp(v + (creux * 1. - crete) * eau, 0., 5.);
                int n = int(floor(niveau)); vec3 c = tons[n];
                if(n < 5) c = mix(c, tons[n + 1], niveau - float(n));
                // filets blancs : deux au repos, plus la crete des vagues
                float filet = max(1. - smoothstep(.05, .05 + fwidth(r) * 1.5, abs(r - 19.4)), .8 * (1. - smoothstep(.04, .04 + fwidth(r) * 1.5, abs(r - 29.3))));
                float ecume = marche(.62, h) * eau;
                gl_FragColor = vec4(mix(c, blanc, max(filet * .85, ecume * .9)), 1.);
              }`
                }
              />
            </mesh>
          </SceneIso>
        </SansCadre>
      </HorsCadre>
    </AbsoluteFill>
  );
};
