S=lambda f:open('/tmp/ver/'+f).read()
CSS=S('fuentes.css')+'''
*{box-sizing:border-box;margin:0}body{width:1600px;height:900px;overflow:hidden;background:#12172a;color:#f3e9d2;font:500 21px/1.35 "Alegreya Sans",sans-serif;position:relative}
h1,h2,h3{font-family:"Cormorant Garamond",serif;font-weight:700;line-height:1.1}i,.it{font-family:"Cormorant Garamond",serif;font-style:italic;font-weight:500}
.or{color:#e0b65a}.hoja{background:#fbf5e6;color:#1b1626;border-radius:6px;box-shadow:0 24px 70px #0009}
svg{display:block;width:100%;height:auto;color:#1b1626}
.b{border:1px solid #c9a24d88;border-radius:10px;padding:10px 18px;color:#f3e9d2;font-size:20px;white-space:nowrap}.b.on{background:#e0b65a;color:#1b1626;border-color:#e0b65a;font-weight:700}
'''
def P(n,css,b,js=''):
  open(f'{n}.html','w').write(f'<!doctype html><html lang="es"><meta charset="utf-8"><title>El Conservatorio</title><style>{CSS}{css}</style><body>{b}<script>{js}</script></body></html>')
# 1 la entrada
P('1-esta-noche','''body{background:url(estudio-noche.webp) center/cover}.v{position:absolute;inset:0;background:linear-gradient(90deg,#0c1122f2 0,#0c1122d9 40%,#0c112200 66%)}
.t{position:absolute;left:90px;top:52px;width:700px}h1{font-size:68px}.q{font-size:27px;margin:12px 0 24px;color:#e9dcc0}
.f{display:grid;grid-template-columns:74px 1fr;gap:4px 22px;padding:9px 0;border-top:1px solid #c9a24d44}.f b{font:700 34px "Cormorant Garamond",serif;color:#e0b65a;text-align:right}.f h3{font-size:28px}.f span{grid-column:2;color:#d8ccb2;font-size:21px}
.p{position:absolute;left:90px;bottom:52px;display:flex;gap:16px}.p .on{padding:14px 34px;font-size:24px}''',
'''<div class="v"></div><div class="t"><h1>Buenas noches, Daniel</h1><p class="q">Ayer quedaste en el compás 9 del Minueto. La mano izquierda ya camina sola.</p>'''+''.join(f'<div class="f"><b>{m}′</b><h3>{a}</h3><span>{b}</span></div>' for m,a,b in [(3,'Preparar las manos','Respirar y cinco dedos, sin mirar el teclado'),(5,'Técnica','SOL mayor, dos manos, ligado y picado'),(10,'Leer','Dos páginas que nunca has visto'),(9,'Repertorio','Minueto en SOL, compases 9 a 12'),(3,'Entender','Por qué el compás 8 respira: la cadencia')])+'''</div><div class="p"><div class="b on">Sentarme al piano</div><div class="b" style="padding:14px 26px;font-size:24px">Abrir la biblioteca</div></div>''')
# 2 estudio
P('2-estudio','''.h{position:absolute;left:70px;top:76px;width:1100px;height:724px;padding:16px 40px}.h svg{height:690px;width:auto;margin:auto}
.c{position:absolute;left:74px;top:20px;display:flex;align-items:baseline;gap:20px}.c h2{font-size:34px}.c span{color:#c8bc9f}
.m{position:absolute;left:1210px;top:76px;width:330px}.m h3{font-size:28px;color:#e0b65a;margin-bottom:6px}.m p{margin-bottom:26px;color:#eadfc6}
.r{position:absolute;left:70px;bottom:24px;display:flex;gap:12px}.z{position:absolute;pointer-events:none;border-radius:8px}
.ba{position:absolute;right:46px;bottom:-14px;width:250px;transform:scaleX(-1)}''',
'''<div class="c"><h2>Minueto en SOL</h2><span>Christian Petzold · del cuaderno de Anna Magdalena Bach</span></div><div class="hoja h">'''+S('min.svg')+'''</div>
<div class="m"><h3>Compases 9 a 12</h3><p>Repites solo este pedazo, a 72. Lo que sigue pesado es el 12: la izquierda corre mientras la derecha salta.</p><h3>Tu nota, del martes</h3><p class="it" style="font-size:25px">«Pensarlo como un bajo de vals, no como notas sueltas».</p><h3>Bach</h3><p>La frase es la misma del comienzo. Busca qué cambia en la izquierda.</p></div><img class="ba" src="b-senala.webp">
<div class="r"><div class="b on">Compases 9–12</div><div class="b">Repetir</div><div class="b">Mano izquierda</div><div class="b">Escuchar una voz</div><div class="b">♩ = 72</div><div class="b">Ayudas</div><div class="b">Grabar</div></div>''',
'''const M=[...document.querySelectorAll('.measure')],H=document.querySelector('.h');const o=H.getBoundingClientRect();
const z=(a,b,s)=>{const r=M.slice(a-1,b).map(m=>[...m.querySelectorAll('.staff')].map(x=>x.getBoundingClientRect())).flat();const l=Math.min(...r.map(x=>x.left)),t=Math.min(...r.map(x=>x.top)),R=Math.max(...r.map(x=>x.right)),B=Math.max(...r.map(x=>x.bottom));const d=document.createElement('div');d.className='z';d.style.cssText=`left:${l-o.left-6}px;top:${t-o.top-8}px;width:${R-l+12}px;height:${B-t+16}px;${s}`;H.append(d)};
z(9,12,'background:#e0b65a30;box-shadow:inset 0 0 0 2px #c9971a');z(12,12,'background:#c9971a2e');''')
# 3 primera vista
P('3-primera-vista','''body{background:#0e1322}.h{position:absolute;left:210px;top:92px;width:1180px;height:690px;padding:22px 46px}.h svg{height:646px;width:auto;margin:auto}
.c{position:absolute;left:0;right:0;top:28px;text-align:center;color:#a99f88;font-size:23px}.k{position:absolute;left:0;right:0;bottom:46px;display:flex;justify-content:center;gap:20px;align-items:center;color:#a99f88}.k u{width:16px;height:16px;border-radius:9px;background:#3a4059}.k u.on{background:#e0b65a;box-shadow:0 0 22px #e0b65a}''',
'''<div class="c">A primera vista. Si se te va una nota, sigue: el pulso no espera.</div><div class="hoja h">'''+S('dia.svg')+'''</div><div class="k"><u></u><u></u><u class="on"></u><u></u></div>''',
'''const M=[...document.querySelectorAll('.measure')];M.slice(0,5).forEach((m,i)=>m.querySelectorAll('.note,.stem,.ledgerLines').forEach(n=>n.style.opacity=i<4?.07:.22))''')
