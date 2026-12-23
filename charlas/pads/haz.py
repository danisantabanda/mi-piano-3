import subprocess,numpy as np,re,base64,os,json
from concurrent.futures import ThreadPoolExecutor
C='/home/user/mi-piano-3/charlas/';SR=44100
def lee(f,af='anull'):
  return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-f','f32le','-ar',str(SR),'-ac','2','-'],capture_output=True).stdout,dtype=np.float32).reshape(-1,2).astype(np.float64)
def lufs(x):
  e=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode()
  return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1])
def viejo(n,k):
  s=open(C+f'escena-1-1-{n}/audio.js').read();b=re.search(r'"?'+k+r'"?\s*:\s*"([^"]+)"',s).group(1).split(',')[-1];open(f'v-{k}.mp3','wb').write(base64.b64decode(b));return lufs(lee(f'v-{k}.mp3'))
LP,LN=viejo(3,'pad'),viejo(10,'noche');print('viejos LUFS',LP,LN)
# nombre: (desde, hasta, semitonos)
P={'amanecer':(4,32,0),'cristal':(3,32,5),'cuerdas':(16,34,0),'estrellas':(4,33,0),'organo':(1,33,0),'dorado':(2,31,0),'flautas':(1,32,0),'lapiz':(4,33,0),'concierto':(4,32,0),'vela':(4,29,-2)}
def haz(k):
  a,b,st=P[k];x=lee(k+'.mp3',(f'rubberband=pitch={2**(st/12)}'+(':tempo=.6' if k=='vela' else '')) if st else 'anull')[int(a*SR):int(b*SR)]
  # volumen parejo: se quita la marea lenta para que ningun tramo suba ni caiga
  w=SR//10;e=np.sqrt((x[:len(x)//w*w].reshape(-1,w,2)**2).mean((1,2)))+1e-6;e=np.convolve(np.pad(e,10,'edge'),np.hanning(21)/np.hanning(21).sum(),'valid');g=np.clip((np.median(e)/e)**.7,.3,3)
  x=x*np.interp(np.arange(len(x)),np.arange(len(g))*w+w/2,g)[:,None]
  c=4*SR;L=len(x)-c;t=np.linspace(0,np.pi/2,c)[:,None];y=x[:L].copy();y[:c]=x[:c]*np.sin(t)+x[L:]*np.cos(t)   # vuelta sin costura
  y*=10**(((LN if k=='vela' else LP)-lufs(y))/20);pk=abs(y).max()
  z=np.vstack([y,y[:SR]]);out=f'n-{k}.mp3'
  subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-ac','1','-b:a','80k',out],input=z.astype(np.float32).tobytes())
  return k,dict(vuelta=round(L/SR,4),lufs=round(lufs(y),1),pico=round(20*np.log10(pk),1),kb=os.path.getsize(out)//1024)
with ThreadPoolExecutor(4) as x:R=dict(x.map(haz,P))
for k in R:print(k,R[k])
json.dump(R,open('pads.json','w'))
