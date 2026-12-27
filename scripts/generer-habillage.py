# Palette de sons d'habillage, douce et ronde, accordée sur do. Tout est calculé, rien n'est importé
# Usage : python3 scripts/generer-habillage.py (numpy, scipy, soundfile), écrit dans src/shared/sons
import os,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,sosfiltfilt
S=48000; R=np.random.default_rng(7)
t=lambda d:np.arange(int(d*S))/S
def souffle(d,f0,f1,pic=.55,q=.7):
    n=R.standard_normal(int(d*S)); u=t(d)/d; f=f0*(f1/f0)**u; y=np.zeros_like(n); lo=bp=0.
    for i in range(len(n)):                       # filtre passe-bande qui glisse
        g=2*np.sin(np.pi*min(f[i],9000)/S); lo+=g*bp; hi=n[i]-lo-q*bp; bp+=g*hi; y[i]=bp
    e=np.where(u<pic,np.sin(np.pi/2*u/pic)**2,np.cos(np.pi/2*(u-pic)/(1-pic))**2); return y*e
def norm(x,db): x=x-x.mean(); f=min(len(x)//4,240); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); return x*10**(db/20)/np.sqrt(np.sort(x**2)[-int(len(x)*.4):].mean())
def goutte(f=1046.5,d=.28): u=t(d); ph=2*np.pi*np.cumsum(f*(1-.45*np.exp(-u/.018)))/S; return np.sin(ph)*np.exp(-u/.055)*np.minimum(1,u/.004)
def pose(f=130.8,d=.22): u=t(d); ph=2*np.pi*np.cumsum(f*(1+1.1*np.exp(-u/.02)))/S; return np.sin(ph)*np.exp(-u/.05)+.12*sosfilt(butter(2,1800,'lp',fs=S,output='sos'),R.standard_normal(len(u)))*np.exp(-u/.008)
def scintille(): 
    x=np.zeros(int(.7*S))
    for k,f in enumerate((1046.5,1568,2093)): u=t(.5); a=int(k*.07*S); x[a:a+len(u)]+=np.sin(2*np.pi*f*u)*np.exp(-u/.13)*np.minimum(1,u/.005)*.8**k
    return x
def vague(): a=souffle(1.0,350,1500,.45,1.1); a=sosfiltfilt(butter(2,2600,'lp',fs=S,output='sos'),a); return a
P={'vague':norm(vague(),-27),'monte':norm(souffle(.5,500,2600,.6),-29),'descend':norm(souffle(.5,2600,500,.35),-29),'pose':norm(pose(),-23),'goutte':norm(goutte(),-27),'scintille':norm(scintille(),-28)}
for k,x in P.items(): sf.write(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','shared','sons',k+'.wav'),x,S,subtype='PCM_16')
