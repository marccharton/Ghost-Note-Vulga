import { useMemo } from 'react';
import { DoubleSide, Matrix4, Vector3 } from 'three';
import { colors } from '../theme';
import { brut } from '../iso/volumes';
import { EYE, PX, RIGHT, UP, unproject } from '../iso/projection';

export type Expression = 'ecoute' | 'surpris' | 'pense' | 'content' | 'grimace' | 'montre' | 'chante' | 'bof';

export type Pose = {
  x: number; // position de la tête à l'écran, en px
  y: number;
  size: number;
  tilt: number; // radians
  left: [number, number]; // bout des bras, en unités du corps
  right: [number, number];
  sway: number; // ondulation du drap
  squash: number; // 1 = normal, plus grand = étiré en hauteur
};

const axe = (v: readonly [number, number, number]) => new Vector3(v[0], v[1], v[2]);

// Le corps : une silhouette 2D gonflée, calculée pixel par pixel dans le shader
export const GhostyCorps: React.FC<{ pose: Pose }> = ({ pose }) => {
  const uniforms = useMemo(
    () => ({
      tilt: { value: 0 }, sway: { value: 0 }, squash: { value: 1 }, px: { value: 0.03 },
      bras: { value: [0, 0, 0, 0] },
      g: { value: colors.fantome.map(brut) },
      c: { value: colors.do.map(brut) },
    }),
    [],
  );
  // panneau toujours face à la caméra
  const matrix = new Matrix4()
    .makeBasis(axe(RIGHT).multiplyScalar(pose.size), axe(UP).multiplyScalar(pose.size), axe(EYE))
    .setPosition(...unproject(pose.x, pose.y, 60));
  return (
    <mesh matrix={matrix} matrixAutoUpdate={false} frustumCulled={false} renderOrder={10}>
      <planeGeometry args={[24, 24]} />
      <shaderMaterial
        transparent
        side={DoubleSide}
        depthTest={false}
        depthWrite={false}
        uniforms={uniforms}
        uniforms-tilt-value={pose.tilt}
        uniforms-sway-value={pose.sway}
        uniforms-squash-value={pose.squash}
        uniforms-px-value={1 / (PX * pose.size)}
        uniforms-bras-value={[...pose.left, ...pose.right]}
        vertexShader={/* glsl */ `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
        fragmentShader={/* glsl */ `
          uniform float tilt,sway,squash,px; uniform float bras[4]; uniform vec3 g[3]; uniform vec3 c[3]; varying vec2 vP;
          float smn(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
          float cap(vec3 p,vec3 a,vec3 b,float r){ vec3 pa=p-a,ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r; }
          float box(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
          // l.x droite, l.y vers l'oeil, l.z haut ; renvoie distance et matiere
          vec2 map(vec3 l){
            float zz=min(l.z,0.); float x=l.x-.030*zz*zz*sin(sway);
            float side=l.z>0.?length(vec2(x,l.z))-3.7:abs(x)-(3.7-.10*zz);
            float bot=-(l.z+5.1+.62*cos(x*2.35+sway));
            float s=-smn(-side,-bot*.62,.9); float w=max(s+2.7,0.);
            float d=(sqrt(w*w+l.y*l.y)-2.7)*.8;
            d=smn(d,cap(l,vec3(-2.9,1.3,-1.5),vec3(bras[0],1.9,bras[1]),.86),1.);
            d=smn(d,cap(l,vec3(2.9,1.3,-1.5),vec3(bras[2],1.9,bras[3]),.86),1.);
            float hb=l.z<.1?length(vec2(length(vec2(abs(l.x)-4.15,l.z-.1)),l.y))-.36:length(vec2(length(vec2(l.x,l.z-.1))-4.15,l.y))-.36;
            hb=min(hb,box(vec3(abs(l.x)-4.05,l.y,l.z+.1),vec3(.72,1.5,1.6),.68));
            return hb<d?vec2(hb,1.):vec2(d,0.);
          }
          vec4 tir(vec2 p){
            float ca=cos(tilt),sa=sin(tilt);
            vec2 q=vec2(ca*p.x+sa*p.y,-sa*p.x+ca*p.y); q=vec2(q.x*sqrt(squash),q.y/squash);
            float y=5.; vec2 m;
            for(int i=0;i<60;i++){ m=map(vec3(q.x,y,q.y)); if(m.x<.008) break; y-=m.x*.95; if(y<-5.) return vec4(0.); }
            if(m.x>.05) return vec4(0.);
            vec3 h=vec3(q.x,y,q.y); vec2 e=vec2(.01,0.);
            vec3 n=normalize(vec3(map(h+e.xyy).x-map(h-e.xyy).x,map(h+e.yxy).x-map(h-e.yxy).x,map(h+e.yyx).x-map(h-e.yyx).x));
            vec3 R=vec3(.70711,-.70711,0.),U=vec3(-.40825,-.40825,.8165),E=vec3(.57735);
            vec3 nw=n.x*(ca*R+sa*U)+n.z*(-sa*R+ca*U)+n.y*E;
            float l=dot(nw,vec3(.45,-.55,.62)); int k=l>.42?0:l>-.12?1:2;
            vec3 col=m.y>.5?(k==0?c[0]:k==1?c[1]:c[2]):(k==0?g[0]:k==1?g[1]:g[2]);
            return vec4(col,1.);
          }
          void main(){
            if(length(vP)>11.5) discard;
            vec4 s=tir(vP+px*vec2(-.375,-.125))+tir(vP+px*vec2(.125,-.375))+tir(vP+px*vec2(.375,.125))+tir(vP+px*vec2(-.125,.375));
            if(s.a<.5) discard;
            gl_FragColor=vec4(s.rgb/s.a,s.a*.25);
          }`}
      />
    </mesh>
  );
};

const O: React.FC<{ x: number; y: number; rx: number; ry: number }> = (p) => <ellipse cx={p.x} cy={p.y} rx={p.rx} ry={p.ry} fill={colors.encre} />;
const Reflet: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 0.2 }) => <circle cx={x} cy={y} r={r} fill={colors.fantome[0]} />;
const L: React.FC<{ d: string; w?: number }> = ({ d, w = 0.3 }) => <path d={d} fill="none" stroke={colors.encre} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const Joues: React.FC<{ y?: number }> = ({ y = 0.95 }) => (
  <>
    {[-2.3, 2.3].map((x) => (
      <ellipse key={x} cx={x} cy={y} rx={0.62} ry={0.38} fill={colors.joue} opacity={0.65} />
    ))}
  </>
);

// Yeux et bouche séparés : les yeux clignent, la bouche peut s'ouvrir avec le chant
const YEUX: Record<Expression, React.ReactNode> = {
  ecoute: <><L d="M-2 -.1Q-1.35 .6 -.7 -.1" /><L d="M.7 -.1Q1.35 .6 2 -.1" /></>,
  surpris: <><O x={-1.35} y={-0.15} rx={0.62} ry={0.85} /><Reflet x={-1.15} y={-0.5} r={0.22} /><O x={1.35} y={-0.15} rx={0.62} ry={0.85} /><Reflet x={1.55} y={-0.5} r={0.22} /></>,
  pense: <><O x={-1.1} y={-0.35} rx={0.46} ry={0.6} /><Reflet x={-0.9} y={-0.62} r={0.17} /><O x={1.6} y={-0.35} rx={0.46} ry={0.6} /><Reflet x={1.8} y={-0.62} r={0.17} /></>,
  content: <><L d="M-2 .15L-1.35 -.6L-.7 .15" /><L d="M.7 .15L1.35 -.6L2 .15" /></>,
  grimace: <><L d="M-2 -.7L-.95 -.1L-2 .5" /><L d="M2 -.7L.95 -.1L2 .5" /></>,
  montre: <><O x={-1.35} y={-0.05} rx={0.46} ry={0.6} /><Reflet x={-1.17} y={-0.32} r={0.17} /><O x={1.35} y={-0.05} rx={0.46} ry={0.6} /><Reflet x={1.53} y={-0.32} r={0.17} /></>,
  chante: <><L d="M-2 -.35Q-1.35 .3 -.7 -.35" /><L d="M.7 -.35Q1.35 .3 2 -.35" /></>,
  bof: <><O x={-1.35} y={0.2} rx={0.46} ry={0.3} /><O x={1.35} y={0.2} rx={0.46} ry={0.3} /><L d="M-2 -.02H-.7" w={0.24} /><L d="M.7 -.02H2" w={0.24} /></>,
};
const SOURCILS: Partial<Record<Expression, React.ReactNode>> = {
  surpris: <><L d="M-2 -1.75Q-1.4 -2.2 -.8 -1.85" w={0.24} /><L d="M.8 -1.85Q1.4 -2.2 2 -1.75" w={0.24} /></>,
  pense: <><L d="M-1.9 -1.25L-.6 -1.35" w={0.26} /><L d="M.9 -1.9Q1.6 -2.35 2.3 -1.75" w={0.26} /></>,
  chante: <><L d="M-2 -1.35L-.95 -1.7" w={0.24} /><L d="M2 -1.35L.95 -1.7" w={0.24} /></>,
};
const BOUCHE: Record<Expression, (open: number) => React.ReactNode> = {
  ecoute: () => <><L d="M-.6 1.25Q0 1.75 .6 1.25" w={0.26} /><Joues /></>,
  surpris: () => <O x={0} y={1.65} rx={0.5} ry={0.66} />,
  pense: () => <L d="M-.5 1.4Q0 1.1 .35 1.4T1.1 1.35" w={0.26} />,
  content: () => (
    <>
      <path d="M-1.05 .85H1.05Q1 2.3 0 2.3T-1.05 .85Z" fill={colors.encre} stroke={colors.encre} strokeWidth={0.2} strokeLinejoin="round" />
      <ellipse cx={0} cy={1.95} rx={0.55} ry={0.32} fill={colors.joue} />
      <Joues y={0.75} />
    </>
  ),
  grimace: () => <L d="M-1.2 1.5L-.75 1.1L-.3 1.5L.15 1.1L.6 1.5L1.05 1.1" w={0.26} />,
  montre: () => <><L d="M-.8 1.05Q.1 1.95 .95 .95" w={0.28} /><Joues /></>,
  chante: (o) => (
    <>
      <ellipse cx={0} cy={1.4} rx={0.6 + 0.25 * o} ry={0.35 + 0.75 * o} fill={colors.encre} />
      <ellipse cx={0} cy={1.4 + 0.55 * o} rx={0.5 * o} ry={0.32 * o} fill={colors.joue} />
      <Joues y={0.7} />
    </>
  ),
  bof: () => <L d="M-.7 1.45H.6" w={0.26} />,
};

export const GhostyVisage: React.FC<{ pose: Pose; expression: Expression; blink?: number; mouth?: number }> = ({ pose, expression, blink = 0, mouth = 1 }) => {
  const k = PX * pose.size;
  return (
    <g transform={`translate(${pose.x} ${pose.y}) rotate(${(-pose.tilt * 180) / Math.PI}) scale(${k / Math.sqrt(pose.squash)} ${k * pose.squash})`}>
      <g transform={`translate(0 ${0.1 * blink}) scale(1 ${1 - 0.92 * blink})`}>{YEUX[expression]}</g>
      {SOURCILS[expression]}
      {BOUCHE[expression](mouth)}
    </g>
  );
};
