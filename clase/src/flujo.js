'use strict';
// =====================================================================
//  FLUJO: logo → portada → ¿quién toca hoy? → lección → cierre · panel de papá · arranque
// =====================================================================
const Flujo = { activo: 0 };
const A772 = { x: [], vivo: false };
// ---------- música de la portada: Invención 1 de Bach (BWV 772), datos de Mutopia ----------
const Portada = {
  g: null, base: .55,
  // su propio volumen: más suave que la voz, baja cuando habla Bach y se desvanece al salir
  nodo() { if (!A.listo) return null; const K = KitSonido; if (!Portada.g) { Portada.g = K.contexto().createGain(); Portada.g.gain.value = 0; Portada.g.connect(K.bus('piano').entrada); } return Portada.g; },
  vol(v, tau) { const g = Portada.nodo(); if (!g) return; const t = KitSonido.ahora(); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, tau || .12); },
  duck(si) { A772.duck = !!si; if (A772.vivo) Portada.vol(si ? Portada.base * .45 : Portada.base, si ? .08 : .3); },
  parar() { A772.vivo = false; A772.x.forEach(T.cancelar); A772.x = []; Portada.vol(0, .18); },
  tocar() {
    A772.x.forEach(T.cancelar); A772.x = []; A772.vivo = true; A772.ok = !ritmoAudioBloqueado() || Mus.aMidi(); Portada.vol(Portada.base, .2); const D = MUSICA.bwv772, b = 60 / 74; let t0 = T.vt + .6, fin = 0;
    D.notas.forEach(([n, t, d]) => { A772.x.push(T.enAudio(t0 + t * b, at => {
      if (!A772.vivo || document.hidden) return;
      if (Mus.aMidi()) { Salida.nota(n, 52 * (A772.duck ? .8 : 1), at, d * b * 1.1 + .2); return; } // «Mi piano»: la Invención suena en el piano del niño
      if (ritmoAudioBloqueado()) return; // sin audio todavía: no se acumulan notas, se empieza de nuevo con el primer toque
      const g = Portada.nodo(); if (!g) return; try { KitSonido.instrumentos.piano(g, n, Math.max(at, KitSonido.ahora()), d * b * 1.1 + .2, 52 / 127); } catch (e) { } })); fin = Math.max(fin, t + d); });
    A772.x.push(T.en(t0 + fin * b + 3 - T.vt, () => { if (A772.vivo) Portada.tocar(); }, true));
  },
  // empieza ya en el logo (si el navegador deja); si estaba bloqueado, arranca de nuevo con el primer toque o tecla
  arranca() { if (!A772.vivo) Portada.tocar(); },
  arrancaTrasGesto() { [120, 500, 1100].forEach(ms => setTimeout(() => { if ((C.pantalla === 'logo' || C.pantalla === 'portada') && A772.vivo && !A772.ok && !ritmoAudioBloqueado()) Portada.tocar(); }, ms)); },
};
// al salir de la app (otra app, pantalla apagada) la música se apaga suave; al volver a la portada, empieza de nuevo
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (A772.vivo) { Portada.parar(); A772.volver = true; } try { if (A.listo) setTimeout(() => { if (document.hidden) KitSonido.contexto().suspend(); }, 400); } catch (e) { } }
  else { try { if (A.listo) KitSonido.contexto().resume(); } catch (e) { } if (A772.volver && (C.pantalla === 'portada' || C.pantalla === 'logo')) { A772.volver = false; Portada.tocar(); } else A772.volver = false; }
});
A772.x.push = A772.x.push; // (lista de temporizadores de la portada)
function ritmoAudioBloqueado() { return !(A.listo && KitSonido.contexto().state === 'running'); }
async function mostrarLogo() {
  C.pantalla = 'logo'; const p = V.pantalla('logo', true); p.innerHTML = '<div class="perg"></div><div class="logo"><img class="m" src="arte/logo-m-capital-1k.webp" alt=""><div class="tx"><span class="ip">i&nbsp;Piano</span><span class="sb">El cuaderno de Bach</span></div></div><div class="jsb">JSB</div>';
  V.sello.style.opacity = 0;
  // la música de fondo (Invención 1 de Bach) arranca YA en el logo si el navegador deja; si no, con el primer toque o tecla
  A.iniciar(); try { Salida.iniciar(); } catch (e) { } Portada.arranca(); setTimeout(() => { if (C.pantalla === 'logo' && ritmoAudioBloqueado() && !Mus.aMidi()) V.toque.style.display = 'block'; }, 900);
  // ~4,5 s: la M cae, «i Piano» y el subtítulo se escriben, y al final cae el sello JSB con su golpe
  await dormirG(.3); $('.logo', p).classList.add('ver'); await dormirG(3.1); const j = $('.jsb', p); j.style.left = 'calc(50% + 300px)'; j.style.top = 'calc(50% + 70px)'; j.classList.add('cae'); A.sello(); lg('logo-sello', {}); await dormirG(1.1);
}
// pausas globales (fuera de las clases): el reloj virtual también las mueve
const dormirG = seg => new Promise(res => { T.en(seg, res, true); });
async function mostrarPortada() {
  C.pantalla = 'portada'; V.sello.style.opacity = .9; V.btnPausa.style.display = 'none'; const flujo = ++Flujo.activo;
  V.fondo('portada-salon-hd'); V.bach(null); V.tic(null); V.limpiarPj(); V.tira(0); V.palabras(null);
  const p = V.pantalla('portada', true); p.innerHTML = '<div class="velo"></div><div class="logo ver" style="--s:1"><img class="m" src="arte/logo-m-capital-1k.webp" alt=""><div class="tx"><span class="ip">i&nbsp;Piano</span><span class="sb">El cuaderno de Bach</span></div></div><div class="letrero" style="opacity:0">Toca la nota DO</div>';
  p.style.background = 'transparent'; p.style.zIndex = 5; p.style.opacity = ''; p.style.transition = ''; $('.logo', p).style.transform = 'translateX(-50%) scale(.6)';
  respiran(p);
  V.kb.mostrar(true, { grande: true, lo: 36, hi: 96 }); V.kb.limpiar(); const dos = []; for (let n = 36; n <= 96; n++) if (n % 12 === 0) dos.push(n); V.kb.poner(dos, 'ten'); V.kb.marcaDO(true);
  V.pantalla('logo', false); await dormirG(.9); if (flujo !== Flujo.activo) return;
  $('.letrero', p).style.opacity = ''; $('.letrero', p).style.animationDelay = '0s'; $('.letrero', p).style.opacity = 1;
  A.iniciar(); Portada.arranca(); setTimeout(() => { if (C.pantalla === 'portada' && ritmoAudioBloqueado() && !Mus.aMidi()) V.toque.style.display = 'block'; }, 900); // sigue sin cortes: la música ya sonaba desde el logo
  // esperar el DO: tecla que no es DO → el DO más cercano brilla + b-gen-034; a la 2.ª equivocada, cualquier tecla abre
  let malas = 0, hecho = false, ult = T.vt;
  const dicho = T.en(6, function rep() { if (hecho || C.pantalla !== 'portada') return; fondo(Voz.decir('bach', 'b-gen-033')); T.en(15, rep, true); }, true);
  const r = await new Promise(res => { Esc.libre = e => { if (hecho) return; ult = T.vt; if (e.n % 12 === 0 && !Ctl.esControl(e.n)) { hecho = true; res('do'); } else if (malas >= 1) { hecho = true; res('otra'); } else { malas++; let c = Math.round((e.n - 0) / 12) * 12; c = Math.max(36, Math.min(96, c)); V.kb.pista([V.kb.plegar(c) % 12 === 0 ? c : 60], true); fondo(Voz.decir('bach', 'b-gen-034')); lg('portada-mala', { n: e.n }); } }; });
  Esc.libre = null; T.cancelar(dicho); Portada.parar(); V.toque.style.display = 'none'; { const lt = $('.letrero', p); lt.style.animation = 'none'; lt.style.opacity = 0; } V.kb.pista([]); A.glissando(); lg('portada-do', { r });
  await dormirG(1.4); p.classList.remove('on'); V.kb.limpiar();
}
// los niños «respiran»: una copia de la zona del piano en la portada, con bordes difuminados, que se escala apenas
function respiran(p) {
  p.querySelectorAll('.resp').forEach(x => x.remove()); if (!respiran.enganche) { respiran.enganche = true; addEventListener('resize', () => setTimeout(() => { const pp = V.pantallas.portada; if (pp && C.pantalla === 'portada') respiran(pp); }, 60)); }
  const H = V.H, s = Math.max(1280 / 2752, H / 1536), ox = (1280 - 2752 * s) / 2, oy = (H - 1536 * s) / 2, R = [60, 660, 620, 1450];
  const d = el('div', 'resp', p); d.style.cssText = 'position:absolute;left:' + (R[0] * s + ox) + 'px;top:' + (R[1] * s + oy) + 'px;width:' + ((R[2] - R[0]) * s) + 'px;height:' + ((R[3] - R[1]) * s) + 'px;background:url(arte/portada-salon-hd.webp) -' + (R[0] * s) + 'px -' + (R[1] * s) + 'px/' + (2752 * s) + 'px ' + (1536 * s) + 'px no-repeat;-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 52%,#000 58%,transparent 100%);mask-image:radial-gradient(ellipse 50% 50% at 50% 52%,#000 58%,transparent 100%);transform-origin:40% 90%;animation:resp 4.2s ease-in-out infinite;pointer-events:none';
}

// ---------- ¿Quién toca hoy? ----------
function lecciónSiguiente(n) {
  const k = G.d.ninos[n], seq = n === 'david' ? ['preludio', 'l1'] : ['l1'], hoy = Dia.hoy();
  const hechas = k.hechas.map(h => h.id);
  if (k.ultima === hoy) return { ya: true };
  const s = seq.find(x => !hechas.includes(x)); return s ? { id: s } : { ninguna: true };
}
async function quienToca(post) {
  const flujo = ++Flujo.activo; C.pantalla = 'quien'; C.quien = null; V.fondo('estudio-dia'); V.limpiarPj(); V.tira(0); V.btnPausa.style.display = 'none'; V.palabras(null);
  { const pp = V.pantallas.portada; if (pp) { pp.style.transition = 'none'; pp.style.opacity = 0; pp.classList.remove('on'); } const pc0 = V.pantallas.cuaderno; if (pc0) { pc0.classList.remove('on'); pc0.style.transition = 'opacity .8s'; pc0.style.opacity = 0; setTimeout(() => { if (C.pantalla === 'quien') pc0.innerHTML = ''; }, 900); } }
  const p = V.pantalla('quien', true); p.style.background = 'rgba(30,18,6,.28)'; const hoy = Dia.hoy();
  const sell = n => G.d.ninos[n].ultima === hoy;
  p.innerHTML = ['david', 'sarah'].map((n, i) => '<div class="retr ' + (sell(n) ? 'sell' : '') + '" data-n="' + n + '" style="left:' + (i ? 910 : 70) + 'px"><div class="ov" style="background-image:url(' + SP.ret[n].url + ')"><i></i></div><div class="nom">' + NOMBRES[n] + '</div><div class="cuadcerr"></div><div class="jsb sellado">JSB</div></div>').join('');
  V.kb.mostrar(true, { grande: true, lo: 36, hi: 84 }); V.kb.limpiar(); V.kb.poner([60], 'ten');
  V.bach(null);
  const retr = n => $('.retr[data-n=' + n + ']', p); let elegido = null, ult = T.vt, hecho = false; const venia = n => { const r = retr(n); r.classList.add('venia'); const vw = n === 'david' ? 170 : 200, vx = n === 'david' ? 382 : 710; let sp = SP[n].venia && V.persona(n, 'saluda', vx + vw / 2, vw * SP[n].venia.h / SP[n].venia.w, 176, 30); if (!sp) sp = V.sp('venia', SP[n].venia, vx, 0, vw, { bottom: 176, z: 30, resp: false }); sp.style.transition = 'opacity .5s'; setTimeout(() => { r.classList.remove('venia'); sp.style.opacity = 0; }, 1900 / T.vel + 300); };
  await dormirG(.5); if (flujo !== Flujo.activo) return;
  let ocupado = true; const intro = (async () => { if (post) { await Voz.decir('bach', 'b-gen-004'); if (post.hermanoPendiente) { retr(post.otro).classList.add('brilla'); await Voz.decir('bach', 'b-gen-028'); } } else { await Voz.decir('bach', 'b-gen-001'); await Voz.decir('bach', 'b-gen-002'); } ocupado = false; ult = T.vt; })(); fondo(intro);
  C.arr.quienListo = true;
  const rep = T.en(20, function r() { if (hecho || C.pantalla !== 'quien') return; if (T.vt - ult >= 19.9 && !ocupado) { fondo(Voz.decir('bach', 'b-gen-002')); ult = T.vt; } T.en(5, r, true); }, true);
  const r = await new Promise(res => { Esc.libre = async e => {
    if (hecho) return; ult = T.vt; C.arr.quienListo = true; const lado = e.n < 60 ? 'david' : 'sarah';
    if (elegido === lado) { hecho = true; res(lado); return; }
    elegido = lado; ['david', 'sarah'].forEach(x => retr(x).classList.toggle('atras', x !== lado)); venia(lado); lg('quien-eleccion', { lado }); Voz.parar(); fondo(Voz.decir('bach', 'b-gen-003'));
  }; });
  Esc.libre = null; T.cancelar(rep); Voz.parar(); C.quien = r; C.arr.quienListo = false;
  await bach_(r); return r;
}
async function bach_(r) { await Voz.decir('bach', 'b-gen-035-' + (r === 'david' ? 'd' : 's')); }

// ---------- ya hizo su lección hoy (§1.5): página, oír mi página, dúo libre ----------
async function yaHizo(n) {
  C.pantalla = 'ya-hizo'; V.fondo('sala-tarde'); V.limpiarPj(); V.kb.mostrar(false); V.bach('libro', 'p', 'izq'); const k = G.d.ninos[n], h = k.hechas[k.hechas.length - 1] || { id: 'l1' };
  const P = paginaHTML(h.id, n), pc = V.pantalla('cuaderno', true); pc.style.opacity = ''; pc.style.transition = ''; pc.style.background = 'rgba(14,8,2,.35)'; pc.innerHTML = '<div class="pagina">' + P.html + '</div>'; plumaEn($('#l-hoy'), P.hoy, .1); plumaEn($('#l-prox'), P.prox, .1);
  await Voz.decir('bach', 'b-gen-005'); await Voz.decir('bach', 'b-gen-036'); await Voz.decir('bach', 'b-gen-030'); await Voz.decir('bach', 'b-gen-006');
  Esc.control = null; let res = null; const quieto = T.en(120, () => { res = 'dormir'; Esc.libre && Esc.libre({ n: -1 }); }, true);
  C.arr.idx = 0; C.arr.esperando = [60]; C.arr.modo = 'ya-hizo'; C.arr.serial = (C.arr.serial || 0) + 1;
  for (;;) {
    const e = await new Promise(rs => { Esc.libre = ev => rs(ev); }); Esc.libre = null;
    if (e.n === -1) { pc.classList.remove('on'); V.oscuro(true); V.vela(true, 590, 300); lg('vela', {}); return 'dormir'; }
    if (Ctl.esGrave(e.n)) break;
    if (Ctl.esAguda(e.n)) { pc.classList.remove('on'); await duoLibre(h.id, n); pc.classList.add('on'); continue; }
    const g = (k.grab || []); if (g.length) { const t0 = T.vt + .3; g.forEach(([nn, tt, v]) => T.enAudio(t0 + tt, at => A.piano(nn, v || 80, at, .9))); await dormirG((g[g.length - 1][1]) + 1.2); }
  }
  T.cancelar(quieto); pc.classList.remove('on'); return 'volver';
}
async function duoLibre(tipo, n) {
  C.clase = { nino: n, tipo, reg: {}, idx: 0, libre: true, enMomento: false }; ES({ fondo: 'sala-mozart', tira: 0, kb: { lo: 48, hi: 84 } }); const K = MUSICA.k265;
  if (tipo === 'l1') { V.partitura({ medidas: K.rh, desde: 0, cuantos: 8, yIni: 46, sep: 118 }, PART_POS); await Duo.entrada({ base: 0, c0: 5, id4: 'b-c1-041', notas: [{ c: 5, i: 0, n: 76 }, { c: 5, i: 1, n: 76 }, { c: 6, i: 0, n: 74 }, { c: 6, i: 1, n: 74 }, { c: 7, i: 0, n: 72 }] }); }
  else { V.palabras(['RE', 'RE', 'DO'], 'todas'); await Duo.entrada({ base: 0, c0: 6, id4: 'b-c1-074', notas: [{ c: 6, i: 0, n: 74 }, { c: 6, i: 1, n: 74 }, { c: 7, i: 0, n: 72 }] }); }
  V.partitura(null); V.palabras(null); C.clase = null; await dormirG(.5);
}

// ---------- la clase ----------
const Clase = {
  async correr(n, tipo, op) {
    op = op || {}; const L = LECCIONES[tipo], k = G.d.ninos[n], hoy = Dia.hoy();
    const reg = { tipo, fecha: hoy, t0: T.vt, medido: [], pausas: [], aporreos: [], frases: 0 };
    C.clase = { nino: n, tipo, reg, idx: 0, enMomento: false, prueba: !!op.prueba, repetida: !!op.repetida, atajo: false, momento: '' }; C.cnt = {}; C.frases = []; C.arr = {}; Quieto.parar();
    C.pantalla = 'clase'; V.btnPausa.style.display = ''; wakeLock(true); let inicio = 0;
    if (k.parcial && k.parcial.tipo === tipo && !op.prueba) { // retomar (§1.8)
      const mismo = k.parcial.fecha === hoy, hace = (Dia.ms() - k.parcial.ms) / 3600000;
      if (mismo) { inicio = k.parcial.idx; C.clase.retomo = true; C.clase.largo = hace > 2; }
    }
    Quieto.alQuieto = nv => {
      if (nv === 1) { V.controles({ pluma: true }); fondo(Voz.decir('bach', 'b-gen-014-' + sfx())); }
      else if (nv === 2) { V.sentarse(true); V.controles({ pluma: true }); fondo(Voz.decir('bach', 'b-gen-015')); }
      else if (nv === 3) { Pausa.abrir('sola', { sola: true }); }
    };
    Grab.activa = false; let fin = 'completa';
    for (let idx = inicio; idx < L.momentos.length; idx++) {
      C.clase.idx = idx; C.clase.momento = L.momentos[idx][0]; lg('momento', { tipo, idx, nombre: C.clase.momento });
      if (!op.prueba) { k.parcial = { tipo, idx, fecha: hoy, ms: Dia.ms() }; G.guardar(); }
      for (;;) {
        C.clase.enMomento = true;
        try {
          if (C.clase.retomo) { C.clase.retomo = false; if (C.clase.largo) { C.clase.largo = false; await Voz.decir('bach', 'b-gen-011'); } await Voz.decir('bach', 'b-gen-031'); await Voz.decir('bach', 'b-gen-009'); }
          await L.momentos[idx][1](); break;
        } catch (e) {
          if (e !== CANCELA) { console.error(e); fin = 'error'; break; }
          if (C.accion === 'terminar') { C.accion = null; fin = 'terminada'; break; }
          if (C.accion === 'reiniciar') { C.accion = null; continue; }
          fin = 'terminada'; break;
        }
      }
      C.clase.enMomento = false; if (fin !== 'completa') break;
    }
    C.clase.enMomento = false; wakeLock(false); V.btnPausa.style.display = 'none'; Quieto.parar(); Quieto.alQuieto = null;
    if (fin === 'completa' && !op.prueba) {
      reg.dur = +(T.vt - reg.t0).toFixed(1); reg.frases = (C.frases || []).length; reg.cnt = Object.assign({}, C.cnt);
      k.hechas.push({ id: tipo, fecha: hoy }); k.ultima = hoy; k.parcial = null; k.reg[tipo] = reg; G.guardar();
    } else if (fin === 'terminada' && !op.prueba) { reg.incompleta = true; k.reg[tipo + '-incompleta'] = reg; G.guardar(); }
    lg('clase-fin', { fin, tipo, dur: +(T.vt - reg.t0).toFixed(1) }); C.ultimaClase = { fin, tipo, nino: n, dur: +(T.vt - reg.t0).toFixed(1) };
    C.clase.fin = fin; const rr = C.clase; C.clase = null; return rr;
  },
};

// ---------- panel de papá ----------
const Panel = {
  abrir() {
    if (C.panel) return; C.panel = true; T.congelado = T.congelado; const p = V.pantalla('panel', true); Panel.dibujar(); lg('panel', {}); if (C.clase && !C.pausa) { Pausa.abrir('panel', { tecla: false }); V.pantalla('pausa', false); }
  },
  cerrar() { C.panel = false; V.pantalla('panel', false); if (C.pausa && C.pausa.motivo === 'panel') { Pausa.otra(); } },
  // «Sonido del piano»: Salamander de la tablet o el piano que tocamos (MIDI de salida)
  selPiano() {
    const m = Mus.info(), sel = x => (m.ajuste === x || (m.ajuste === 'auto' && m.modo === x)) ? ' sel' : '';
    const salida = m.salida ? 'Salida MIDI detectada: <b>' + m.salida + '</b>.' : '<b>No hay salida MIDI</b>' + (Salida.estado === 'sin-permiso' ? ' (el navegador no dio permiso)' : Salida.estado === 'sin-soporte' ? ' (este navegador no tiene Web MIDI)' : '') + ': mientras tanto suena el Salamander de la tablet.';
    return '<div id="sel-piano"><h3>Sonido del piano</h3><div class="opc">' +
      '<button data-p="app" id="pn-app" class="' + sel('app').trim() + '"><b>Piano de la app (Salamander)</b><span>La tablet toca la música (Mozart, Bach, demostraciones) y también lo que toca el niño. Baja el volumen del piano para no oír doble.</span></button>' +
      '<button data-p="mio" id="pn-mio" class="' + sel('mio').trim() + '"><b>Mi piano (el que tocamos)</b><span>Lo que toca el niño suena solo en su piano; la música de la app se envía por MIDI al piano. Tic, las voces y los efectos siempre suenan en la tablet.</span></button></div>' +
      '<div class="fila" id="pn-estado">Ahora: <b>' + (m.modo === 'mio' ? 'Mi piano (por MIDI)' : 'Piano de la app (Salamander)') + '</b>' + (m.ajuste === 'auto' ? ' · elegido solo (hay salida MIDI = Mi piano; si no, Salamander)' : '') + (m.cayo ? ' · pediste «Mi piano» pero no hay salida MIDI: suena el Salamander' : '') + '</div><div class="fila" id="pn-salida">' + salida + '</div>' +
      '<button id="pn-prueba">Probar el sonido (DO RE MI)</button></div>';
  },
  probarPiano() { A.iniciar(); try { Salida.iniciar(); } catch (e) { } const t = (A.listo ? KitSonido.ahora() : 0) + .08; [60, 62, 64].forEach((n, i) => A.piano(n, 80, t + i * .5, .6)); lg('piano-prueba', { modo: Mus.modo() }); },
  tarjeta(n) {
    const k = G.d.ninos[n], hoy = Dia.hoy(), h = ['preludio', 'l1'].filter(x => k.reg[x]).map(x => { const r = k.reg[x], c = r.cnt || {}; const med = (r.medido || []).map(m => m.tag + ': ' + (m.ok ? '✓' : '·') + ' ' + m.aciertos + '/' + m.total + (m.intentos > 1 ? ' (' + m.intentos + '.º intento)' : '')).join('<br>');
      const min = Math.floor((r.dur || 0) / 60), seg = Math.round((r.dur || 0) % 60);
      return '<div class="fila"><b>' + (x === 'preludio' ? 'Preludio' : 'Lección 1') + '</b> · hecha ' + r.fecha + ' · ' + min + ' min ' + seg + ' s</div>' + (n === 'sarah' && k.reto ? '<div class="fila">Reto de entrada: ' + (k.reto.do4 || '') + ' · DO encontrados ' + (k.reto.doTodos || '') + ' · ecos ' + (k.reto.ecos || '') + '</div>' : '') + (n === 'david' && k.reto && k.reto.partes ? '<div class="fila">Repaso: ' + Object.entries(k.reto.partes).map(([a, b]) => a + ' ' + (b ? '✓' : '✗')).join(' · ') + '</div>' : '') +
        '<div class="fila">Lo medido:<br>' + (med || '—') + '</div><div class="fila">Ayudas: Bach demostró ' + (c.demos || 0) + ' vez(es) · Tic tocó con él/ella ' + (c.tic || 0) + ' vez(es)</div><div class="fila">Aporreos: ' + (c.aporreos || 0) + (r.aporreos && r.aporreos.length ? ' (' + r.aporreos.map(a => 'momento ' + (a.momento + 1)).join(', ') + ')' : '') + ' · fallos ' + (c.fallos || 0) + ' · «toca otra cosa» ' + (c.otras || 0) + ' · pausas ' + ((r.pausas || []).length) + ' · quieto ' + (c.quieto || 0) + '</div><div class="fila">Duetos con Mozart (aciertos/notas): ' + ((r.duo || []).join(' · ') || '—') + '</div><div class="fila">Para el viernes: ¿numeró bien los dedos? ¿mano redonda en el dedo 1?</div>';
    }).join('<hr>');
    const par = k.parcial ? '<div class="fila">Incompleta: ' + k.parcial.tipo + ' (se quedó en el momento ' + (k.parcial.idx + 1) + ')</div>' : '';
    return '<div class="col"><h3>' + NOMBRES[n] + (k.ultima === hoy ? ' · hoy ya hizo su lección' : '') + '</h3>' + (h || '<div class="fila">Todavía sin lecciones.</div>') + par + '<div class="fila">Lecciones hechas: ' + (k.hechas.map(x => x.id + ' (' + x.fecha + ')').join(', ') || '—') + '</div></div>';
  },
  dibujar() {
    const p = V.pantalla('panel', true); const sf = '<span class="sinfirmar">sin firmar</span>';
    p.innerHTML = '<h1>Panel de papá</h1><div class="fila">Hoy: <b>' + Dia.hoy() + '</b> · piano: ' + (Entrada.dispositivos.join(', ') || 'no detectado') + ' · teclas medidas: ' + G.d.calib.lo + ' a ' + G.d.calib.hi + (G.d.ajustes.teclado ? ' · teclado en pantalla activo' : '') + '</div><div class="fila">Obras: Invención 1 en Do, BWV 772 (Mutopia)' + sf + ' · Tema K. 265 (transcripción 7-dic)' + sf + ' · Praeludium BWV 846a: sin transcribir (la guía en papel va en silencio)</div>' +
      Panel.selPiano() + '<div class="tab">' + Panel.tarjeta('sarah') + Panel.tarjeta('david') + '</div><h3>Ajustes</h3><div id="pb"></div>';
    p.querySelectorAll('#sel-piano button[data-p]').forEach(x => { x.onclick = () => { Mus.poner(x.dataset.p); Panel.dibujar(); }; });
    const pb = $('#pn-prueba', p); if (pb) pb.onclick = () => Panel.probarPiano();
    const b = $('#pb', p), btn = (t, f, c) => { const x = el('button', c || '', b, t); x.onclick = f; return x; };
    btn('Volver', () => Panel.cerrar());
    btn('Simular día siguiente', () => { const d = new Date(Dia.hoy() + 'T12:00:00'); d.setDate(d.getDate() + 1); Dia.fijo = G.d.diaFijo = d.toISOString().slice(0, 10); G.guardar(); lg('dia', { fijo: Dia.fijo }); Panel.dibujar(); });
    ['sarah|l1|Probar (no cuenta): Lección 1 de Sarah', 'david|preludio|Probar (no cuenta): Preludio de David', 'david|l1|Probar (no cuenta): Lección 1 de David'].forEach(x => { const [a, b, t] = x.split('|'); btn(t, () => { try { sessionStorage.setItem('mp-prueba', a + ':' + b); } catch (e) { } location.href = location.pathname + location.search; }); });
    btn('Medir teclado (toca la más grave y la más aguda)', () => Panel.medir());
    btn('Teclado en pantalla: ' + (G.d.ajustes.teclado ? 'sí' : 'no'), () => { G.d.ajustes.teclado = !G.d.ajustes.teclado; G.guardar(); Panel.dibujar(); });
    btn('Borrar progreso', () => { if (confirm('¿Borrar todo el progreso de Sarah y David?')) { G.borrar(); Dia.fijo = null; Panel.dibujar(); lg('borrar', {}); } }, 'pel');
  },
  medir() {
    const p = V.pantalla('panel', true); const fila = el('div', 'fila', $('#pb', p), '<b>Toca la tecla MÁS GRAVE del piano…</b>'); const prev = Esc.libre; let paso = 0, lo = null;
    Esc.libre = e => { if (paso === 0) { lo = e.n; paso = 1; fila.innerHTML = 'Más grave: ' + lo + '. <b>Ahora toca la más AGUDA…</b>'; } else { const hi = e.n; if (hi > lo + 24) { G.d.calib = { lo, hi }; G.guardar(); Esc.libre = prev; Panel.dibujar(); } else fila.innerHTML = 'Esa no es más aguda. Toca la más aguda.'; } };
  },
};
// ---------- el recorrido ----------
async function sesion() {
  let prueba = null; try { prueba = sessionStorage.getItem('mp-prueba'); sessionStorage.removeItem('mp-prueba'); } catch (e) { }
  if (!prueba) { await mostrarLogo(); await mostrarPortada(); }
  let post = null;
  for (;;) {
    let n, tipo, esPrueba = false;
    if (prueba) { [n, tipo] = prueba.split(':'); esPrueba = true; prueba = null; }
    else {
      for (;;) {
        n = await quienToca(post); post = null; const s = lecciónSiguiente(n);
        if (s.ya) { await Voz.decir('bach', 'b-gen-004'); const r = await yaHizo(n); if (r === 'dormir') return; continue; }
        if (s.ninguna) { await Voz.decir('bach', 'b-gen-010'); const r = await yaHizo(n); if (r === 'dormir') return; continue; }
        tipo = s.id; break;
      }
    }
    V.pantalla('quien', false); V.pantalla('portada', false); V.pantalla('logo', false); V.pantalla('cuaderno', false); V.oscuro(false); V.vela(false);
    const rr = await Clase.correr(n, tipo, { prueba: esPrueba });
    V.pantalla('cuaderno', false);
    if (esPrueba) { lg('prueba-fin', {}); try { location.href = location.pathname + location.search; } catch (e) { } return; }
    const hoy = Dia.hoy(), otro = n === 'david' ? 'sarah' : 'david';
    V.oscuro(false); V.vela(false);
    if (rr.fin === 'completa' && G.d.ninos[otro].ultima === hoy) { // los dos ya hicieron su lección: el estudio de noche con una vela
      C.pantalla = 'reposo'; V.fondo('sala-velas'); V.limpiarPj(); V.kb.mostrar(false); V.bach(null); V.vela(true, 1160, 340).classList.add('ll'); await Voz.decir('bach', 'b-gen-027'); lg('reposo', {}); C.reposo = true; await dormirG(120); wakeLock(false); return;
    }
    post = { n, hermanoPendiente: G.d.ninos[otro].ultima !== hoy, otro };
  }
}
