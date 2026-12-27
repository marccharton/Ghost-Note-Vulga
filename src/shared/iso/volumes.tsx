import { Color, DoubleSide, OrthographicCamera } from 'three';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { useLayoutEffect, useMemo } from 'react';
import { colors, type Tons } from '../theme';
import { HorsCadre, useCadre, type Placement } from '../cadre';
import { EYE, ISO, PX, RIGHT, UP } from './projection';

// Couleur brute, sans conversion : les aplats doivent sortir à l'identique de la charte
export const brut = (hex: string): Color => new Color().setStyle(hex, '');

const Camera: React.FC<{ cadre: Placement }> = ({ cadre: { k, x, y } }) => {
  const camera = useThree((s) => s.camera) as OrthographicCamera;
  useLayoutEffect(() => {
    const zoom = PX * k;
    const haut = (ISO.cy * k + y - ISO.height / 2) / zoom;
    const droite = (ISO.width / 2 - ISO.cx * k - x) / zoom;
    const c = UP.map((u, i) => u * haut + RIGHT[i] * droite);
    camera.up.set(0, 0, 1);
    camera.position.set(c[0] + EYE[0] * 100, c[1] + EYE[1] * 100, c[2] + EYE[2] * 100);
    camera.zoom = zoom;
    camera.near = 1;
    camera.far = 300;
    camera.lookAt(c[0], c[1], c[2]);
    camera.updateProjectionMatrix();
    // Le repère de la charte est indirect (x à droite, y à gauche) : on retourne l'image horizontalement
    camera.projectionMatrix.elements[0] *= -1;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }, [camera, k, x, y]);
  return null;
};

export const SceneIso: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const cadre = useCadre();
  return (
    <HorsCadre>
      <ThreeCanvas orthographic flat linear width={ISO.width} height={ISO.height} gl={{ antialias: true, alpha: true }} style={{ position: 'absolute', inset: 0 }}>
        <Camera cadre={cadre} />
        {children}
      </ThreeCanvas>
    </HorsCadre>
  );
};

// Mise en sourdine : la couleur s'efface vers un gris clair, la forme reste
const SOURDINE = /* glsl */ `
  uniform float gris;
  vec3 sourdine(vec3 c){ float l = dot(c, vec3(.30,.59,.11)); return mix(c, mix(vec3(l), vec3(.90,.89,.87), .62), gris); }`;

const NORMALE = /* glsl */ `
  varying vec3 vN;
  void main() {
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const useTons = (tons: Tons) => useMemo(() => ({ a: { value: brut(tons[0]) }, b: { value: brut(tons[1]) }, c: { value: brut(tons[2]) }, gris: { value: 0 } }), [tons]);

// Bloc à trois aplats
export const Bloc: React.FC<{ min: [number, number, number]; max: [number, number, number]; tons: Tons; gris?: number }> = ({ min, max, tons, gris = 0 }) => {
  const uniforms = useTons(tons);
  const [a, b, c] = tons.map(brut); // relus à chaque image : la couleur d'un bloc peut évoluer
  const size = max.map((m, i) => Math.max(0.0001, m - min[i])) as [number, number, number];
  const pos = max.map((m, i) => (m + min[i]) / 2) as [number, number, number];
  return (
    <mesh position={pos} scale={size}>
      <boxGeometry />
      <shaderMaterial
        side={DoubleSide}
        uniforms={uniforms}
        uniforms-a-value={a}
        uniforms-b-value={b}
        uniforms-c-value={c}
        uniforms-gris-value={gris}
        vertexShader={/* glsl */ `varying vec3 vN; void main(){ vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
        fragmentShader={/* glsl */ `${SOURDINE} uniform vec3 a,b,c; varying vec3 vN; void main(){ gl_FragColor = vec4(sourdine(vN.z>.5?a:vN.x>.5?b:c),1.0); }`}
      />
    </mesh>
  );
};

// Boule en trois tons nets
export const Boule: React.FC<{ position: [number, number, number]; radius: number; tons: Tons; gris?: number }> = ({ position, radius, tons, gris = 0 }) => {
  const uniforms = useTons(tons);
  return (
    <mesh position={position} scale={Math.max(0.0001, radius)}>
      <sphereGeometry args={[1, 48, 32]} />
      <shaderMaterial
        side={DoubleSide}
        uniforms={uniforms}
        uniforms-gris-value={gris}
        vertexShader={NORMALE}
        fragmentShader={
          /* glsl */ `${SOURDINE} uniform vec3 a,b,c; varying vec3 vN;
          void main(){ float l=dot(normalize(vN),vec3(.45,-.55,.62)); gl_FragColor=vec4(sourdine(l>.42?a:l>-.12?b:c),1.0); }`
        }
      />
    </mesh>
  );
};

type TrancheProps = {
  origin: [number, number, number]; // coin arrière gauche bas (x min, y centre, z bas)
  length: number;
  halfDepth: number;
  level: number; // hauteur d'eau au repos
  modes: number; // nombre de ventres
  amplitude: number; // déplacement instantané, signé
  film: Tons; // couleur de la note, en surface
  gris?: number; // 0 = on l'entend, 1 = en sourdine
};

// Tranche d'eau : une seule formule, y = A · sin(n·π·x), qui s'amortit vers le fond
export const TrancheEau: React.FC<TrancheProps> = ({ origin, length, halfDepth, level, modes, amplitude, film, gris = 0 }) => {
  const uniforms = useMemo(
    () => ({
      n: { value: 1 },
      amp: { value: 0 },
      R: { value: 1 },
      len: { value: 1 },
      hd: { value: 1 },
      gris: { value: 0 },
      eau: { value: colors.eau.map(brut) },
      f: { value: film.map(brut) },
    }),
    [film],
  );
  return (
    <mesh position={origin} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1, 160, 1, 1]} />
      <shaderMaterial
        side={DoubleSide}
        uniforms={uniforms}
        uniforms-gris-value={gris}
        uniforms-n-value={modes}
        uniforms-amp-value={amplitude}
        uniforms-R-value={Math.max(0.0001, level)}
        uniforms-len-value={length}
        uniforms-hd-value={halfDepth}
        vertexShader={
          /* glsl */ `
          uniform float n,amp,R,len,hd; varying vec3 vP; varying vec3 vN; varying float vS;
          void main(){
            vec3 q = position + .5; float k = 3.14159265*n;
            float h = amp*sin(k*q.x);
            vS = amp*k/len*cos(k*q.x); vN = normal;
            vP = vec3(q.x*len, (q.y*2.-1.)*hd, q.z*R);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(vP.x, vP.y, q.z*(R+h), 1.0);
          }`
        }
        fragmentShader={
          /* glsl */ `
          ${SOURDINE}
          uniform float R,hd; uniform vec3 eau[7]; uniform vec3 f[3];
          varying vec3 vP; varying vec3 vN; varying float vS;
          void main(){
            vec3 col;
            if (vN.z > .5) {
              float nx = -vS/sqrt(1.+vS*vS);
              bool film = hd - vP.y < .34;
              if (nx > .32) col = film ? f[2] : eau[2];
              else if (nx < -.32) col = film ? f[0] : eau[0];
              else col = film ? f[1] : eau[1];
            } else {
              float u = vP.z/R;
              col = R - vP.z < .42 ? f[1] : u > .8 ? eau[3] : u > .55 ? eau[4] : u > .28 ? eau[5] : eau[6];
              if (vN.x > .5) col *= .9;
            }
            gl_FragColor = vec4(sourdine(col), 1.0);
          }`
        }
      />
    </mesh>
  );
};
