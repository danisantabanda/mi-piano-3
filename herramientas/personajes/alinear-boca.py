import sys,numpy as np,cv2
from PIL import Image
# fit3.py hoja base pre  fx0 fy0 fx1 fy1 (caja de la cara en la base)
hoja=cv2.imread(sys.argv[1]); B=np.array(Image.open(sys.argv[2]).convert('RGBA')); pre=sys.argv[3]
fx0,fy0,fx1,fy1=map(int,sys.argv[4:8])
bg=np.full(B.shape[:2]+(3,),235,np.uint8); a=B[...,3:4]/255.0
b=(B[...,:3]*a+bg*(1-a)).astype(np.uint8); bgray=cv2.cvtColor(b,cv2.COLOR_RGB2GRAY)
H,W=hoja.shape[:2]; cw,ch=W//3,H//2
def cell(r,c):
  x=hoja[r*ch:(r+1)*ch, c*cw:(c+1)*cw].copy()
  g=x[...,1].astype(int)-np.maximum(x[...,0],x[...,2]).astype(int); x[g>60]=(235,235,235); return cv2.cvtColor(x,cv2.COLOR_BGR2RGB)
cv2.setRNGSeed(7)
sift=cv2.SIFT_create(8000); bm=cv2.BFMatcher()
def fit(s_img,d_img,mask=None):
  ks,ds=sift.detectAndCompute(cv2.cvtColor(s_img,cv2.COLOR_RGB2GRAY),None)
  kd,dd=sift.detectAndCompute(cv2.cvtColor(d_img,cv2.COLOR_RGB2GRAY),mask)
  m=[x for x,y in bm.knnMatch(ds,dd,k=2) if x.distance<0.8*y.distance]
  s=np.float32([ks[x.queryIdx].pt for x in m]); d=np.float32([kd[x.trainIdx].pt for x in m])
  M,inl=cv2.estimateAffinePartial2D(s,d,method=cv2.RANSAC,ransacReprojThreshold=5,maxIters=50000,confidence=.999)
  return np.vstack([M,[0,0,1]]),int(inl.sum())
def ecc(warped_gray,box,mode=cv2.MOTION_EUCLIDEAN):
  x0,y0,x1,y1=box; t=bgray[y0:y1,x0:x1].astype(np.float32); i=warped_gray[y0:y1,x0:x1].astype(np.float32)
  t=cv2.GaussianBlur(t,(0,0),2); i=cv2.GaussianBlur(i,(0,0),2)
  w=np.eye(2,3,dtype=np.float32)
  try: _,w=cv2.findTransformECC(t,i,w,mode,(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,300,1e-6),None,5)
  except cv2.error as e: print('ecc fail'); 
  # w maps template coords -> input coords (in box frame); convert to full-frame inverse warp
  T=np.array([[1,0,x0],[0,1,y0],[0,0,1]],np.float32); Ti=np.linalg.inv(T)
  W3=np.vstack([w,[0,0,1]]); return T@W3@Ti  # full: base pt -> warped pt
cells=[cell(r,c) for r in range(2) for c in range(3)]
mb=np.zeros(B.shape[:2],np.uint8); mb[fy0-150:fy1+60,fx0-200:fx1+150]=255
M0,i0=fit(cells[0],b,mb); print('ref inl',i0)
out=[]
for k,cl in enumerate(cells):
  M=M0 if k==0 else M0@fit(cl,cells[0])[0]
  wc=cv2.warpAffine(cl,M[:2],(B.shape[1],B.shape[0]),flags=cv2.INTER_CUBIC,borderValue=(235,235,235))
  # refinar sobre la cara completa
  R=ecc(cv2.cvtColor(wc,cv2.COLOR_RGB2GRAY),(fx0,fy0,fx1,fy1))
  wc=cv2.warpAffine(wc,R[:2],(B.shape[1],B.shape[0]),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderValue=(235,235,235))
  out.append(wc)
np.save(pre+'-warp.npy',np.stack(out))
t=[Image.fromarray(((b.astype(int)+o.astype(int))//2).astype(np.uint8)).crop((fx0-60,fy0-60,fx1+60,fy1+60)) for o in out]
w,h=t[0].size; s=Image.new('RGB',(w*3,h*2))
for i,x in enumerate(t): s.paste(x,((i%3)*w,(i//3)*h))
s.save(pre+'-chk.png')
