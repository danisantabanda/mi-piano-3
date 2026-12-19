'use strict';
// =====================================================================
//  MODO RECORRIDO (demo): ver TODAS las clases solas, de la primera a la última.
//  Se abre con clase/?recorrido=1  (opciones: &ninos=sarah,david  &vel=4  &desde=sarah:l2)
//  Un niño simulado «bueno» toca por Entrada.bytes (como un piano MIDI) y la clase avanza sola.
//  Nada se guarda: ni el avance ni el historial de los niños de verdad (G.efimero).
//  Barra de control abajo a la izquierda: lección anterior / siguiente, ir a una lección, velocidad, salir.
// =====================================================================
const Recorrido = {
  activo: false, cola: [], i: 0, dest: null, vel: 1, hud: null,
  NOMB: { sarah: 'Sarah', david: 'David' },
  // la lista de lecciones: para cada niño, su secuencia (las que existen en LECCIONES)
  armar() {
    const ninos = (Q.get('ninos') || 'david,sarah').split(',').filter(n => G.d.ninos[n]), cola = [];
    ninos.forEach(n => secuenciaDe(n).filter(t => LECCIONES[t]).forEach((t, k) => cola.push({ n, tipo: t, k })));
    return cola;
  },
  // deja al niño como si ya hubiera hecho todo lo anterior a esta lección (y nada más)
  preparar(it) {
    const k = G.d.ninos[it.n], seq = secuenciaDe(it.n); k.hechas = seq.slice(0, seq.indexOf(it.tipo)).map(id => ({ id, fecha: '2027-01-25' })); k.parcial = null; k.ultima = null; k.cierreAmable = null;
    Object.keys(k.conoce).forEach(x => { k.conoce[x] = it.k > 0; });
    Sim.tipo = 'bueno'; Sim.quien = it.n; Sim.activo = true; Sim.sig = ''; Sim.qn = 0; Sim.pn = 0; Sim.serieR = Sim.serieT = -1;
  },
  nombre(it) { const t = (Fabrica.DATOS[it.tipo] || {}).titulo || ''; return Recorrido.NOMB[it.n] + ' · ' + (t || it.tipo); },
  // ---------- la barra ----------
  ui() {
    const st = document.createElement('style'); st.textContent = `
#rec-barra{position:fixed;left:10px;bottom:10px;z-index:99999;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 20px);flex-wrap:wrap;padding:8px 12px;border-radius:16px;background:rgba(255,253,243,.94);border:3px solid #c9971a;box-shadow:0 6px 18px rgba(0,0,0,.4);font:600 15px Andika,sans-serif;color:#2c1a0c;opacity:.55;transition:opacity .25s}
#rec-barra:hover,#rec-barra:focus-within,#rec-barra.abierta{opacity:1}
#rec-barra b{color:#1d3a8a}#rec-barra .tit{font:700 italic 17px 'Cormorant Garamond',serif;color:#1d3a8a;margin-right:2px}
#rec-barra button,#rec-barra select{font:700 15px Andika,sans-serif;color:#fffdf3;background:#1d3a8a;border:0;border-radius:11px;padding:7px 12px;cursor:pointer;min-height:36px}
#rec-barra button:hover{background:#2a4fb5}#rec-barra select{color:#1d3a8a;background:#fff;border:2px solid #1d3a8a;max-width:230px}
#rec-barra .sal{background:#8a2b1d}#rec-barra .info{min-width:96px;text-align:center}
#rec-inicio{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;background:rgba(30,18,6,.72)}
#rec-inicio .c{width:min(640px,88vw);text-align:center;background:#fffdf3;border:5px solid #c9971a;border-radius:22px;padding:28px 32px;box-shadow:0 12px 28px rgba(0,0,0,.5);font:600 20px/1.4 Andika,sans-serif;color:#2c1a0c}
#rec-inicio h1{margin:0 0 6px;font:700 italic 46px/1.1 'Cormorant Garamond',serif;color:#1d3a8a}
#rec-inicio button{margin-top:16px;font:700 24px Andika,sans-serif;color:#fffdf3;background:#1d3a8a;border:0;border-radius:16px;padding:12px 30px;cursor:pointer}`;
    document.head.appendChild(st);
    const b = document.createElement('div'); b.id = 'rec-barra'; b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('keydown', e => e.stopPropagation());
    b.innerHTML = '<span class="tit">Modo recorrido</span><button data-a="ant" title="Lección anterior">⏮</button><span class="info"></span><button data-a="sig" title="Saltar a la lección siguiente">⏭</button><select title="Ir a una lección"></select><button data-a="vel" title="Velocidad"></button><button data-a="voz" style="display:none;background:#8a2b1d"></button><button class="sal" data-a="salir">Salir</button>';
    document.body.appendChild(b); Recorrido.hud = b; const sel = b.querySelector('select');
    sel.innerHTML = Recorrido.cola.map((it, j) => '<option value="' + j + '">' + (j + 1) + '. ' + Recorrido.nombre(it) + '</option>').join('');
    sel.addEventListener('change', () => Recorrido.ir(+sel.value));
    b.addEventListener('click', e => { const a = e.target.dataset && e.target.dataset.a; if (!a) return; if (a === 'ant') Recorrido.ir(Recorrido.i - 1); else if (a === 'sig') Recorrido.ir(Recorrido.i + 1); else if (a === 'vel') Recorrido.cambiarVel(); else if (a === 'voz') Recorrido.activarVoces(); else if (a === 'salir') { location.href = location.pathname; } });
    Recorrido.cambiarVel(true);
  },
  cambiarVel(inicial) { const op = [1, 2, 4, 8], j = op.indexOf(Recorrido.vel); if (!inicial) Recorrido.vel = op[(j + 1) % op.length]; T.vel = Recorrido.vel; Recorrido.hud.querySelector('[data-a=vel]').textContent = '× ' + Recorrido.vel + ' ⏩'; },
  // si el navegador bloquea las voces (iPad/Safari exigen un toque), se avisa en la barra y un toque las vuelve a activar
  vigilarVoces() {
    const bt = Recorrido.hud.querySelector('[data-a=voz]'); let ult = 0;
    setInterval(() => { const n = Voz.falla || 0; if (n > ult) { const e = (C.log || []).filter(x => x.tipo === 'voz-falla').pop(); bt.style.display = ''; bt.textContent = '🔇 Voces sin sonido · toca aquí' + (e && e.err ? ' (' + e.err + ')' : ''); Recorrido.hud.classList.add('abierta'); } ult = n; }, 800);
  },
  activarVoces() {
    try { KitSonido.reanudar(); } catch (e) { }
<<<<<<< HEAD
    try { const a = new Audio('voces/b-gen-001.' + Voz.ext); a.volume = 0; a.play().then(() => { a.pause(); }).catch(() => { }); } catch (e) { }
=======
    try { const a = new Audio('voces/b-gen-001.ogg'); a.volume = 0; a.play().then(() => { a.pause(); }).catch(() => { }); } catch (e) { }
>>>>>>> origin/main
    Voz.falla = 0; const bt = Recorrido.hud.querySelector('[data-a=voz]'); bt.style.display = 'none'; Recorrido.hud.classList.remove('abierta');
  },
  marcar() { const b = Recorrido.hud; b.querySelector('.info').innerHTML = 'Lección <b>' + (Recorrido.i + 1) + '</b> de ' + Recorrido.cola.length; b.querySelector('select').value = String(Recorrido.i); },
  // saltar a otra lección: corta la actual con «terminar» y el bucle sigue en la pedida
  ir(j) {
    j = Math.max(0, Math.min(Recorrido.cola.length - 1, j)); Recorrido.dest = j;
    if (C.pausa) { try { Pausa.seguir(); } catch (e) { } }
    if (C.clase && C.clase.enMomento) { C.accion = 'terminar'; M.cancelar(); }
  },
  carta(html, botones) { return new Promise(res => { const d = document.createElement('div'); d.id = 'rec-inicio'; d.innerHTML = '<div class="c">' + html + '<br>' + botones.map(x => '<button>' + x + '</button>').join(' ') + '</div>'; document.body.appendChild(d); d.querySelectorAll('button').forEach((bt, j) => bt.addEventListener('click', () => { d.remove(); res(j); })); }); },
  nombres() { return [...new Set(Recorrido.cola.map(x => Recorrido.NOMB[x.n]))].join(' y '); },
  async correr() {
    Recorrido.activo = true; G.efimero = true; Recorrido.cola = Recorrido.armar(); if (!Recorrido.cola.length) return;
    const desde = Q.get('desde'); if (desde) { const p = desde.split(':'), n = p.length > 1 ? p[0] : null, t = p[p.length - 1], j = Recorrido.cola.findIndex(x => (!n || x.n === n) && x.tipo === t); if (j >= 0) Recorrido.i = j; }
    Recorrido.vel = Math.max(1, +Q.get('vel') || 1); C.pantalla = 'logo'; V.fondo('rincon-dia'); V.limpiarPj(); V.kb.mostrar(true, { lo: 48, hi: 72 }); V.kb.mostrar(false); V.bach(null);
    Recorrido.ui();
    await Recorrido.carta('<h1>Modo recorrido</h1>Verás todas las clases de ' + Recorrido.nombres() + ' una tras otra, con un niño que toca solo.<br><small>' + Recorrido.cola.length + ' lecciones · en la barra de abajo puedes saltar, volver, acelerar o salir.</small>', ['Empezar']);
    A.iniciar(); try { Salida.iniciar(); } catch (e) { }
    Recorrido.activarVoces(); Recorrido.vigilarVoces();
    Recorrido.hud.classList.add('abierta'); setTimeout(() => Recorrido.hud.classList.remove('abierta'), 6000);
    while (Recorrido.i < Recorrido.cola.length) {
      const it = Recorrido.cola[Recorrido.i]; Recorrido.marcar(); Recorrido.dest = null; Recorrido.preparar(it); T.vel = Recorrido.vel;
      V.pantalla('quien', false); V.pantalla('portada', false); V.pantalla('logo', false); V.pantalla('cuaderno', false); V.oscuro(false); V.vela(false); { const pr = document.getElementById('premio'); if (pr) pr.remove(); }
      lg('recorrido', { n: it.n, tipo: it.tipo, i: Recorrido.i });
      try { await Clase.correr(it.n, it.tipo, {}); } catch (e) { if (e !== CANCELA) console.error(e); }
      V.pantalla('cuaderno', false); V.oscuro(false); V.vela(false);
      if (Recorrido.dest != null) Recorrido.i = Recorrido.dest; else Recorrido.i++;
    }
    const r = await Recorrido.carta('<h1>¡Recorrido completo!</h1>Se vieron las ' + Recorrido.cola.length + ' lecciones.', ['Volver al inicio', 'Repetir']);
    location.href = r === 0 ? location.pathname : location.href;
  },
};
