'use strict';
// =====================================================================
//  FLUJO: logo → portada → ¿quién toca hoy? → lección → cierre · panel de papá · arranque
// =====================================================================
const Flujo = { activo: 0 };
const A772 = { x: [], vivo: false };
// ---------- música de la portada: la grabación real de la Invención 1 de Bach (BWV 772) con piano real (clase/musica/portada-bwv772-interpretada.mp3) ----------
// Se oye igual con «Mi piano» o «Salamander» (es una grabación, no pasa por el selector). Empieza en el logo y sigue en la portada: ~0,35 de volumen,
// baja a ~0,15 mientras habla Bach, en bucle con 3 s de silencio, y se apaga suave al tocar DO o al salir de la app.
const Portada = {
  a: null, base: .35, obj: 0, tim: null, alFin: null,
  audio() {
    if (Portada.a) return Portada.a; const a = Portada.a = new Audio('musica/portada-bwv772-interpretada.mp3'); a.preload = 'auto'; a.volume = 0;
    a.addEventListener('ended', () => { if (A772.vivo) { A772.x.push(T.en(3, () => { if (A772.vivo) Portada.empieza(); }, true)); lg('portada-bucle', {}); } });
    return a;
  },
  // volumen suave (constante de tiempo tau en segundos reales); alFin() cuando llega a ~0
  vol(v, tau, alFin) {
    Portada.obj = v; Portada.alFin = alFin || null; Portada.tau = tau || .15; if (Portada.tim) return; const a = Portada.audio();
    Portada.tim = setInterval(() => { const d = Portada.obj - a.volume, k = 1 - Math.exp(-.04 / (Portada.tau || .15)); let nv = a.volume + d * k; if (Math.abs(d) < .004) { nv = Portada.obj; clearInterval(Portada.tim); Portada.tim = null; if (nv <= .004 && Portada.alFin) { const f = Portada.alFin; Portada.alFin = null; f(); } } try { a.volume = Math.max(0, Math.min(1, nv)); } catch (e) { } }, 40);
  },
  duck(si) { A772.duck = !!si; if (A772.vivo) Portada.vol(si ? .15 : Portada.base, si ? .1 : .35); },
  parar() { A772.vivo = false; A772.x.forEach(T.cancelar); A772.x = []; const a = Portada.a; if (!a) return; Portada.vol(0, .15, () => { if (!A772.vivo) { try { a.pause(); } catch (e) { } } });
    // iPhone/iPad ignoran audio.volume (siempre 1): el fundido nunca llega a 0 y la música quedaba pegada → pausa segura aunque el fundido no avance
    setTimeout(() => { if (!A772.vivo) { try { a.pause(); } catch (e) { } if (Portada.tim) { clearInterval(Portada.tim); Portada.tim = null; } } }, 700); },
  empieza() {
    const a = Portada.audio(); try { a.currentTime = 0; } catch (e) { } A772.ok = false; Portada.vol(A772.duck ? .15 : Portada.base, .3);
    const pr = a.play(); if (pr && pr.then) pr.then(() => { A772.ok = true; lg('portada-musica', { ok: true }); }, () => { A772.ok = false; });
  },
  tocar() { A772.x.forEach(T.cancelar); A772.x = []; A772.vivo = true; Portada.empieza(); },
  // empieza ya en el logo (si el navegador deja); si estaba bloqueado, arranca de nuevo con el primer toque o tecla
  arranca() { if (!A772.vivo) Portada.tocar(); },
  arrancaTrasGesto() { [60, 400, 1000].forEach(ms => setTimeout(() => { if ((C.pantalla === 'logo' || C.pantalla === 'portada') && A772.vivo && !A772.ok && Portada.a && (Portada.a.paused || Portada.a.volume <= .01)) { Portada.empieza(); } }, ms)); },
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
  A.iniciar(); try { Salida.iniciar(); } catch (e) { } Portada.arranca(); setTimeout(() => { if (C.pantalla === 'logo' && (ritmoAudioBloqueado() || !A772.ok)) V.toque.style.display = 'block'; }, 900);
  // ~4,5 s: la M cae, «i Piano» y el subtítulo se escriben, y al final cae el sello JSB con su golpe
  await dormirG(.3); $('.logo', p).classList.add('ver'); await dormirG(3.1); const j = $('.jsb', p); j.style.left = 'calc(50% + 300px)'; j.style.top = 'calc(50% + 70px)'; j.classList.add('cae'); A.sello(); lg('logo-sello', {}); await dormirG(1.1);
}
// pausas globales (fuera de las clases): el reloj virtual también las mueve
const dormirG = seg => new Promise(res => { T.en(seg, res, true); });
async function mostrarPortada() {
  C.pantalla = 'portada'; V.sello.style.opacity = .9; V.btnPausa.style.display = 'none'; const flujo = ++Flujo.activo;
  V.fondo('portada-fondo'); V.bach(null); V.tic(null); V.limpiarPj(); V.tira(0); V.palabras(null);
  const p = V.pantalla('portada', true); p.innerHTML = '<div class="velo"></div><div class="logo ver" style="--s:1"><img class="m" src="arte/logo-m-capital-1k.webp" alt=""><div class="tx"><span class="ip">i&nbsp;Piano</span><span class="sb">El cuaderno de Bach</span></div></div><div class="letrero" style="opacity:0">Toca la nota DO</div>';
  p.style.background = 'transparent'; p.style.zIndex = 5; p.style.opacity = ''; p.style.transition = ''; 
  respiran(p);
  V.kb.mostrar(true, { grande: true, lo: 36, hi: 96 }); V.kb.limpiar(); const dos = []; for (let n = 36; n <= 96; n++) if (n % 12 === 0) dos.push(n); V.kb.poner(dos, 'ten'); V.kb.marcaDO(true);
  V.pantalla('logo', false); await dormirG(.9); if (flujo !== Flujo.activo) return;
  $('.letrero', p).style.opacity = ''; $('.letrero', p).style.animationDelay = '0s'; $('.letrero', p).style.opacity = 1;
  A.iniciar(); Portada.arranca(); setTimeout(() => { if (C.pantalla === 'portada' && (ritmoAudioBloqueado() || !A772.ok)) V.toque.style.display = 'block'; }, 900); // sigue sin cortes: la música ya sonaba desde el logo
  // esperar el DO: tecla que no es DO → el DO más cercano brilla + b-gen-034; a la 2.ª equivocada, cualquier tecla abre
  let malas = 0, hecho = false, ult = T.vt;
  const dicho = T.en(6, function rep() { if (hecho || C.pantalla !== 'portada') return; if (Entrada.dispositivos.length === 0 && !C.arr.huboPiano) {
      let bt = document.getElementById('btn-teclado-pantalla'); if (!bt) { bt = document.createElement('div'); bt.id = 'btn-teclado-pantalla'; bt.textContent = 'Papá o mamá: usar el teclado en pantalla'; bt.addEventListener('pointerdown', ev => { ev.stopPropagation(); G.d.ajustes.teclado = true; G.guardar(); bt.style.display = 'none'; V.aviso('Teclado en pantalla activado. Toca el DO.', true); lg('teclado-pantalla', { desde: 'portada' }); }); V.E.appendChild(bt); } bt.style.display = G.d.ajustes.teclado ? 'none' : 'block';
      if (!navigator.requestMIDIAccess) { V.aviso('Este navegador no puede conectarse al piano (iPad y Safari no tienen MIDI). Papá o mamá: abran la clase en Chrome, en un computador o en Android, o activen el teclado en pantalla.', true); lg('sin-soporte-midi', {}); } // distinto del cable suelto: no se repite la voz de «llama a papá»
      else { V.aviso('No encuentro el piano. Revisa que esté encendido y conectado.', true); fondo(Voz.decir('bach', 'b-gen-013')); }
    } else { V.aviso(null); { const bt = document.getElementById('btn-teclado-pantalla'); if (bt) bt.style.display = 'none'; } fondo(Voz.decir('bach', 'b-gen-033')); } T.en(15, rep, true); }, true);
  const r = await new Promise(res => { Esc.libre = e => { if (hecho) return; ult = T.vt; if (e.n % 12 === 0 && !Ctl.esControl(e.n)) { hecho = true; res('do'); } else if (malas >= 1) { hecho = true; res('otra'); } else { malas++; let c = Math.round((e.n - 0) / 12) * 12; c = Math.max(36, Math.min(96, c)); V.kb.pista([V.kb.plegar(c) % 12 === 0 ? c : 60], true); fondo(Voz.decir('bach', 'b-gen-034')); lg('portada-mala', { n: e.n }); } }; });
  Esc.libre = null; T.cancelar(dicho); Portada.parar(); V.toque.style.display = 'none'; { const lt = $('.letrero', p); lt.style.animation = 'none'; lt.style.opacity = 0; } V.kb.pista([]); A.glissando(); lg('portada-do', { r });
  await dormirG(1.4); p.classList.remove('on'); V.kb.limpiar();
}
// los niños «respiran»: una copia de la zona del piano en la portada, con bordes difuminados, que se escala apenas
function respiran(p) {
  p.querySelectorAll('.resp').forEach(x => x.remove()); if (!respiran.enganche) { respiran.enganche = true; addEventListener('resize', () => setTimeout(() => { const pp = V.pantallas.portada; if (pp && C.pantalla === 'portada') respiran(pp); }, 60)); }
  // portada por capas (2400×1350): el salón de fondo (V.fondo), Sarah y David al clave y Bach que invita. Los pies de todos quedan ~8 px POR ENCIMA del borde del teclado ;
  // Bach a ~72 % del alto libre. En vertical: logo al 80 % del ancho, niños y Bach juntos en el centro y el teclado abajo.
  const H = V.H, vert = innerHeight > innerWidth, kbTop = H - 168 /* borde superior del teclado grande (156 de alto + 12 de margen) */, pie = kbTop - 8, libre = kbTop;
  const capa = (nombre, w, h, alto, cx, anim, origen) => {
    const ww = alto * w / h, d = el('div', 'resp', p); d.style.cssText = 'position:absolute;left:' + Math.max(8, Math.min(1280 - ww - 8, cx - ww / 2)) + 'px;top:' + (pie - alto) + 'px;width:' + ww + 'px;height:' + alto + 'px;background:url(arte/' + nombre + '.webp) 0 0/100% 100% no-repeat;transform-origin:' + origen + ';animation:' + anim + ';pointer-events:none;z-index:1'; return d;
  };
  const ab = Math.round(libre * (vert ? .5 : .72)), an = Math.round(ab * (vert ? .78 : .72));
  capa('portada-ninos', 1712, 1474, an, vert ? 360 : 70 + an * 1712 / 1474 / 2, 'resp 3.6s ease-in-out infinite alternate -2.3s', '40% 100%');
  capa('portada-bach', 1323, 1900, ab, vert ? 880 : 1280 - 36 - ab * 1323 / 1900 / 2, 'resp 3.6s ease-in-out infinite alternate', '50% 100%');
  const lg_ = $('.logo', p); if (lg_) { const ww = lg_.offsetWidth || 1000, sc = vert ? Math.min(1.1, 1024 / ww) : .6; lg_.style.transform = 'translateX(-50%) scale(' + sc.toFixed(3) + ')'; lg_.style.top = (vert ? 40 : 22) + 'px'; const lt = $('.letrero', p); if (lt) lt.style.top = (vert ? Math.round(lg_.offsetHeight * sc + 56) : 300) + 'px'; }
}

// ---------- ¿Quién toca hoy? ----------
// el orden de las lecciones de cada niño: las de código (Preludio, L1) y, después, las que salen de la fábrica (clase/datos)
function secuenciaDe(n) { const F = Object.values(Fabrica.DATOS).filter(d => (d.para || []).includes(n)).map(d => d.tipo).filter(t => t !== 'l1'), esP = t => /^p\d+$/.test(t), P = F.filter(esP).sort((a, b) => a.slice(1) - b.slice(1)); /* los Preludios de David van antes de la Lección 1 */ return (n === 'david' ? P.concat(['preludio', 'l1']) : ['l1']).concat(F.filter(t => !esP(t))); }
// superada = terminada y puede avanzar (las de antes del registro no llevan «avanza» y cuentan)
const superadas = n => G.d.ninos[n].hechas.filter(h => h.avanza !== false).map(h => h.id);
function lecciónSiguiente(n) {
  const k = G.d.ninos[n], seq = secuenciaDe(n), hoy = Dia.hoy();
  const hechas = superadas(n);
  if (k.ultima === hoy || k.cierreAmable === hoy) return { ya: true }; // cierreAmable: hoy se cerró con «mañana seguimos» (3.er aporreo)
  const s = seq.find(x => !hechas.includes(x)); return s ? { id: s } : { ninguna: true };
}
// la próxima lección que le toca a n (sin mirar si ya hizo hoy), o null si ya hizo todas las que existen
function lecciónProxima(n) { const seq = secuenciaDe(n), hechas = superadas(n); return seq.find(x => !hechas.includes(x)) || null; }
async function quienToca(post) {
  const flujo = ++Flujo.activo; C.pantalla = 'quien'; C.quien = null; V.fondo('rincon-dia'); V.limpiarPj(); V.tira(0); V.btnPausa.style.display = 'none'; V.palabras(null);
  { const pp = V.pantallas.portada; if (pp) { pp.style.transition = 'none'; pp.style.opacity = 0; pp.classList.remove('on'); } const pc0 = V.pantallas.cuaderno; if (pc0) { pc0.classList.remove('on'); pc0.style.transition = 'opacity .8s'; pc0.style.opacity = 0; setTimeout(() => { if (C.pantalla === 'quien') pc0.innerHTML = ''; }, 900); } }
  const p = V.pantalla('quien', false); p.style.background = 'rgba(30,18,6,.28)'; const hoy = Dia.hoy(); /* fundido en dos tiempos: sale lo anterior y LUEGO entran los retratos */
  const sell = n => G.d.ninos[n].ultima === hoy;
  p.innerHTML = ['david', 'sarah'].map((n, i) => '<div class="retr ' + (sell(n) ? 'sell' : '') + '" data-n="' + n + '" style="left:' + (i ? 910 : 70) + 'px"><div class="ov" style="background-image:url(' + SP.ret[n].url + ')"><i></i></div><div class="nom">' + NOMBRES[n] + '</div><div class="cuadcerr"></div><div class="jsb sellado">JSB</div></div>').join('');
  { const bd = document.createElement('div'); bd.id = 'btn-daniel'; bd.textContent = 'Nivel de Daniel'; bd.addEventListener('pointerdown', ev => { ev.stopPropagation(); Daniel.abrir(); }); p.appendChild(bd); } /* Daniel toca su propio nivel: Bartók y solfeo */
  V.kb.mostrar(true, { grande: true, lo: 36, hi: 84 }); V.kb.limpiar(); V.kb.poner([48, 72], 'ten');
  V.bach(null);
  const retr = n => $('.retr[data-n=' + n + ']', p); let elegido = null, teclaElegida = null, ult = T.vt, hecho = false; const venia = n => { const r = retr(n); r.classList.add('venia'); const vw = n === 'david' ? 170 : 200, vx = n === 'david' ? 382 : 710; let sp = V.persona(n, 'saluda', vx + vw / 2, 360, 176, 30); // cuerpo entero: da un paso al centro y hace una venía (se inclina) 
    if (sp) { sp.style.transition = 'opacity .3s, transform .6s ease'; sp.style.transformOrigin = '50% 100%'; { const P0 = Pers.inst[n]; if (P0) { P0.sinResp = true; sp.classList.remove('respv'); setTimeout(() => { P0.sinResp = false; }, 2300 / T.vel + 300); } } sp.style.opacity = 0; void sp.offsetWidth; sp.style.opacity = 1; setTimeout(() => { sp.style.transform = 'rotate(' + (n === 'david' ? 7 : -7) + 'deg) translateY(8px)'; }, 650 / T.vel + 200); setTimeout(() => { sp.style.transform = ''; }, 1500 / T.vel + 300); }
    else { sp = V.sp('venia', SP[n].venia, vx, 0, vw, { bottom: 176, z: 30, resp: false }); sp.style.transition = 'opacity .5s'; }
    setTimeout(() => { r.classList.remove('venia'); sp.style.opacity = 0; if (sp.style.transform) sp.style.transform = ''; }, 1900 / T.vel + 300); };
  await dormirG(.45); if (flujo !== Flujo.activo) return; p.classList.add('on');
  let ocupado = true; const intro = (async () => { if (post) { await Voz.decir('bach', 'b-gen-004'); if (post.hermanoPendiente) { retr(post.otro).classList.add('brilla'); await Voz.decir('bach', 'b-gen-028'); } } else { await Voz.decir('bach', 'b-gen-001'); await Voz.decir('bach', 'b-gen-002'); } ocupado = false; ult = T.vt; })(); fondo(intro);
  C.arr.quienListo = true;
  p.querySelectorAll('.retr').forEach(r => { r.style.pointerEvents = 'auto'; r.addEventListener('pointerdown', ev => { ev.stopPropagation(); if (Esc.libre) Esc.libre({ n: r.dataset.n === 'david' ? 48 : 72, vel: 90, toque: true }); }); });
  const rep = T.en(20, function r() { if (hecho || C.pantalla !== 'quien') return; if (T.vt - ult >= 19.9 && !ocupado) { fondo(Voz.decir('bach', 'b-gen-002')); ult = T.vt; } T.en(5, r, true); }, true);
  const r = await new Promise(res => { Esc.libre = async e => {
    if (hecho) return; ult = T.vt; C.arr.quienListo = true; const lado = e.n < 60 ? 'david' : 'sarah';
    /* confirmar = la MISMA tecla (o el mismo retrato) otra vez: dos teclas distintas del mismo lado no arrancan la clase */
    if (elegido === lado && teclaElegida === e.n) { hecho = true; res(lado); return; }
    teclaElegida = e.n; p.querySelectorAll('.confirma').forEach(x => x.parentNode.removeChild(x));
    { const cf = document.createElement('div'); cf.className = 'confirma'; cf.textContent = '¿Eres ' + NOMBRES[lado] + '? Toca otra vez'; retr(lado).appendChild(cf); }
    elegido = lado; ['david', 'sarah'].forEach(x => retr(x).classList.toggle('atras', x !== lado)); venia(lado); lg('quien-eleccion', { lado }); Voz.parar(); fondo(Voz.decir('bach', 'b-gen-003'));
  }; });
  Esc.libre = null; T.cancelar(rep); Voz.parar(); C.quien = r; C.arr.quienListo = false;
  await bach_(r); return r;
}
async function bach_(r) { await Voz.decir('bach', 'b-gen-035-' + (r === 'david' ? 'd' : 's')); }

// ---------- ya hizo su lección hoy (§1.5): página, oír mi página, dúo libre ----------
async function yaHizo(n) {
  C.pantalla = 'ya-hizo'; V.pantalla('quien', false); V.fondo('sala-tarde'); V.limpiarPj(); V.kb.mostrar(false); V.bach('libro', 'g', 'izq'); const k = G.d.ninos[n], h = k.hechas[k.hechas.length - 1] || { id: 'l1' };
  const P = paginaHTML(h.id, n), pc = V.pantalla('cuaderno', true); pc.style.opacity = ''; pc.style.transition = ''; pc.style.background = 'rgba(14,8,2,.35)'; pc.innerHTML = '<div class="pagina der">' + P.html + '<div class="sello-hoy">JSB</div></div>'; /* tarjeta al 46 % a la derecha, con el sello JSB de hoy */ plumaEn($('#l-hoy'), P.hoy, .1); plumaEn($('#l-prox'), P.prox, .1);
  // volver a entrar el mismo día: nunca se queda fuera → puede repetir la lección de hoy (DO del medio) o adelantar la de mañana (RE)
  const hoyOk = k.ultima === Dia.hoy(), prox0 = lecciónProxima(n), rid = hoyOk ? h.id : (prox0 || h.id), prox = hoyOk && prox0 !== h.id ? prox0 : null /* si aún no puede avanzar, no se ofrece RE */, tarj = (tecla, txt) => '<div style="background:#fffdf3;border:4px solid #c9971a;border-radius:16px;padding:8px 16px;font:700 21px Andika,sans-serif;color:#2c1a0c;text-align:center;box-shadow:0 6px 14px rgba(0,0,0,.35)"><div style="font-size:17px;color:#1d3a8a">' + tecla + '</div>' + txt + '</div>';
  const op = document.createElement('div'); op.id = 'ya-opciones'; op.style.cssText = 'position:absolute;left:0;right:0;bottom:176px;display:flex;gap:22px;justify-content:center;z-index:40;pointer-events:none';
  op.innerHTML = tarj('Toca DO del medio', hoyOk ? 'Hacer otra vez la lección de hoy' : 'Repasar mi última lección') + (prox ? tarj('Toca RE', 'Hacer la lección de mañana') : '') + tarj('Tecla más aguda', 'Escuchar a Mozart') + tarj('Tecla más grave', 'No soy yo · otro niño'); pc.appendChild(op); V.kb.mostrar(true, { lo: 48, hi: 72 }); V.kb.pista(prox ? [60, 62] : [60], true);
  if (prox0) { await Voz.decir('bach', 'b-gen-005'); await Voz.decir('bach', 'b-gen-036'); } else if (hoyOk) { await bachOTexto('b-fin-001'); } else { await bachOTexto('b-fin-002'); } await Voz.decir('bach', 'b-gen-030'); // solo oír su página o escuchar a Mozart (sin dúo libre, decisión de Daniel)
  Esc.control = null; let res = null; const quieto = T.en(120, () => { res = 'dormir'; Esc.libre && Esc.libre({ n: -1 }); }, true);
  C.arr.idx = 0; C.arr.esperando = [60]; C.arr.modo = 'ya-hizo'; C.arr.serial = (C.arr.serial || 0) + 1;
  let pend = null; // una pulsación suelta no decide nada: hay que tocar la misma tecla otra vez (como al elegir niño)
  const confirma = async nn => { if (pend === nn) return true; pend = nn; V.aviso('Toca otra vez para empezar.'); await Voz.decir('bach', 'b-gen-003'); return false; };
  for (;;) {
    const e = await new Promise(rs => { Esc.libre = ev => rs(ev); }); Esc.libre = null;
    if (e.n === -1) { pc.classList.remove('on'); V.oscuro(true); V.vela(true, 590, 300); lg('vela', {}); return 'dormir'; }
    if (Ctl.esGrave(e.n)) break;
    if (e.n !== 60 && !(e.n === 62 && prox)) pend = null;
    if (e.n === 60) { if (!(await confirma(60))) continue; V.aviso(null); T.cancelar(quieto); pc.classList.remove('on'); V.kb.pista([]); lg('ya-repetir', { id: rid }); return { repetir: rid }; }
    if (e.n === 62 && prox) { if (!(await confirma(62))) continue; V.aviso(null); T.cancelar(quieto); pc.classList.remove('on'); V.kb.pista([]); lg('ya-adelantar', { id: prox }); return { adelantar: prox }; }
    if (Ctl.esAguda(e.n)) { pc.classList.remove('on'); await escucharMozart(); pc.classList.add('on'); continue; }
    const g = (k.grab || []); if (g.length) { const t0 = T.vt + .3; g.forEach(([nn, tt, v]) => T.enAudio(t0 + tt, at => A.piano(nn, v || 80, at, .9))); await dormirG((g[g.length - 1][1]) + 1.2); }
  }
  T.cancelar(quieto); pc.classList.remove('on'); V.kb.pista([]); return 'volver';
}
async function duoLibre(tipo, n) {
  C.clase = { nino: n, tipo, reg: {}, idx: 0, libre: true, enMomento: false }; escenaDuo(n, tipo === 'l1'); const K = MUSICA.k265;
  if (tipo === 'l1') { V.partitura({ medidas: K.rh, desde: 0, cuantos: 8, yIni: 46, sep: 118 }, PART_DUO); await Duo.entrada({ base: 0, c0: 5, id4: 'b-c1-041', notas: [{ c: 5, i: 0, n: 76 }, { c: 5, i: 1, n: 76 }, { c: 6, i: 0, n: 74 }, { c: 6, i: 1, n: 74 }, { c: 7, i: 0, n: 72 }] }); }
  else { V.palabras(['RE', 'RE', 'DO'], 'todas'); await Duo.entrada({ base: 0, c0: 6, id4: 'b-c1-074-r', notas: [{ c: 6, i: 0, n: 74 }, { c: 6, i: 1, n: 74 }, { c: 7, i: 0, n: 72 }] }); }
  V.partitura(null); V.palabras(null); C.clase = null; await dormirG(.5);
}

// ---------- la clase ----------
const Clase = {
  async correr(n, tipo, op) {
    op = op || {}; const L = LECCIONES[tipo], k = G.d.ninos[n], hoy = Dia.hoy();
    C.manos = { ult: null, seg: 0 }; const reg = { tipo, fecha: hoy, t0: T.vt, medido: [], pausas: [], aporreos: [], frases: 0 };
    C.clase = { nino: n, tipo, reg, idx: 0, enMomento: false, prueba: !!op.prueba, repetida: !!op.repetida, atajo: false, momento: '' }; C.cnt = {}; C.frases = []; C.arr = {}; Quieto.parar();
    C.pantalla = 'clase'; V.kbE.classList.toggle('kb-david', n === 'david'); V.btnPausa.style.display = ''; wakeLock(true); let inicio = 0, acum0 = 0, repasoIdx = -1, saltarA = null; const parcial0 = k.parcial ? JSON.parse(JSON.stringify(k.parcial)) : null;
    if (k.parcial && k.parcial.tipo === tipo && !op.prueba) { // retomar (§1.8)
      const mismo = k.parcial.fecha === hoy, hace = (Dia.ms() - k.parcial.ms) / 3600000;
      if (mismo) { inicio = k.parcial.idx; acum0 = k.parcial.acum || 0; reg.acum0 = acum0; C.clase.retomo = true; C.clase.largo = hace > 2; }
      else if (k.parcial.idx > 1) { /* otro día: bienvenida y repaso otra vez, y luego sigue donde iba (nunca desde cero) */ const rI = L.momentos.findIndex(m => m[0] === 'Repaso'); repasoIdx = rI >= 0 ? rI : 1; saltarA = k.parcial.idx; lg('retomar-otro-dia', { desde: k.parcial.idx }); }
    }
    Quieto.alQuieto = nv => {
      if (nv === 1) { V.controles({ pluma: true }); fondo(Voz.decir('bach', 'b-gen-014-' + sfx())); }
      else if (nv === 2) { V.sentarse(true); V.controles({ pluma: true }); fondo(Voz.decir('bach', 'b-gen-015')); }
      else if (nv === 3) { Pausa.abrir('sola', { sola: true }); }
    };
    Grab.activa = false; let fin = 'completa';
    reg.saltados = []; C.clase.ej0s = []; let salto = null;
    for (let idx = inicio; idx < L.momentos.length; idx++) {
      C.clase.idx = idx; C.clase.momento = L.momentos[idx][0]; C.clase.tMom = T.vt; C.clase.ej0 = (reg.medido || []).length; if (C.clase.ej0s[idx] == null) C.clase.ej0s[idx] = C.clase.ej0; lg('momento', { tipo, idx, nombre: C.clase.momento }); if (idx > inicio && !L.momentos[idx - 1][1].sinArpaDespues) A.seccion(); // arpa de cambio de sección (una escena puede pedir que no suene al terminar)
      reg.saltados = reg.saltados.filter(x => x.idx !== idx); try { V.padres.refrescar(); } catch (e) { } // volver a un momento saltado lo «des-salta»
      if (!op.prueba) { k.parcial = { tipo, idx, fecha: hoy, ms: Dia.ms(), acum: +(acum0 + T.vt - reg.t0).toFixed(1) }; G.guardar(); }
      for (;;) {
        C.clase.enMomento = true;
        try {
          if (C.clase.retomo) { C.clase.retomo = false; if (C.clase.largo) { C.clase.largo = false; await Voz.decir('bach', 'b-gen-011'); } await Voz.decir('bach', 'b-gen-031'); await Voz.decir('bach', 'b-gen-009'); }
          await L.momentos[idx][1](); break;
        } catch (e) {
          if (e !== CANCELA) { console.error(e); fin = 'error'; break; }
          if (C.accion === 'terminar') { C.accion = null; fin = 'terminada'; break; }
          if (C.accion === 'otro') { C.accion = null; fin = 'otro'; break; }
          if (C.accion === 'reiniciar') { C.accion = null; continue; }
          if (C.accion === 'ir') { // modo padres: «saltar momento», «momento anterior» o «Ir a…»
            const dest = Math.max(0, Math.min(L.momentos.length - 1, C.accionA == null ? idx + 1 : C.accionA)); C.accion = null; C.accionA = null;
            if (dest > idx) { // hacia adelante: lo que se deja sin hacer queda «saltado por papá» y sus ejercicios a medias no cuentan
              reg.medido.length = Math.min(reg.medido.length, C.clase.ej0);
              for (let j = idx; j < dest; j++) if (!reg.saltados.some(x => x.idx === j)) reg.saltados.push({ idx: j, momento: L.momentos[j][0], por: 'papá' });
            } else if (C.clase.ej0s[dest] != null) reg.medido.length = Math.min(reg.medido.length, C.clase.ej0s[dest]);
            salto = dest; lg('salto-papa', { de: idx, a: dest }); break;
          }
          fin = 'terminada'; break;
        }
      }
      C.clase.enMomento = false; if (fin !== 'completa') break;
      if (salto != null) { idx = salto - 1; salto = null; }
      else if (saltarA != null && idx === repasoIdx) { if (saltarA > idx + 1) idx = saltarA - 1; saltarA = null; }
    }
    if (fin === 'otro') { k.parcial = parcial0; G.guardar(); lg('no-soy-yo', { nino: n }); } /* nada de esa «clase» queda en el historial ni en el registro */
    A.padOff(1); C.clase.enMomento = false; wakeLock(false); V.btnPausa.style.display = 'none'; Quieto.parar(); Quieto.alQuieto = null;
    if (fin === 'completa' && !op.prueba) {
      reg.dur = +(T.vt - reg.t0 + acum0).toFixed(1); { const pt = Math.max(1, (T.vt - reg.t0) - (reg.lapiz || 0)); reg.manosPct = Math.round(100 * Math.min(1, ((C.manos && C.manos.seg) || 0) / pt)); } reg.frases = (C.frases || []).length; reg.cnt = Object.assign({}, C.cnt);
      const hecha = { id: tipo, fecha: hoy }, D = L.datos; k.hechas.push(hecha); k.ultima = hoy;
      if (D && D.para_avanzar) hecha.avanza = Registro.puedeAvanzar(n, D.id, D.para_avanzar, k.hechas.filter(h => h.id === tipo).map(h => h.fecha)); k.parcial = null; k.reg[tipo] = reg; G.guardar();
    } else if (fin === 'terminada' && !op.prueba) { reg.incompleta = true; k.reg[tipo + '-incompleta'] = reg; G.guardar(); }
    if (!op.prueba && fin !== 'error' && fin !== 'otro') { try { Hist.registrar(n, tipo, reg, fin); } catch (e) { console.error(e); } } // historial para las gráficas del panel de papá
    lg('clase-fin', { fin, tipo, dur: +(T.vt - reg.t0).toFixed(1) }); C.ultimaClase = { fin, tipo, nino: n, dur: +(T.vt - reg.t0).toFixed(1) };
    C.clase.fin = fin; const rr = C.clase; C.clase = null; return rr;
  },
};

// ---------- panel de papá: ahora vive en panel.js ----------
// ---------- modo padres: atajos de computador (solo ?sim=1 o ?padres=1) y vuelta del panel a la barra ----------
addEventListener('keydown', e => {
  if (!Padres.atajos() || !Padres.enClase() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'KeyP') { e.stopImmediatePropagation(); e.preventDefault(); if (Padres.activa()) Padres.seguir(); else Padres.abrir(); }
  else if (e.code === 'ArrowRight' && Padres.activa()) { e.stopImmediatePropagation(); e.preventDefault(); Padres.saltar(); }
}, true);
setTimeout(() => { const cerrar0 = Panel.cerrar; Panel.cerrar = function () { cerrar0.apply(this, arguments); if (Padres.activa()) { V.padres.mostrar(true); lg('padres', { que: 'vuelve-del-panel' }); } }; }, 0); // el panel abierto desde la barra vuelve a la barra, sin reiniciar el momento
// ---------- el recorrido ----------
// al recargar el mismo día con una clase a medias: sin logo ni portada, un solo toque y sigue donde iba
async function retomarDirecto() {
  const hoy = Dia.hoy(); let cand = null;
  ['david', 'sarah'].forEach(x => { const k = G.d.ninos[x]; if (k.parcial && k.parcial.fecha === hoy && (Dia.ms() - k.parcial.ms) < 4 * 3600000 && LECCIONES[k.parcial.tipo] && (!cand || k.parcial.ms > cand.parcial.ms)) cand = { n: x, parcial: k.parcial }; });
  if (!cand) return null;
  C.pantalla = 'retomar'; V.fondo('rincon-dia'); V.limpiarPj(); V.kb.mostrar(true, { lo: 48, hi: 72 }); V.kb.mostrar(false); V.bach(null); V.btnPausa.style.display = 'none';
  const p = V.pantalla('retomar', true); p.style.background = 'rgba(30,18,6,.35)'; p.style.zIndex = 80;
  p.innerHTML = '<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:760px;text-align:center;background:#fffdf3;border:5px solid #c9971a;border-radius:22px;padding:30px 34px;box-shadow:0 12px 28px rgba(0,0,0,.45)"><div style="font:700 italic 54px/1.1 \'Cormorant Garamond\',serif;color:#2c1a0c">Hola, ' + NOMBRES[cand.n] + '</div><div style="font:700 28px Andika,sans-serif;color:#1d3a8a;margin-top:14px">Toca aquí o una tecla para seguir tu clase</div><div id="no-soy" style="margin-top:22px;font:700 20px Andika,sans-serif;color:#7a4a0e;text-decoration:underline">No soy ' + NOMBRES[cand.n] + '</div></div>';
  C.arr = { quienListo: true }; lg('retomar-directo', { nino: cand.n });
  return await new Promise(res => {
    const fin = v => { Esc.libre = null; p.classList.remove('on'); res(v); };
    Esc.libre = () => fin(cand);
    p.addEventListener('pointerdown', ev => { ev.stopPropagation(); fin(ev.target.id === 'no-soy' ? null : cand); });
  });
}
async function sesion() {
  let prueba = null; try { prueba = sessionStorage.getItem('mp-prueba'); sessionStorage.removeItem('mp-prueba'); } catch (e) { }
  if (!prueba && Q.has('leccion')) { /* enlace directo a una lección para que papá la pruebe sin tocar el progreso: clase/?leccion=sarah-l2 */ const m = /^(sarah|david)[-:]([a-z]+\d*)$/.exec(Q.get('leccion') || ''); if (m && secuenciaDe(m[1]).includes(m[2])) prueba = m[1] + ':' + m[2]; }
  let post = null, encadena = null, directo = null;
  if (Q.has('recorrido')) return Recorrido.correr(); // modo demo: todas las clases solas (clase/?recorrido=1)
  if (Q.has('daniel')) await Daniel.abrirDirecto(Q.get('daniel')); // enlace directo a una pieza del nivel de Daniel, p. ej. clase/?daniel=mk-001
  if (!prueba) { directo = await retomarDirecto(); if (directo) encadena = { n: directo.n, tipo: directo.parcial.tipo, repite: false }; else { await mostrarLogo(); await mostrarPortada(); } }
  else { await mostrarLogo(); await mostrarPortada(); } /* una prueba (enlace ?leccion= o botón del panel) también pasa por la portada: ese primer toque enciende el audio y arma el teclado */
  for (;;) {
    let n, tipo, esPrueba = false, repite = false;
    if (encadena) { ({ n, tipo, repite } = encadena); encadena = null; }
    else if (prueba) { [n, tipo] = prueba.split(':'); esPrueba = true; prueba = null; }
    else {
      for (;;) {
        n = await quienToca(post); post = null; const s = lecciónSiguiente(n);
        try { if (new Date(Dia.hoy() + 'T12:00:00').getDay() === 5 && !s.ya) await Voz.decir('bach', 'b-gen-007'); } catch (e) { } // viernes: «Hoy también te espera papá»
        if (s.ya || s.ninguna) { if (s.ya) await Voz.decir('bach', 'b-gen-004'); else await bachOTexto('b-fin-001'); const r = await yaHizo(n); if (r === 'dormir') return; if (r && r.repetir) { tipo = r.repetir; repite = true; break; } if (r && r.adelantar) { tipo = r.adelantar; break; } continue; }
        tipo = s.id; break;
      }
    }
    V.pantalla('quien', false); V.pantalla('portada', false); V.pantalla('logo', false); V.pantalla('cuaderno', false); V.oscuro(false); V.vela(false); { const pr = document.getElementById('premio'); if (pr) pr.remove(); }
    const rr = await Clase.correr(n, tipo, { prueba: esPrueba, repetida: repite });
    V.pantalla('cuaderno', false);
    if (esPrueba) { lg('prueba-fin', {}); try { const q = new URLSearchParams(location.search); q.delete('leccion'); location.href = location.pathname + (q.toString() ? '?' + q : ''); } catch (e) { } return; }
    const hoy = Dia.hoy(), otro = n === 'david' ? 'sarah' : 'david';
    V.oscuro(false); V.vela(false);
    if (rr.fin === 'completa' && G.d.ninos[otro].ultima === hoy) { // los dos ya hicieron su lección: el estudio de noche con una vela
      C.pantalla = 'reposo'; V.fondo('sala-velas'); V.limpiarPj(); V.kb.mostrar(false); V.bach(null); V.vela(true, 1160, 340).classList.add('ll'); await Voz.decir('bach', 'b-gen-027'); lg('reposo', {}); C.reposo = true; await dormirG(120); wakeLock(false); return;
    }
    if (rr.fin === 'completa' && rr.despues) { const p = rr.despues === 'repetir' ? tipo : lecciónProxima(n); if (p && !(rr.despues !== 'repetir' && p === tipo)) { encadena = { n, tipo: p, repite: rr.despues === 'repetir' }; continue; } }
    if (rr.fin === 'otro') { post = null; continue; }
    post = { n, hermanoPendiente: G.d.ninos[otro].ultima !== hoy, otro };
  }
}
