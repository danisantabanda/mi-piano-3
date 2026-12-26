import sys
from PIL import Image
# cuadro.py entrada.webp salida.webp [alto=1440]
i=Image.open(sys.argv[1]).convert('RGBA'); i=i.crop(i.getbbox())
alto=int(sys.argv[3]) if len(sys.argv)>3 else 1440
s=alto/i.height; i=i.resize((round(i.width*s),alto),Image.LANCZOS)
c=Image.new('RGBA',(1600,1536),(0,0,0,0)); c.paste(i,(800-i.width//2,1488-alto),i); c.save(sys.argv[2],quality=92)
