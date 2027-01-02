#!/usr/bin/env python3
"""Une las diez escenas de la clase 1.1 en una sola clase de prueba, sin tocarlas.
Cada escena queda tal cual, dentro de su propio espacio (Shadow DOM); la cáscara (cascara.html) las encadena,
comparte un solo reloj de audio y mide cuánto dura cada momento.
Uso: python3 armar.py [carpeta de salida]   (por defecto ~/c)"""
import filecmp,re,json,os,shutil,sys
C=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
O=(sys.argv[1] if len(sys.argv)>1 else os.path.expanduser('~/c'))+'/'
shutil.rmtree(O,ignore_errors=True);os.makedirs(O+'a')
TIT=['Bienvenida','El eco','El libro','Estrellita','El pulso','DO, RE y MI','Hora del lápiz','Mozart','El final','El cierre']
HJ=open(C+'escena-1-1-7/hoja.js').read()
def r(s,a,b,n=1):
  if s.count(a)!=n:raise SystemExit(f'escena {N}: {s.count(a)} veces: {a[:90]}')
  return s.replace(a,b)
for N in range(1,11):
  D=f'{C}escena-1-1-{N}/';s=open(D+'index.html').read()
  # los dibujos se comparten: mismo nombre, mismo archivo
  for f in os.listdir(D+'a'):
    o=O+'a/'+f
    if os.path.exists(o) and not filecmp.cmp(o,D+'a/'+f,False):raise SystemExit(f'{f} cambia en la escena {N}')
    shutil.copy(D+'a/'+f,o)
  css=re.search(r'<style>(.*?)</style>',s,re.S)[1];html=re.search(r'<body>(.*?)<script src=',s,re.S)[1];js=s[s.rindex('<script>')+8:s.rindex('</script>')]
  css=r(css,':root{',':host{');css=re.sub(r'html,body\{margin:0;height:100%;',':host{',css,count=1)
  css+='\n#barra{display:none!important}#marco{bottom:0!important}'
  js=js.replace("'use strict';",'',1)
  js=js.replace('document.querySelector','R.querySelector').replace('document.getAnimations','R.getAnimations')
  js=js.replace('addEventListener(\'keydown\'',"C.oye('keydown'").replace('addEventListener(\'keyup\'',"C.oye('keyup'")
  js=r(js,"addEventListener('blur'","C.oye('blur'");js=r(js,"addEventListener('resize'","C.siempre('resize'")
  js=js.replace('setInterval(','C.cada(');js=r(js,'requestAnimationFrame(cuadro)','C.raf(cuadro)')
  js=r(js,'ac=new (window.AudioContext||webkitAudioContext)()','ac=C.ac()')
  js=r(js,'fin.connect(ac.destination)','fin.connect(C.salida())')
  js=r(js,'Object.entries(AUDIO)',f'Object.entries(CLASE.audio[{N}])')
  js,k=re.subn(r'if\(navigator\.requestMIDIAccess\).*',"C.midi=(n,v)=>{if(mirar)return;if(v){if(viv[n])sube(n);baja(n,.06+.94*(v/127)**.9)}else sube(n)};",js);assert k==1
  js,k=re.subn(r"act=-1;pinta\(\);\$\('#tapa h1'\).*?classList\.remove\('no'\)",'act=-1;C.sigue()',js);assert k==1,N
  js,k=re.subn(r'window\.__e=(\{.*\});',r'C.e=\1;',js);assert k==1
  q='quien=q;' if 'let quien' in js else ''
  js+=f"\nC.elige=(q,m)=>{{{q}mirar=m}};C.corre=corre;C.pausa=()=>bP.click();C.carga=()=>listo||(listo=cargarAudio());C.calla=()=>{{vuelta++;pedido++;for(const s of fuentes)try{{s.stop()}}catch(e){{}}}};C.n=MOM.length;"
  if N==7:
    js=r(js,"nino:'Sarah'","nino:C.quien==='david'?'David':'Sarah'")
    js=re.sub(r"^'use strict';",'',HJ)+js
  au=open(D+'audio.js').read();au=au[au.index('{'):au.rindex('}')+1]
  html=r(html,'<div id="tapa">','<div id="tapa" class="no">')
  html=html.replace('<a href="hoja.html">Ver e imprimir la hoja</a>','')
  open(f'{O}e{N}.js','w').write(f"CLASE.audio[{N}]={au};\nCLASE.escena[{N}]={{css:{json.dumps(css,ensure_ascii=False)},html:{json.dumps(html,ensure_ascii=False)},pon(R,C){{'use strict';\n{js}\n}}}};\n")
open(O+'hoja.js','w').write(HJ)
open(O+'hoja.html','w').write(open(C+'escena-1-1-7/hoja.html').read().replace('Volver a la escena','Volver a la clase'))
open(O+'index.html','w').write(open(C+'clase-1-1/cascara.html').read().replace('/*TITULOS*/',json.dumps(TIT,ensure_ascii=False)))
F=[(os.path.relpath(os.path.join(d,f),O)) for d,_,fs in os.walk(O) for f in fs]
json.dump([{'as':f,'path':O+f} for f in sorted(F)],open('/tmp/clase-1-1-lista.json','w'))
print(len(F),'archivos',sum(os.path.getsize(O+f) for f in F)//1024,'KB')
