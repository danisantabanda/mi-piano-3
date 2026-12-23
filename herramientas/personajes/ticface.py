import numpy as np,cv2
from PIL import Image
from scipy import ndimage
O='/home/user/mi-piano-3/charlas/clase-1-diseno/cuadros-academia/tic'
for base in ['vuela','posado']:
  B=np.array(Image.open(f'{O}/{base}-cerrada.webp')); rgb=B[...,:3].astype(int)
  cyan=(rgb[...,2]>180)&(rgb[...,1]>150)&(rgb[...,0]<150)
  lab,n=ndimage.label(cyan); objs=ndimage.find_objects(lab); sz=ndimage.sum(cyan,lab,range(1,n+1))
  idx=np.argsort(sz)[::-1][:3]; boxes=sorted([objs[i] for i in idx],key=lambda s:s[0].start)
  eyes=sorted(boxes[:2],key=lambda s:s[1].start); mouth=boxes[2]
  ce=[((s[1].start+s[1].stop)//2,(s[0].start+s[0].stop)//2) for s in eyes]; er=(eyes[0][1].stop-eyes[0][1].start)//2
  cm=((mouth[1].start+mouth[1].stop)//2,(mouth[0].start+mouth[0].stop)//2); mw=(mouth[1].stop-mouth[1].start)//2
  print(base,ce,er,cm,mw)
  # borrar: inpaint de la zona brillante + halo
  m=np.zeros(B.shape[:2],np.uint8)
  for (x,y) in ce: cv2.circle(m,(x,y),int(er*1.5),255,-1)
  cv2.ellipse(m,cm,(int(mw*1.6),int(mw*1.1)),0,0,360,255,-1)
  clean=cv2.inpaint(np.ascontiguousarray(B[...,:3]),m,15,cv2.INPAINT_TELEA)
  def dibuja(ojos,boca):
    L=np.zeros(B.shape[:2],np.uint8)
    for (x,y) in ce:
      if ojos=='abiertos': cv2.ellipse(L,(x,y),(er,int(er*1.08)),0,0,360,255,-1)
      else: cv2.ellipse(L,(x,y+er//3),(er,er//2),0,0,180,255,max(6,er//4))  # párpado: arco feliz
    t=max(6,mw//4)
    if boca=='cerrada': cv2.ellipse(L,(cm[0],cm[1]-mw//3),(mw,int(mw*.6)),0,15,165,255,t)
    elif boca=='media': cv2.ellipse(L,cm,(int(mw*.8),int(mw*.5)),0,0,360,255,-1)
    else: cv2.ellipse(L,(cm[0],cm[1]+mw//4),(int(mw*1.0),int(mw*.9)),0,0,360,255,-1)
    Lf=L.astype(np.float32)/255; glow=cv2.GaussianBlur(Lf,(0,0),er*.35)
    out=clean.astype(np.float32); core=np.array([110,235,250],np.float32); halo=np.array([60,170,230],np.float32)
    out=out*(1-np.clip(glow*.9,0,1)[...,None])+halo*np.clip(glow*.9,0,1)[...,None]
    soft=cv2.GaussianBlur(Lf,(0,0),1.2)[...,None]; out=out*(1-soft)+core*soft
    o=B.copy(); o[...,:3]=np.clip(out,0,255).astype(np.uint8); return o
  for boca in ['cerrada','media','abierta']:
    for ojos in ['abiertos','cerrados']:
      o=dibuja(ojos,boca); n=f'{base}-{boca}'+('' if ojos=='abiertos' else '-ojos-cerrados')
      Image.fromarray(o).save(f'{O}/{n}.webp',quality=92)
  Image.fromarray(dibuja('abiertos','cerrada')).save(f'/tmp/pj/{base}-rehecho.png')
