import sys,json,numpy as np,cv2
from PIL import Image
# cara.py base.webp hoja.png "x0,y0,x1,y1"(celda) "fx0,fy0,fx1,fy1"(cara en base) salida.npy chk.png
B=np.array(Image.open(sys.argv[1]).convert('RGBA'))
S=np.array(Image.open(sys.argv[2]).convert('RGB'))
cx0,cy0,cx1,cy1=map(int,sys.argv[3].split(',')); fx0,fy0,fx1,fy1=map(int,sys.argv[4].split(','))
def get(x0,y0,x1,y1):
  c=S[y0:y1,x0:x1].copy(); g=c[...,1].astype(int)-np.maximum(c[...,0],c[...,2]).astype(int); mg=np.minimum(c[...,0],c[...,2]).astype(int)-c[...,1].astype(int); c[(g>60)|(mg>60)]=235; return c
cell=get(cx0,cy0,cx1,cy1); target=cell
if len(sys.argv)>7:
  cell=get(*map(int,sys.argv[7].split(',')))
a=B[...,3:4]/255.; b=(B[...,:3]*a+235*(1-a)).astype(np.uint8)
cv2.setRNGSeed(3); sift=cv2.SIFT_create(6000); bm=cv2.BFMatcher()
m=np.zeros(b.shape[:2],np.uint8); pad=80; m[fy0-pad:fy1+pad,fx0-pad:fx1+pad]=255
ks,ds=sift.detectAndCompute(cv2.cvtColor(cell,cv2.COLOR_RGB2GRAY),None)
kd,dd=sift.detectAndCompute(cv2.cvtColor(b,cv2.COLOR_RGB2GRAY),m)
mt=[x for x,y in bm.knnMatch(ds,dd,k=2) if x.distance<0.8*y.distance]
s=np.float32([ks[x.queryIdx].pt for x in mt]); d=np.float32([kd[x.trainIdx].pt for x in mt])
M,inl=cv2.estimateAffinePartial2D(s,d,method=cv2.RANSAC,ransacReprojThreshold=5,maxIters=50000,confidence=.999)
H,W=b.shape[:2]
if len(sys.argv)>7:
  M2=np.float32([[1,0,0],[0,1,0]])
  M=(np.vstack([M,[0,0,1]])@np.vstack([M2,[0,0,1]]))[:2]; cell=target
wc=cv2.warpAffine(cell,M,(W,H),flags=cv2.INTER_CUBIC,borderValue=(235,235,235))
t=cv2.GaussianBlur(cv2.cvtColor(b,cv2.COLOR_RGB2GRAY)[fy0:fy1,fx0:fx1].astype(np.float32),(0,0),2)
i=cv2.GaussianBlur(cv2.cvtColor(wc,cv2.COLOR_RGB2GRAY)[fy0:fy1,fx0:fx1].astype(np.float32),(0,0),2)
w=np.eye(2,3,dtype=np.float32)
try: _,w=cv2.findTransformECC(t,i,w,cv2.MOTION_AFFINE,(3,300,1e-6),None,5)
except cv2.error: print('ecc fail')
T=np.array([[1,0,fx0],[0,1,fy0],[0,0,1]],np.float32); R=T@np.vstack([w,[0,0,1]])@np.linalg.inv(T)
wc=cv2.warpAffine(wc,R[:2],(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderValue=(235,235,235))
np.save(sys.argv[5],wc); print(sys.argv[5],'inl',int(inl.sum()),len(mt))
Image.fromarray(((b.astype(int)+wc.astype(int))//2).astype(np.uint8)).crop((fx0-40,fy0-40,fx1+40,fy1+40)).save(sys.argv[6])
