import sys,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage
def fondo(a):
  r,g,b=a[...,0],a[...,1],a[...,2]
  if a[5,5,1]>200 and a[5,5,0]<80: return (g-np.maximum(r,b))  # verde
  return (np.minimum(r,b)-g)  # magenta
def cortar(path,minh=0.25):
  im=Image.open(path).convert('RGB'); a=np.asarray(im).astype(np.int32)
  f=fondo(a); al=np.clip(255-(f-30)*255//70,0,255).astype(np.uint8)
  mask=al>128
  mask=ndimage.binary_closing(mask,iterations=6)
  lab,n=ndimage.label(mask); objs=ndimage.find_objects(lab)
  H=im.height; boxes=[]
  for i,s in enumerate(objs):
    h=s[0].stop-s[0].start
    if h>H*minh: boxes.append((s[1].start,s[0].start,s[1].stop,s[0].stop,i+1))
  # despill
  a2=a.copy()
  if a[5,5,1]>200 and a[5,5,0]<80: a2[...,1]=np.minimum(a[...,1],np.maximum(a[...,0],a[...,2])+8)
  else:
    mx=np.minimum(a[...,1]+8,255); a2[...,0]=np.minimum(a[...,0],np.maximum(mx,a[...,0]*0+0)+200); 
  out=[]
  for x0,y0,x1,y1,k in sorted(boxes,key=lambda b:(round(b[1]/(H*.3)),b[0])):
    keep=(lab[y0:y1,x0:x1]==k)
    keep=ndimage.binary_dilation(keep,iterations=3)
    alpha=np.where(keep,al[y0:y1,x0:x1],0).astype(np.uint8)
    p=Image.fromarray(a2[y0:y1,x0:x1].astype(np.uint8)).convert('RGBA')
    p.putalpha(Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(.5)))
    out.append(p)
  return out
if __name__=='__main__':
  ps=cortar(sys.argv[1],float(sys.argv[3]) if len(sys.argv)>3 else .25)
  for i,p in enumerate(ps): p.save(f'{sys.argv[2]}-{i}.webp',quality=90)
  print(len(ps),[p.size for p in ps])
