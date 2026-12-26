#!/usr/bin/env python3
"""Arma Mi Guitarra en una carpeta que se abre con index.html.
El motor, los fondos, a Tic y las voces los toma de Mi Piano vivo (rama de Diseño), sin copiarlos a este repo ni cambiarlos.
Uso: armar.py <salida> [ref de Mi Piano]   (por defecto origin/claude/project-thread-sjn5gw)"""
import base64,glob,hashlib,io,json,os,re,shutil,subprocess,sys,tarfile
AQ=os.path.dirname(os.path.abspath(__file__))+'/';R=os.path.dirname(os.path.dirname(AQ[:-1]))
O=os.path.abspath(sys.argv[1])+'/';REF=sys.argv[2]if len(sys.argv)>2 else'origin/claude/project-thread-sjn5gw'
FONDOS=['casita-tarde','casita-tarde-blur','salita-blur','logo-m'];VOCES=['F-soytic','F-respira','F-otravez','F-caballero','F-amable','J-pronto']
MP='charlas/mi-piano/';CUA='charlas/clase-1-diseno/cuadros-academia/'
def git(*a):return subprocess.run(['git','-C',R,*a],capture_output=True,check=True).stdout
hay=set(git('ls-tree','-r','--name-only',REF,'charlas').decode().split('\n'))
T={'motor.js':MP+'motor.js','motor.css':MP+'motor.css','casa.js':MP+'casa.js','textos':MP+'textos.json','a/pluma.webp':'charlas/escena-1-1-3/a/pluma.webp',**{f'a/{f}.webp':MP+f'a/{f}.webp'for f in FONDOS},**{f'v/{v}':MP+f'voces/{v}.mp3'for v in VOCES}}
for f in hay:
  if re.fullmatch(r'charlas/escena-1-1-9/a/t-[\w-]+\.webp',f):T['a/'+os.path.basename(f)]=f
  if re.fullmatch(MP+r'piano-suave/q\d+\.mp3',f):T['q/'+os.path.basename(f)[:-4]]=f
for q in('sarah','david'):
  for n in('saluda','celebra'):T[f'n/{q}-{n}']=f'{CUA}{q}/{n}-cerrada.webp'
falta=[v for v in T.values()if v not in hay]
if falta:raise SystemExit('Mi Piano ya no tiene: '+', '.join(falta))
tar=tarfile.open(fileobj=io.BytesIO(git('archive',REF,*sorted(set(T.values())))));V={k:tar.extractfile(v).read()for k,v in T.items()}
shutil.rmtree(O+'a',ignore_errors=True);os.makedirs(O+'a')
def pon(f,b):open(O+f,'wb').write(b)
for k,b in V.items():
  if k in('motor.js','motor.css','casa.js')or k.startswith('a/'):pon(k,b)
from PIL import Image
for k,b in V.items():
  if k.startswith('n/'):i=Image.open(io.BytesIO(b)).convert('RGBA');i.resize((1000,round(i.height*1000/i.width)),Image.LANCZOS).save(f'{O}a/{k[2:]}.webp',quality=86,method=6)
# el motor llama «<niño>-piano-1…8» a los cuadros de cada niño tocando: aquí esos cuadros son con guitarra
for f in glob.glob(AQ+'cuadros/*.webp'):shutil.copy(f,O+'a/'+os.path.basename(f).replace('-guitarra-','-piano-'))
b64=lambda b:base64.b64encode(b).decode()
SON={k[2:]:b64(b)for k,b in V.items()if k[:2]in('v/','q/')}
for f in glob.glob(AQ+'sonidos/*.mp3')+glob.glob(AQ+'voces/*.mp3'):SON[os.path.basename(f)[:-4]]=b64(open(f,'rb').read())
for i in range(1,5):SON[f'cu{i}']=b64(git('show',f'HEAD:voces/clase-1/tic/t-gen-00{i}.mp3'))
open(O+'au-g1.js','w').write('AUDIO["g1"]='+json.dumps(SON)+';\n')
tx=json.loads(V['textos']);open(O+'voces.js','w').write('Object.assign(M.TX,'+json.dumps({k:tx[k]for k in VOCES},ensure_ascii=False)+');\n')
for f in glob.glob(AQ+'*.js')+glob.glob(AQ+'*.css')+glob.glob(AQ+'app/*'):shutil.copy(f,O)
shutil.copy(AQ+'CREDITOS.md',O+'creditos.txt')
for f in glob.glob(O+'*.js'):
  r=subprocess.run(['node','--check',f],capture_output=True,text=True)
  if r.returncode:raise SystemExit(f+r.stderr[-300:])
TXG=json.load(open(AQ+'textos-g1.json'));cod=open(AQ+'c-g1.js').read()
sin=[k for k in set(re.findall(r"'(g1-[\w-]+)'",cod))if k not in TXG];assert not sin,('frases sin texto',sin)
hu={os.path.relpath(f,O):hashlib.sha1(open(f,'rb').read()).hexdigest()[:8]for f in glob.glob(O+'*.js')+glob.glob(O+'*.css')+glob.glob(O+'a/*')if not f.endswith('/sw.js')}
h=open(AQ+'index.html').read().replace('/*HUELLA*/{}',json.dumps(hu,separators=(',',':'))).replace('/*TXG*/{}',json.dumps(TXG,ensure_ascii=False))
h=re.sub(r'(src|href)="([\w./-]+)"',lambda m:f'{m[1]}="{m[2]}?h={hu[m[2]]}"'if m[2]in hu else m[0],h);open(O+'index.html','w').write(h)
print('Mi Piano',git('rev-parse','--short',REF).decode().strip(),'·',sum(len(f)for _,_,f in os.walk(O)),'archivos ·',sum(os.path.getsize(os.path.join(d,x))for d,_,f in os.walk(O)for x in f)//1024,'KB · sin voz:',len([k for k in TXG if k not in SON]),'frases')
