"""Junta el mapa del año con los textos y deja la página lista: python3 charlas/brujula/armar.py <carpeta>"""
import json,os,shutil,sys
A=os.path.dirname(os.path.abspath(__file__));H=os.path.join(A,'../../equipo/horizonte');S=sys.argv[1];os.makedirs(S,exist_ok=True)
lee=lambda p:json.load(open(p,encoding='utf-8'))
h=lee(H+'/habilidades.json');d={**lee(A+'/textos.json'),'claves':lee(H+'/niveles.json')['claves'],'areas':h['areas'],'peldanos':h['peldanos'],'universo':lee(A+'/universo.json')}
open(S+'/datos.js','w',encoding='utf-8').write('const DATOS='+json.dumps(d,ensure_ascii=False,indent=0)+';\n')
for f in ('index.html','pagina.js'):shutil.copy(os.path.join(A,f),S)
for f in os.listdir(A+'/a'):shutil.copy(os.path.join(A,'a',f),S)
