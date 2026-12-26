#!/usr/bin/env python3
"""Arma Mi Piano: la entrada, el cuaderno y las clases en una sola página que se abre con index.html.
- La 1.1 sale de sus diez escenas aprobadas (clase-1-1/armar.py), con el registro de notas añadido desde afuera.
- Las demás clases son un archivo c-<clase>.js. Este programa busca qué sonidos nombra cada una y hace su paquete.
Uso: python3 armar.py [carpeta de salida]   (por defecto ~/mp)"""
import base64,glob,io,json,os,re,shutil,subprocess,sys
from PIL import Image
AQ=os.path.dirname(os.path.abspath(__file__))+'/';C=os.path.dirname(AQ[:-1])+'/';RAIZ=os.path.dirname(C[:-1])
O=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.expanduser('~/mp'))+'/';TMP='/tmp/mi-piano-armar/';os.makedirs(TMP,exist_ok=True)
subprocess.run([sys.executable,C+'clase-1-1/armar.py',O],check=True)
def cambia(s,a,b,n=1,de=''):
  if s.count(a)!=n:raise SystemExit(f'{de}: {s.count(a)} veces: {a[:80]}')
  return s.replace(a,b)
# ---------- 1.1: el registro, sin tocar las escenas ----------
ECO="const e=seq[got.length][0];"
for N in range(1,11):
  p=f'{O}e{N}.js';s=open(p).read()
  s,k=re.subn(r'(function baja\(n,v=\.85\)\{.*?if\(oye\)oye\([^)]*\(\)(?:,v)?\))\}',r'\1;C.libre(n)}',s);assert k==1,('baja',N,k)
  s,k=re.subn(r'(function sube\(n\)\{.*?delete viv\[n\];)',r'\1C.suelta(n);',s);assert k==1,('sube',N,k)
  if N in(2,6):s=cambia(s,ECO,ECO+f"C.reg({{ped:e,n,luz:M_pide(e),tipo:'eco',ej:'eco-'+seq.map(x=>x[0]).join('.'),guia:'eco',intento:vez+1,avanza:!(guia||S.pista)}});",de=f'e{N}')
  if N in(4,8,9):s=cambia(s,"if(i>=M.length)return;if(n!==M[i][0])",f"if(i>=M.length)return;C.reg({{ped:M[i][0],n,luz:M_pide(M[i][0]),tipo:'{'duo' if N==8 else 'obra'}',ej:'estrellita',hab:'estrellita',guia:'{'partitura' if N==9 else 'tecla'}'}});if(n!==M[i][0])",de=f'e{N}')
  if N==9:
    s,k=re.subn(r'(if\(m<0\)\{S\.fallos\+\+;return\})',r"\1C.reg({ped:n,n,luz:M_pide(n),tipo:'obra',ej:'estrellita-pulso',hab:'estrellita-pulso',guia:'partitura'});",s);assert k==1
  if N==5:
    s=cambia(s,"if(c>=n)return;const b=(t-lag()-t0)/per,q=Math.round(b);","if(c>=n)return;const b=(t-lag()-t0)/per,q=Math.round(b);C.reg({ped:'cualquier',n:nt,tipo:'pulso',ej:'pulso-'+bpm+(canto?'-canto':''),hab:'pulso',guia:'voz',desfase:Math.round((b-q)*per*1000),ok:Math.abs(b-q)<=.25&&q!==ult&&q>=0,avanza:true});",de='e5')
    s=cambia(s,"oye=(n,t)=>{ult=t;if(n===MEL[i])","oye=(n,t)=>{ult=t;if(i<4)C.reg({ped:MEL[i],n,luz:M_pide(MEL[i]),tipo:'melodia',ej:'hoja-suya',guia:'tecla'});if(n===MEL[i])",de='e5')
    s=cambia(s,"const x=(t-lag()-t0)/per-4,q=Math.round(x);","const x=(t-lag()-t0)/per-4,q=Math.round(x);if(q>=0&&q<4&&!ok[q])C.reg({ped:MEL[q],n,luz:M_pide(MEL[q]),tipo:'melodia',ej:'hoja-tempo-'+bpm,hab:'pulso',guia:'tecla',desfase:Math.round((x-q)*per*1000)});",de='e5')
  if N==6:
    s=cambia(s,"busca(ok,pistas,muestra,espera)]);return z}","busca(ok,pistas,muestra,espera,voz)]);return z}",de='e6')
    s=cambia(s,"async function busca(ok,pistas,muestra,espera){","async function busca(ok,pistas,muestra,espera,voz){const ped={busca:'grupo:2',casa:pistas[0][1][0],otro:'cualquier:DO',vecina:62,ymi:64}[voz];",de='e6')
    s=cambia(s,"oye=n=>{if(ya)return;const z=ok(n);","oye=n=>{if(ya)return;C.reg({ped,n,luz:M_pide(n),tipo:'busca',ej:'busca-'+voz,hab:{casa:'nota-do',otro:'nota-do',vecina:'nota-re',ymi:'nota-mi'}[voz]||'grupo-2',guia:'voz',...(voz==='busca'?{ok:[1,3].includes(n%12)}:{})});const z=ok(n);",de='e6')
  # la carita del letrero y los personajes, sin parpadeo
  s=re.sub(r"\$\('#cart i'\)\.style\.backgroundImage=(`[^`]*`|u)",r"CARA($('#cart i'),\1)",s);assert "#cart i').style.backgroundImage" not in s,N
  if N==9:s=cambia(s,"$('#g'+q).style.backgroundImage=u","CARA($('#g'+q),u)",de='e9')
  s=s.replace('const i=new Image;i.src',"const i=new Image;i.decoding='sync';i.src")
  if N in(2,4,5,6,8,9):s=cambia(s,'pon(R,C){',"pon(R,C){const M_pide=n=>{return!!(tec[n]&&tec[n].classList.contains('pide'))};",de=f'e{N}')
  open(p,'w').write(s)
# ---------- dibujos ----------
def copia(src,nombre,ancho=None,q=86):
  d=f'{O}a/{nombre}.webp'
  if ancho is None:shutil.copy(src,d);return
  i=Image.open(src);i=i.convert('RGBA')if i.mode in('P','LA')else i
  if i.width>ancho:i=i.resize((ancho,round(i.height*ancho/i.width)),Image.LANCZOS)
  i.save(d,quality=q,method=6)
for f in glob.glob(AQ+'a/*.webp'):copia(f,os.path.basename(f)[:-5])
shutil.copy(O+'a/puerta.webp',O+'a/puerta-abierta.webp')
for q in('sarah','david'):
  for n in[f'piano-{i}'for i in range(1,9)]+['saluda','celebra']:copia(f'{C}clase-1-diseno/cuadros-academia/{q}/{n}-cerrada.webp',f'{q}-{n}',1000)
subprocess.run([sys.executable,AQ+'portada.py',O+'a'],check=True)
# ---------- sonidos ----------
def b64(p):return base64.b64encode(open(p,'rb').read()).decode()
def escena(n):
  s=open(f'{C}escena-1-1-{n}/audio.js').read();return json.loads(s[s.index('{'):s.rindex('}')+1])
def textos(n):
  s=open(f'{C}escena-1-1-{n}/index.html').read();m=re.search(r'const TX=(\{.*?\});',s)
  return json.loads(subprocess.run(['node','-e',f'console.log(JSON.stringify({m[1]}))'],capture_output=True,text=True,check=True).stdout)if m else{}
SON,TX={},{}
for n in(8,10,9,7,6,5,2,1):# manda la última: los saludos de la 1.1.1 son los de Bach
  t=textos(n);pre='mz-'if n==8 else''
  for k,v in escena(n).items():
    if k in('pad','noche','ambiente'):continue
    kk=k if re.fullmatch(r'p\d\d',k)else pre+k;SON[kk]=v
    if k in t:TX[kk]=t[k]
# el piano pasito: Salamander Grand Piano (Alexander Holm, CC BY 3.0), capa 4 de 16
for f in glob.glob(AQ+'piano-suave/q*.mp3'):SON[os.path.basename(f)[:-4]]=b64(f)
for f in glob.glob(AQ+'voces/*.mp3'):SON[os.path.basename(f)[:-4]]=b64(f)
TX.update(json.load(open(AQ+'textos.json')))
PADS=json.load(open(C+'pads/pads.json'))
for k in PADS:SON['pad-'+k]=b64(f'{C}pads/{k}.mp3')
inv=TMP+'invencion.mp3'
if not os.path.exists(inv):
  m=subprocess.run(['git','-C',RAIZ,'show','origin/main:clase/musica/portada-bwv772-interpretada.mp3'],capture_output=True,check=True).stdout;open(TMP+'o.mp3','wb').write(m)
  subprocess.run(['ffmpeg','-v','error','-y','-i',TMP+'o.mp3','-ac','1','-b:a','96k',inv],check=True)
SON['invencion']=b64(inv)
# todas las voces a la misma sonoridad: se mide solo donde hay voz
def fuerza(b):
  import array,hashlib,math
  k=TMP+'f-'+hashlib.md5(b.encode()).hexdigest()+'.json'# medir es lento: cada voz se mide una sola vez
  if os.path.exists(k):return json.load(open(k))
  r=subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-ac','1','-ar','16000','-f','s16le','-'],input=base64.b64decode(b),capture_output=True,check=True).stdout
  a=array.array('h',r);v=[math.sqrt(sum(x*x for x in a[i:i+800])/800)/32768 for i in range(0,len(a)-800,800)];m=max(v);v=[x for x in v if x>m*.2];z=math.sqrt(sum(x*x for x in v)/len(v)),max(abs(x)for x in a)/32768;json.dump(z,open(k,'w'));return z
# ---------- un paquete por clase, y lo común aparte ----------
SIEMPRE={'1-7':['G-pdo','G-pre','G-pmi','P-tfa','P-tsol','T-tla','H-do','H-re','H-mi','P-nfa','P-nsol','T-nla'],'1-8':['G-pdo','G-pre','G-pmi','P-tfa','P-tsol','T-tla','H-do','H-re','H-mi','P-nfa','P-nsol','T-nla','ti-60','ti-64','ti-67'],'1-9':['G-pdo','G-pre','G-pmi','P-tfa','P-tsol','T-tla','H-do','H-re','H-mi','P-nfa','P-nsol','T-nla','mz-hola-s','mz-hola-d'],'1-10':['G-pdo','G-pre','G-pmi','P-tfa','P-tsol','T-tla','H-do','H-re','H-mi','P-nfa','P-nsol','T-nla'],'base':['hola-s','hola-d','bravo-s','bravo-d','pronto-s','pronto-d','t1','t2'],'1-2':['mz-hola-s','mz-hola-d','G-pdo','G-pre','G-pmi','H-do','H-re','H-mi',*[f'{t}-{n}'for t in('tan','taan')for n in(60,62,64)],'C-todavia'],'0-2':[f'ti-{n}'for n in(60,62,64,65,67,69,71,72)],'0-3':['ti-60','ti-62','ti-64'],'0-4':['ti-60','ti-62','ti-64','ti-67'],'0-5':['ti-60','ti-62','ti-64','ti-65','ti-67'],'1-5':['I-essol','G-pdo','G-pre','G-pmi','P-tfa','P-tsol','H-do','H-re','H-mi','P-nfa','P-nsol'],'1-6':['G-pdo','G-pre','G-pmi','P-tfa','P-tsol','H-do','H-re','H-mi','P-nfa','P-nsol'],'1-4':['I-esdo','mz-hola-s','mz-hola-d','G-pdo','G-pre','G-pmi','H-do','H-re','H-mi'],'1-3':['I-esmi','G-pdo','G-pre','G-pmi','H-do','H-re','H-mi']}
def nombra(f):
  s=open(AQ+f).read();return{k for k in re.findall(r"'([\w-]+)'",s)if k in SON}
usa={'inicio':nombra('inicio.js'),**{f[2:-3]:nombra(f)for f in sorted(os.path.basename(x)for x in glob.glob(AQ+'c-*.js'))}}
base=nombra('ejercicios.js')|nombra('juegos.js')|nombra('motor.js')|set(SIEMPRE['base'])|{k for k in SON if re.fullmatch(r'[pq]\d\d',k)}
for p in usa:usa[p]|=set(SIEMPRE.get(p,[]))
todas=[k for p in usa for k in usa[p]];base|={k for k in todas if todas.count(k)>1 and not k.startswith('pad-')}
gan={}
for p,ks in{'base':base,**{p:usa[p]-base for p in usa}}.items():
  for k in ks:
    if k in TX and k not in gan:
      f,pk=fuerza(SON[k]);gan[k]=round(max(.6,min(1.9,.14/f,1.25/pk)),2)
  open(f'{O}au-{p}.js','w').write(f'AUDIO[{json.dumps(p)}]='+json.dumps({k:SON[k]for k in sorted(ks)})+';\n');print(p,len(ks),'sonidos',os.path.getsize(f'{O}au-{p}.js')//1024,'KB')
en=base.union(*usa.values());falta=[k for k in TX if k in en and k not in SON];assert not falta,falta
open(O+'voces.js','w').write('Object.assign(M.TX,'+json.dumps({k:TX[k]for k in sorted(en)if k in TX},ensure_ascii=False)+');\nObject.assign(M.GAN,'+json.dumps(gan)+');\n')
# ---------- el código ----------
for f in[os.path.basename(x)for x in glob.glob(AQ+'*.js')+glob.glob(AQ+'*.css')]:shutil.copy(AQ+f,O+f)
shutil.copy(AQ+'imprimir.html',O)
for f in glob.glob(AQ+'app/*'):shutil.copy(f,O)# ícono y ficha para instalarla
open(O+'index.html','w').write(cambia(open(AQ+'index.html').read(),'/*PADS*/',json.dumps({'pad-'+k:v['vuelta']for k,v in PADS.items()})))
for f in glob.glob(O+'*.js'):
  r=subprocess.run(['node','--check',f],capture_output=True,text=True)
  if r.returncode:raise SystemExit(f+' '+r.stderr[-300:])
# ---------- la huella de cada archivo, para que nunca salga uno viejo guardado ----------
import hashlib
hu={os.path.relpath(f,O):hashlib.sha1(open(f,'rb').read()).hexdigest()[:8]for f in glob.glob(O+'*.js')+glob.glob(O+'*.css')+glob.glob(O+'a/*')if not f.endswith('/sw.js')}
h=cambia(open(O+'index.html').read(),'/*HUELLA*/{}',json.dumps(hu,separators=(',',':')))
h=re.sub(r'(src|href)="([\w./-]+)"',lambda m:f'{m[1]}="{m[2]}?h={hu[m[2]]}"'if m[2]in hu else m[0],h);open(O+'index.html','w').write(h)
F=sorted(os.path.relpath(os.path.join(d,f),O)for d,_,fs in os.walk(O)for f in fs)
json.dump([{'as':f,'path':O+f}for f in F],open('/tmp/mi-piano-lista.json','w'))
# todo dibujo que el código nombra tiene que existir
for f in glob.glob(AQ+'*.js')+[AQ+'index.html',AQ+'motor.css']:
  for a in re.findall(r'a/([\w-]+)\.webp',open(f).read()):
    if not os.path.exists(f'{O}a/{a}.webp'):print('FALTA dibujo',a,'en',os.path.basename(f))
print(len(F),'archivos',sum(os.path.getsize(O+f)for f in F)//1048576,'MB; voces sin usar:',sorted(k for k in SON if re.match(r'[A-G]-',k)and k not in en))
