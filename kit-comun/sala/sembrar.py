#!/usr/bin/env python3
"""Arma las fichas iniciales de la Sala (un .json por capítulo). Uso: sembrar.py <carpeta> <index.html del Cuaderno de comentarios>"""
import json,re,sys,os
sal,cua=sys.argv[1:3];os.makedirs(sal,exist_ok=True)
raw=re.search(r'const LEC=(\[.*?\n\]);',open(cua).read(),re.S).group(1)
LEC=json.loads(raw)
APP='https://app.ecofamiliar.org/pruebas/mi-piano-nuevo/';CUA='https://claude.ai/artifact/BmmAnNvxWsUZSNk4byy7f1'
O={'0.1':('Descubrir el teclado siguiendo la luz y sentir un pulso con Tic.',['pulso','imitar']),
'0.2':('Distinguir arriba y abajo: agudo y grave.',['agudo y grave','imitar','cantar']),
'0.3':('Reconocer los grupos de dos y de tres teclas negras.',['grupos de negras','teclas vecinas','esperar']),
'0.4':('Tocar fuerte y suave a propósito.',['fuerte y suave','imitar']),
'0.5':('Encontrar un DO sin que la luz ayude.',['encontrar DO','tres notas seguidas']),
'1.1':('Sentir el pulso y conocer DO, RE y MI en el pentagrama.',['pulso','DO RE MI','la negra']),
'1.2':('Sostener el sonido largo: la blanca.',['la blanca','leer DO RE MI']),
'1.3':('Respetar el silencio y leerlo.',['el silencio','DO RE MI sin ayuda']),
'1.4':('Tocar y leer de DO a SOL con los cinco dedos.',['FA y SOL','cinco dedos']),
'1.5':('Reconocer el DO del medio y leer patrones de ritmo.',['DO del medio','patrones de ritmo','octavas']),
'1.6':('Ver si la melodía camina, salta o se repite.',['paso y salto','leer']),
'1.7':('Estirar la mano hasta LA, y leerla.',['LA','estirar la mano']),
'1.8':('Sacar una frase de oído y tocar de memoria.',['oído','memoria']),
'1.9':('Leer un renglón entero de cuatro compases.',['un renglón','la frase']),
'1.10':('Leer una página completa: ida y vuelta.',['una página','forma ABA'])}
APR={'0.1','1.1','1.2','1.3'}
def pon(d):json.dump(d,open(f"{sal}/{d['materia']}-{d['num'].replace('.','-')}.json",'w'),ensure_ascii=False,indent=1)
for l in LEC:
  n=l['id'];d=dict(materia='piano',num=n,tit=l['tit'],objetivo=O[n][0],habilidades=O[n][1],min=None,estado='lista',version='v1',guardian={'si':True},url=APP+'#'+n+'-1',cuaderno=CUA+'#leccion-'+n.replace('.','-'),aprobada=n in APR,
    secciones=[{'tit':c,'url':f'{APP}#{n}-{i+1}'} for i,c in enumerate(l['caps'])],cambios=[]);pon(d)
pon(dict(materia='guitarra',num='1.1',tit='El oso y el grillo',objetivo='Acompañar una canción completa con cuerdas al aire: la gruesa y la delgada.',habilidades=['grave y agudo','acariciar las cuerdas','apagar con la mano'],min=15,estado='lista',version='v1',guardian={'si':True,'fecha':'26 de diciembre','nota':'Listo para que lo veas tú, todavía no para los niños. No tiene voces y no se ha probado con una guitarra real.'},url='https://app.ecofamiliar.org/pruebas/mi-guitarra/',secciones=[],cambios=[]))
for m,n,t in [('ciencias','0.1','Primer capítulo del Preludio'),('ciencias','1.1','Primer capítulo del nivel 1'),('numeros','0.1','Primer capítulo del Preludio'),('numeros','1.1','Primer capítulo del nivel 1')]:
  pon(dict(materia=m,num=n,tit=t,objetivo='El equipo está estudiando lo que ya existe para proponerlo.',habilidades=[],min=None,estado='propuesta',version='',guardian={'si':False},secciones=[],cambios=[]))
