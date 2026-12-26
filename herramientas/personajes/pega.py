import sys,numpy as np,cv2
from PIL import Image
# pega.py base.webp salida.webp [ojos.npy ex0,ey0,ex1,ey1] [boca.npy mx,my,rx,ry]
B=np.array(Image.open(sys.argv[1]).convert('RGBA')); H,W=B.shape[:2]; o=B.copy(); args=sys.argv[3:]
for k in range(0,len(args),2):
  src=np.load(args[k]); v=list(map(int,args[k+1].split(',')))
  m=np.zeros((H,W),np.uint8)
  if len(v)==4 and args[k+1].count(',')==3 and 'ojo' in args[k]:
    cv2.ellipse(m,((v[0]+v[2])//2,(v[1]+v[3])//2),((v[2]-v[0])//2,(v[3]-v[1])//2),0,0,360,255,-1)
  else: cv2.ellipse(m,(v[0],v[1]),(v[2],v[3]),0,0,360,255,-1)
  m=(cv2.GaussianBlur(m,(0,0),7).astype(np.float32)/255)[...,None]
  o[...,:3]=(o[...,:3]*(1-m)+src*m).astype(np.uint8)
Image.fromarray(o).save(sys.argv[2],quality=92)
