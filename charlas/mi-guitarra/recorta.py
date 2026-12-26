#!/usr/bin/env python3
"""Recorta a Sarah y David con guitarra de las hojas de Daniel (fondo verde). Deja 8 cuadros por niño en cuadros/,
en la caja de los personajes del motor: 1000x960, con el pie en (500,930). No genera nada: es el arte de Daniel.
Uso: recorta.py <carpeta hojas-daniel>"""
import os,sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H=sys.argv[1].rstrip('/')+'/';AQ=os.path.dirname(os.path.abspath(__file__))+'/cuadros/'
for q,f in(('sarah','sarah/sarah-15.png'),('david','david/david-15.jpg')):
  a=np.asarray(Image.open(H+f).convert('RGB')).astype(np.int16);r,g,b=a[...,0],a[...,1],a[...,2]
  verde=g-np.maximum(r,b)                              # cuánto le sobra de verde
  alfa=np.clip((130-verde)/95*255,0,255).astype(np.uint8)
  g2=np.minimum(g,np.maximum(r,b))                     # quita el borde verde
  rgba=np.dstack([r,g2,b,alfa]).astype(np.uint8)
  L,n=nd.label(alfa>90);cajas=[(i+1,s)for i,s in enumerate(nd.find_objects(L))]
  tam=nd.sum(np.ones_like(L),L,range(1,n+1));gr=sorted(cajas,key=lambda c:-tam[c[0]-1])[:8]
  gr.sort(key=lambda c:(c[1][0].start>a.shape[0]*.45,c[1][1].start))
  altos=[s[0].stop-s[0].start for _,s in gr];esc=900/max(altos)
  for k,(i,s)in enumerate(gr,1):
    m=nd.binary_dilation(L[s]==i,iterations=2);c=rgba[s].copy();c[...,3]=np.where(m,c[...,3],0)
    im=Image.fromarray(c);im=im.resize((round(im.width*esc),round(im.height*esc)),Image.LANCZOS)
    pie=np.asarray(im)[-60:,:,3].sum(0);cx=int((pie*np.arange(im.width)).sum()/pie.sum())
    o=Image.new('RGBA',(1000,960));o.alpha_composite(im,(max(0,500-cx),930-im.height));o=o.transpose(Image.FLIP_LEFT_RIGHT);o.save(f'{AQ}{q}-guitarra-{k}.webp',quality=88,method=6)
  print(q,len(gr),altos)
