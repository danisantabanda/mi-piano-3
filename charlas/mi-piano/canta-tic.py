#!/usr/bin/env python3
"""Las notas cantadas de Tic: ti-60 (do) … ti-72 (do agudo). La voz es la de ElevenLabs; solo se le pone la altura exacta.
Uso: canta-tic.py <grabación.mp3> <tiempos.json>   tiempos: [["ti-60",60,inicio,fin],…]. La vocal empieza siempre a los 0,10 s."""
import sys,json,os,subprocess,numpy as np,pyworld as pw
from scipy.interpolate import interp1d
V=os.path.join(os.path.dirname(os.path.abspath(__file__)),'voces/');SR=24000;FP=5.0;dt=FP/1000;LEAD=.10;DUR=1.15
r=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
X=np.frombuffer(r,np.float32).astype(float)
def f0de(x):return pw.harvest(x,SR,f0_floor=90,f0_ceil=900,frame_period=FP)
for k,midi,a,b in json.load(open(sys.argv[2])):
  x=X[int(max(0,a-.05)*SR):int((b+.05)*SR)].copy();f0,t=f0de(x);sp=pw.cheaptrick(x,f0,t,SR);ap=pw.d4c(x,f0,t,SR)
  e=np.array([np.sqrt((x[int(i*dt*SR):int(i*dt*SR)+240]**2).mean()+1e-12)for i in range(len(f0)-2)]+[0,0]);on=np.where(e>e.max()*.35)[0];v0=int(on[0]);v1=int(on[-1])
  son=(f0>0);
  # la vocal: primer cuadro fuerte y sonoro
  while v0<v1 and not son[v0]:v0+=1
  nc=int(LEAD/dt);cons=np.linspace(max(0,v0-nc),v0,nc,endpoint=False);largo=int(DUR/dt)
  voc=np.linspace(v0,v0+(v1-v0)*.85,largo);src=np.concatenate([cons,voc]);idx=np.arange(len(f0))
  hz=440*2**((midi-69)/12);tt=np.arange(len(src))*dt-LEAD
  F=hz*(1+.0035*np.clip((tt-.3)/.2,0,1)*np.sin(2*np.pi*5.3*tt));vm=np.interp(src,idx,son.astype(float))>.5;vm[nc:]=True;F=np.where(vm,F,0.)
  S=np.exp(interp1d(idx,np.log(sp+1e-16),axis=0)(src));A=interp1d(idx,ap,axis=0)(src)
  y=pw.synthesize(F,np.ascontiguousarray(S),np.ascontiguousarray(A),SR,FP);n=len(y);env=np.ones(n);q=int(.012*SR);env[:q]=np.linspace(0,1,q);z=int(.3*SR);env[-z:]=np.linspace(1,0,z)**1.5
  y=y*env;y=y/np.sqrt((y[int(.15*SR):int(.6*SR)]**2).mean())*.13;y=np.clip(y,-.95,.95)
  g,_=f0de(y);m=g[int(.25/dt):int(.7/dt)];m=np.median(m[m>0]);nat=np.median(f0[v0:v1][f0[v0:v1]>0])
  subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k',V+k+'.mp3'],input=y.astype(np.float32).tobytes(),check=True)
  print(f'{k} natural {nat:.0f} Hz, pedido {hz:.0f}, medido {m:.1f} ({1200*np.log2(m/hz):+.1f} cents), pico {abs(y).max():.2f}, consonante desde {a:.2f}')
