import sys,numpy as np,cv2
from PIL import Image
# baja lo «asoleado»: solo tonos de piel (naranja claro): tono hacia rosa y menos saturación
def corregir(img,dh=-6,ks=0.78):
  a=np.array(img.convert('RGBA')); rgb=a[...,:3]
  hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
  h,s,v=hsv[...,0]*360/256,hsv[...,1]/255,hsv[...,2]/255
  m=((h>8)&(h<42)&(s>0.18)&(s<0.75)&(v>0.55)).astype(np.float32)
  m=cv2.GaussianBlur(m,(0,0),1.5)
  h2=(h+dh*m)%360; s2=s*(1-(1-ks)*m)
  hsv[...,0]=h2*256/360; hsv[...,1]=np.clip(s2*255,0,255)
  a[...,:3]=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2RGB_FULL); return Image.fromarray(a)
if __name__=='__main__':
  corregir(Image.open(sys.argv[1])).save(sys.argv[2],quality=92)
