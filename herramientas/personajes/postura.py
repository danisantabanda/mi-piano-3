"""postura.py entrada.webp carpeta prefijo cadera_x cadera_y rodilla_y
Del niño sentado de perfil saca, sin imágenes nuevas, 5 espaldas (e0 encorvada … e4 derecha)
y 5 pies (p0 atrás … p4 adelante). Dobla la figura con una deformación suave."""
import sys,numpy as np,cv2
from PIL import Image
def doblar(a,cx,cy,ang,alto=620):
  """gira la espalda alrededor de la cadera; el ángulo crece con la altura"""
  H,W=a.shape[:2];Y,X=np.mgrid[0:H,0:W].astype(np.float32);sx,sy=X.copy(),Y.copy()
  s=np.linspace(0,1200,600);u=np.clip(s/alto,0,1);phi=ang*(u*u*(3-2*u));ex=-np.cumsum(np.sin(phi))*2;ey=np.cumsum(np.cos(phi))*2
  for _ in range(40):
    h=np.clip(cy-sy,0,1199);f=np.interp(h,s,phi);bx=np.interp(h,s,ex);by=np.interp(h,s,ey);o=sx-cx
    fx=cx+bx+o*np.cos(f);fy=np.where(sy<cy,cy-by-o*np.sin(f)*np.clip(h/200,0,1),sy)
    sx+=(X-fx)*.6;sy+=(Y-fy)*.6
  return cv2.remap(a,sx.astype(np.float32),sy.astype(np.float32),cv2.INTER_CUBIC,borderValue=0)
def pies(a,ry,d):
  H,W=a.shape[:2];Y,X=np.mgrid[0:H,0:W].astype(np.float32);u=np.clip((Y-ry)/(1488-ry),0,1)
  return cv2.remap(a,X-d*u*u,Y+abs(d)*.12*u,cv2.INTER_CUBIC,borderValue=0)
if __name__=='__main__':
  f,D,pre=sys.argv[1:4];cx,cy,ry=map(int,sys.argv[4:7]);a=np.array(Image.open(f).convert('RGBA')).astype(np.float32);a[...,:3]*=a[...,3:]/255
  def guarda(b,n):
    b=np.clip(b,0,255);al=b[...,3:];b[...,:3]=np.where(al>0,b[...,:3]*255/np.maximum(al,1),0);Image.fromarray(np.clip(b,0,255).astype(np.uint8)).crop((250,0,1350,1536)).resize((550,768),Image.LANCZOS).save(f'{D}/{pre}-{n}.webp',quality=88)
  for k in range(5): guarda(doblar(a,cx,cy,np.radians(30*(1-k/4))) if k<4 else a.copy(),f'e{k}')
  for k,d in enumerate((-110,-55,0,55,110)):
    if d: guarda(pies(a,ry,d),f'p{k}')
