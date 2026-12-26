"""Canto de Bach afinado. Sale del metodo aprobado por Daniel (hilo «Hacer que Bach cante afinado»):
ElevenLabs pone el timbre y este guion pone cada silaba en su nota y su pulso. Aqui se agrego la duracion por nota.
El canto siempre va acompanado de piano."""
import sys,json,numpy as np,soundfile as sf,pyworld as pw
from scipy.interpolate import interp1d
FP=5.0  # ms por cuadro
def midi_hz(m): return 440*2**((m-69)/12)
NOTAS={'C3':48,'D3':50,'E3':52}
def afinar(wav,palabras,notas,bpm=60,tiempos=None):
    # tiempos: cuantos pulsos dura cada nota (1 = negra, 2 = blanca)
    x,sr=sf.read(wav);x=x.astype(float)
    f0,t=pw.harvest(x,sr,f0_floor=70,f0_ceil=400,frame_period=FP)
    sp=pw.cheaptrick(x,f0,t,sr);ap=pw.d4c(x,f0,t,sr)
    # f0 de vacío: rellenar para que la voz sea continua en la vocal
    beat=60/bpm;dt=FP/1000
    out_f0=[];out_sp=[];out_ap=[];marcas=[]
    def n_on_de(ini,fin):
        i0=max(0,int((ini-0.03)/dt));i1=min(len(f0),int((fin+0.05)/dt));seg=np.arange(i0,i1);v=f0[seg]>0
        vi=seg[np.argmax(v)] if v.any() else i0
        return min(vi+int(0.04/dt),i1-2)-i0
    ONS=[n_on_de(*p) for p in palabras];B=int(round(beat/dt))
    for k,((ini,fin),nota) in enumerate(zip(palabras,notas)):
        i0=max(0,int((ini-0.03)/dt));i1=min(len(f0),int((fin+0.05)/dt))
        seg=np.arange(i0,i1);v=f0[seg]>0
        # inicio de la vocal = primer cuadro sonoro estable
        vi=seg[np.argmax(v)] if v.any() else i0
        vi=min(vi+int(0.04/dt),i1-2)
        n_on=vi-i0                      # consonante (1:1)
        n_vo=int(round(B*(tiempos[k] if tiempos else 1)))-(ONS[k+1] if k+1<len(ONS) else -int(0.15/dt))
        src=np.concatenate([np.arange(i0,vi),np.linspace(vi,i1-1,n_vo)])
        # f0 objetivo: constante + vibrato suave que entra tarde
        hz=midi_hz(NOTAS[nota]);tt=np.arange(len(src))*dt
        vib=1+0.0035*np.clip((tt-0.25)/0.2,0,1)*np.sin(2*np.pi*5.3*tt)
        vm=np.interp(src,np.arange(len(f0)),(f0>0).astype(float))>0.5
        vm[:n_on]=vm[:n_on]&(np.arange(n_on)>=0)
        # vocal siempre sonora; consonante conserva su vozeo
        vm[n_on:]=True
        ff=np.where(vm,hz*vib,0.0)
        s=np.exp(interp1d(np.arange(len(f0)),np.log(sp+1e-16),axis=0)(src))
        a=interp1d(np.arange(len(f0)),ap,axis=0)(src)
        marcas.append((len(np.concatenate(out_f0)) if out_f0 else 0)*dt if False else sum(len(o) for o in out_f0)*dt)
        out_f0.append(ff);out_sp.append(s);out_ap.append(a)
    # deslizar suavemente entre notas (30 ms) sobre las zonas sonoras
    F=np.concatenate(out_f0)
    for k in range(1,len(out_f0)):
        b=sum(len(o) for o in out_f0[:k]);w=int(0.03/dt)
        if F[b-1]>0 and F[b]>0: F[b-w:b+w]=np.exp(np.linspace(np.log(F[b-w]),np.log(F[b+w-1]),2*w))
    SP=np.concatenate(out_sp);AP=np.concatenate(out_ap)
    y=pw.synthesize(F,SP,np.ascontiguousarray(AP),sr,FP)
    return y/np.max(np.abs(y))*0.85,sr,F,ONS[0]*dt
