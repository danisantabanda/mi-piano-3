#!/usr/bin/env python3
"""Pinta la portada: salón, alfombra, Sarah y David en un solo cuadro quieto, con sombras bajo cada pata.
   Bach va aparte (es un personaje vivo). Uso: python3 portada.py <carpeta a/ armada>  → a/portada.webp"""
import math,os,sys
from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageEnhance
A=os.path.abspath(sys.argv[1])+'/';AQ=os.path.dirname(os.path.abspath(__file__))+'/'
K=1.5;W,H=int(1600*K),int(900*K)
def p(v):return int(round(v*K))
# el salón, más cerca: el piso empieza a la altura 585 y los tres se paran sobre él
s=Image.open(A+'salon.webp').convert('RGB');z=1.25;s=s.resize((p(1600*z),p(900*z)),Image.LANCZOS)
f=s.crop((p(200),p(900*z)-H-p(0),p(200)+W,p(900*z)))
# fondo un poco más suave que los personajes
f=Image.blend(f,f.filter(ImageFilter.GaussianBlur(p(2.2))),.75)
def sombra(img,mask,fuerza,color=(58,26,10)):
  img.paste(Image.new('RGB',img.size,color),(0,0),mask.point(lambda v:int(v*fuerza)))
def elipse(box,blur,v=255):
  m=Image.new('L',(W,H),0);ImageDraw.Draw(m).ellipse([p(x)for x in box],fill=v);return m.filter(ImageFilter.GaussianBlur(p(blur)))
# alfombra ovalada: asienta a los tres en el mismo suelo
cx,cy,rx,ry=800,664,720,74
sombra(f,elipse((cx-rx-6,cy-ry+4,cx+rx+6,cy+ry+18),9),.55)
SS=2;al=Image.new('RGBA',(W*SS,H*SS),(0,0,0,0));d=ImageDraw.Draw(al);K1=K;K=K1*SS
def ov(r,q,c):d.ellipse([p(cx-r),p(cy-q),p(cx+r),p(cy+q)],fill=c)
ov(rx,ry,(120,72,22,255));ov(rx-5,ry-2,(214,164,62,255));ov(rx-16,ry-5,(122,28,44,255));ov(rx-52,ry-11,(214,164,62,255));ov(rx-58,ry-12.5,(28,48,104,255));ov(rx-112,ry-20,(214,164,62,255));ov(rx-118,ry-21.5,(140,36,50,255))
for i in range(72):
  a=2*math.pi*i/72;x,y=cx+(rx-34)*math.cos(a),cy+(ry-8)*math.sin(a);d.ellipse([p(x-6),p(y-1.8),p(x+6),p(y+1.8)],fill=(236,196,104,255))
for i in range(48):
  a=2*math.pi*i/48;x,y=cx+(rx-85)*math.cos(a),cy+(ry-16)*math.sin(a);d.polygon([(p(x-9),p(y)),(p(x),p(y-2.6)),(p(x+9),p(y)),(p(x),p(y+2.6))],fill=(236,196,104,255))
K=K1;al=al.resize((W,H),Image.LANCZOS)
# luz de la tarde sobre la alfombra, desde la derecha, y trama de acuarela
g=Image.linear_gradient('L').rotate(90).resize((W,H));claro=Image.blend(al.convert('RGB'),Image.new('RGB',(W,H),(255,214,140)),.34)
rgb=Image.composite(claro,al.convert('RGB'),g);ruido=Image.effect_noise((W//3,H//6),34).resize((W,H)).filter(ImageFilter.GaussianBlur(2))
rgb=Image.blend(rgb,ImageChops.overlay(rgb,Image.merge('RGB',[ruido]*3)),.5)
f.paste(rgb,(0,0),al.split()[3])
# la pata de atrás del piano de David quedaba en el aire: se alarga solo su madera, para que la rueda pise la alfombra
def alarga(i,x0,x1,y0,y1,fin,d):
  madera=i.crop((x0,y0,x1,y1)).resize((x1-x0,y1-y0+d),Image.LANCZOS);rueda=i.crop((x0,y1,x1,fin));i.paste(madera,(x0,y0));i.paste(rueda,(x0,y1+d));return i
def pon(n,x,pie,esc,patas,arregla=None):
  i=Image.open(A+n+'.webp').convert('RGBA');i=arregla(i)if arregla else i;w,h=p(1000*esc),p(960*esc);i=i.resize((w,h),Image.LANCZOS);X,Y=p(x)-w//2,p(pie)-p(930*esc);al=i.split()[3]
  # sombra larga: la misma silueta acostada en el piso, hacia la izquierda (la luz entra por la derecha)
  bajo=al.crop((0,int(h*.55),w,p(934*esc)));q=int(bajo.height*.24);t=bajo.resize((w,q));m=Image.new('L',(W,H),0);y1=p(pie)
  t=t.transform((w+q*2,q),Image.AFFINE,(1,-1.6,-q*.4,0,1,0));m.paste(t,(X-q*2+p(14),y1-q+p(3)));sombra(f,m.filter(ImageFilter.GaussianBlur(p(5))),.42)
  # contacto: una mancha corta y oscura bajo cada pata y zapato
  for px,py,r in patas:
    a,b=x+(px-500)*esc,pie+(py-930)*esc;sombra(f,elipse((a-r*1.5,b-r*.34,a+r*1.1,b+r*.34),3),.8)
  f.paste(i,(X,Y),i)
DAV=[(223,863,16),(355,926,18),(459,856,18),(495,858,16),(547,900,34),(610,905,34),(639,909,14),(731,929,18),(807,871,14)]
SAR=[(278,915,18),(318,882,14),(386,927,18),(470,921,34),(520,929,34),(658,913,20)]
pon('david-piano-7',412,676,.625,DAV,lambda i:alarga(i,194,250,682,754,812,56));pon('sarah-piano-7',1196,676,.625,SAR)
# un velo cálido que une todo, y el cielo despejado para el título
v=Image.new('L',(W,H),0);ImageDraw.Draw(v).ellipse([p(270),p(-150),p(1330),p(250)],fill=165);f.paste(Image.new('RGB',(W,H),(255,246,220)),(0,0),v.filter(ImageFilter.GaussianBlur(p(60))))
o=Image.new('L',(W,H),0);ImageDraw.Draw(o).rectangle([0,p(760),W,H],fill=150);f.paste(Image.new('RGB',(W,H),(60,26,10)),(0,0),o.filter(ImageFilter.GaussianBlur(p(60))))
f.save(A+'portada.webp',quality=86,method=6);print(f.size,os.path.getsize(A+'portada.webp')//1024,'KB')
