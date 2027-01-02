#!/usr/bin/env python3
"""Junta la foto de cada capítulo en una tira por lección: t/<lección>.webp, 640x360 cada una.
Uso: python3 tira.py <carpeta con 1.3-04.jpg…>. Las que falten salen de herramientas/proteger/capturas."""
import json,os,re,sys
from PIL import Image
A=os.path.dirname(os.path.abspath(__file__));R=os.path.join(A,'../../herramientas/proteger/capturas/')
for l in re.findall(r'^  (\{"id".*\}),?$',open(A+'/index.html').read(),re.M):
    x=json.loads(l);t=Image.new('RGB',(640,360*len(x['caps'])),'#e6d3a3')
    for i in range(len(x['caps'])):
        k=f"{x['id']}-{i+1:02d}";f=next((f for f in (f'{sys.argv[1]}/{k}.jpg',R+k+'-2.jpg',R+k+'-1.jpg') if os.path.exists(f)),None)
        if not f: print('falta',k);continue
        im=Image.open(f).convert('RGB');w,h=im.size;t.paste(im.crop((0,0,w,min(h,w*9//16))).resize((640,360)),(0,360*i))
    t.save(f"{A}/t/{x['id']}.webp",quality=78)
