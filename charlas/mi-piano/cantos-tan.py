#!/usr/bin/env python3
"""Hace los «tan» y «taaan» de Bach en DO, RE y MI a partir del canto que Daniel aprobó (bach-canta/cantos-secos/c-01-tan.mp3).
Es la misma voz: solo cambia la altura, con WORLD, y la vocal se acorta o se estira. En la clase siempre suenan con el piano.
Uso: python3 cantos-tan.py c-01-tan.mp3 voces/      (necesita numpy, scipy, soundfile, pyworld y ffmpeg)"""
import os,subprocess,sys,tempfile
import numpy as np,pyworld as pw,soundfile as sf
from scipy.interpolate import interp1d
FP=5.0;dt=FP/1000
T=tempfile.mkdtemp();subprocess.run(['ffmpeg','-v','error','-y','-i',sys.argv[1],'-ac','1',T+'/o.wav'],check=True)
x,sr=sf.read(T+'/o.wav');x=x[:int(1.06*sr)].astype(float)# la primera sílaba
f0,t=pw.harvest(x,sr,f0_floor=70,f0_ceil=400,frame_period=FP);sp=pw.cheaptrick(x,f0,t,sr);ap=pw.d4c(x,f0,t,sr)
E0,E1,N=int(.2/dt),int(.82/dt),int(1.03/dt)# ataque tal cual, vocal elástica, y la ene tal cual
for nombre,largo in(('tan',.62),('taan',1.55)):
  src=np.concatenate([np.arange(E0),np.linspace(E0,E1,max(2,int((largo-.2-(N-E1)*dt)/dt))),np.arange(E1,N)])
  I=lambda m:interp1d(np.arange(len(f0)),m,axis=0)(src)
  s,a=np.exp(I(np.log(sp+1e-16))),I(ap);voz=I((f0>0).astype(float))>.5;q=np.arange(len(src))*dt
  for n in(60,62,64):
    hz=440*2**((n-12-69)/12)*(1+.0035*np.clip((q-.3)/.3,0,1)*np.sin(2*np.pi*5.3*q))
    y=pw.synthesize(np.where(voz,hz,0.),np.ascontiguousarray(s),np.ascontiguousarray(a),sr,FP);y=y/np.abs(y).max()*.8
    k=int(.05*sr);y[-k:]*=np.linspace(1,0,k);w=f'{T}/{nombre}.wav';sf.write(w,y,sr)
    g=pw.harvest(y,sr,f0_floor=70,f0_ceil=400,frame_period=10)[0][20:-20];g=np.median(g[g>0]);print(nombre,n,round(len(y)/sr,2),'s; error',round(1200*np.log2(g/(440*2**((n-81)/12))),1),'cents')
    subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-b:a','96k',os.path.join(sys.argv[2],f'{nombre}-{n}.mp3')],check=True)
