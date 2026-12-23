'use strict';
// =====================================================================
//  ESCENA JUGABLE «ESTRELLITA» (1.1.4): el niño toca su primera canción completa (las 49 notas del tema, también las semicorcheas)
//  siguiendo la luz azul; Bach lo acompaña con la mano izquierda, lo espera y toma el pulso que él lleva. Mientras toca no hay premios
//  ni animaciones: al final, una sola vez, salen unas pocas estrellas. Es la escena aprobada (charlas/escena-1-1-4/index.html) dentro
//  del motor: momento de clase de tipo «escena» con ref «estrellita». Lo editable (momentos, frases, tiempos, estrellas, plano de
//  cámara) viene en los datos de la clase; la música sale de la partitura transcrita (MUSICA.k265, Mozart K. 265), una octava abajo.
//  Del motor usa: el reloj virtual T (pausa, velocidad de pruebas), M (cancelar), las notas por Entrada → Esc.libre (el sonido de la
//  tecla del niño lo pone el motor), cierraEj y C.arr (niño simulado). Se monta bajo #ee (lienzo de 1600×900) y al salir no deja nada.
//  Imágenes y sonidos: web/clase/escenas/estrellita/ (los copia build-clase.js).
// =====================================================================
const EE_DIR = 'escenas/estrellita/';
const EE_SONIDOS = ['p36', 'p39', 'p42', 'p45', 'p48', 'p51', 'p54', 'p57', 'p60', 'p63', 'p66', 'p69', 'p72', 'p75', 'pad']; // propios de la escena (clase/escenas/estrellita/)
const EE_SFX = []; // no usa efectos de clase/sfx/

async function escenaEstrellita(dat) {
  const L = dat.lineas, PL = dat.planos, VOL = dat.volumen || {}, TM = dat.tiempos;
  // cada nota: [tecla, tiempo en que entra, cuánto dura]; 1 = negra
  const plano1 = mano => { let q = 0; const o = []; mano.forEach(c => c.forEach(([n, d]) => { o.push([n + dat.octava, q, d]); q += d; })); return o; };
  const DER = plano1(MUSICA.k265.rh), IZQ = plano1(MUSICA.k265.lh);
  const activa = { vivo: true };
  /* ---------- montaje ---------- */
  ES({ fondo: 'estudio-dia', tira: 2, kb: false, bach: null });
  const root = el('div', '', V.E); root.id = 'ee';
  root.innerHTML = '<div id="ee-esc">' +
    '<div class="ee-capa" id="ee-cF"><img class="ee-bg" src="' + EE_DIR + 'noche-blur.webp" alt=""></div>' +
    '<div class="ee-capa" id="ee-cP"><div class="ee-pj" id="ee-bach" style="left:779px;top:205px;width:622px;height:597px"></div></div>' +
    '<div id="ee-vin"></div><canvas id="ee-motas" width="800" height="450" style="width:1600px;height:900px"></canvas>' +
    '<div id="ee-cielo"><svg id="ee-svg" viewBox="0 0 1600 900"></svg></div>' +
    '<div id="ee-cart"><i></i><span></span></div><div id="ee-teclado"><div id="ee-kb"></div></div><div id="ee-velo"></div></div>';
  const $e = q => root.querySelector(q);
  function medir() { const z = Math.min(1280 / 1600, V.H / 900); $e('#ee-esc').style.transform = 'scale(' + z + ') translate(-50%,-50%)'; }
  medir(); addEventListener('resize', medir);

  /* ---------- audio: el mismo contexto de la app (así la pausa lo congela) y todo el tiempo sale del reloj virtual ---------- */
  A.iniciar();
  const ac = A.listo ? KitSonido.contexto() : null, bus = {}, buf = {}, niv = {}, fuentes = new Set(); let fin = null;
  if (ac) { fin = ac.createDynamicsCompressor(); fin.connect(ac.destination); for (const [n, g] of [['voz', 1], ['piano', .85]]) { bus[n] = ac.createGain(); bus[n].gain.value = g; bus[n].connect(fin); } }
  const now = () => T.vt;
  const aud = vt => A.deVirtual(vt || T.vt); // instante virtual → reloj de audio
  const dur = id => buf[id] ? buf[id].duration : (Voz.dur[id] || 3);
  async function cargar() {
    const claves = [...new Set([...EE_SONIDOS, ...Object.keys(L)])];
    const sonidos = !ac ? [] : claves.map(async c => {
      try { const r = await fetch(EE_DIR + c + '.mp3'); if (!r.ok) return; const b = await r.arrayBuffer(); buf[c] = await new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }); } catch (e) { console.warn('escena: sonido ' + c, e); }
    });
    const fotos = [...root.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(() => { }) : Promise.resolve());
    await M.espera(listo => { Promise.all(sonidos.concat(fotos)).then(() => listo()); });
    for (const c of Object.keys(L)) { if (!buf[c]) continue; const d = buf[c].getChannelData(0), p = Math.floor(buf[c].sampleRate * .05), a = []; let mx = 0; for (let i = 0; i < d.length; i += p) { let s = 0; for (let j = i; j < Math.min(d.length, i + p); j++) s += d[j] * d[j]; const r = Math.sqrt(s / p); a.push(r); mx = Math.max(mx, r); } niv[c] = a.map(x => x / (mx || 1)); }
  }
  function son(c, b, at, vol = 1, rate = 1) { if (!ac || !buf[c]) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[c]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(bus[b]); s.start(aud(at)); fuentes.add(s); s.onended = () => fuentes.delete(s); s.g = g; return s; }
  /* el colchón de la bienvenida: entra con el destello del comienzo y vuelve con las estrellas */
  let pad = null;
  function padEntra(v) { padSale(.05); if (!ac || !buf.pad) return; const t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter(), s = ac.createBufferSource(); s.buffer = buf.pad; s.loop = true; s.loopStart = .2; s.loopEnd = 25.2; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(9000, t + 2.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 1.8); s.connect(f); f.connect(g); g.connect(bus.voz); s.start(t, .2); fuentes.add(s); s.onended = () => fuentes.delete(s); pad = { g, s }; }
  function padSale(d = 2) { if (!pad) return; const p = pad, t = ac.currentTime; pad = null; const v = p.g.gain.value; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(v, t); p.g.gain.setTargetAtTime(0, t, d / 4); p.s.stop(t + d + .1); }

  /* ---------- esperas cancelables (M.cancelar las corta) ---------- */
  const hasta = t => dormir(Math.max(0, t - T.vt));
  const dorm = s => dormir(s);
  const cuando = async (f, tope = 1e9) => { const tf = T.vt + tope; while (!f() && T.vt < tf) await dormir(.05); };
  let prog = []; // lo programado: f recibe el instante virtual en que debe sonar
  const programa = (at, f) => prog.push(T.en(Math.max(0, at - T.vt - .07 * T.vel), () => f(Math.max(at, T.vt))));
  const luego = (s, f) => prog.push(T.en(s, f));
  const corta = () => { prog.forEach(T.cancelar); prog = []; };
  // animaciones del navegador: siguen la velocidad del reloj y se detienen con la pausa
  const anim = (e, kf, op) => { const a = e.animate(kf, { fill: 'forwards', easing: 'ease-in-out', ...op }); a.playbackRate = T.vel; if (C.pausa) a.pause(); return a; };

  /* ---------- personajes ---------- */
  const B = $e('#ee-bach'), img = {};
  const bocas = ['cerrada', 'media', 'abierta'].flatMap(b => [b, b + '-ojos-cerrados']);
  [...bocas, 'escucha'].forEach(n => { const i = new Image(); i.src = EE_DIR + 'b-' + n + '.webp'; i.alt = ''; B.appendChild(i); img[n] = i; });
  const S = { habla: null, cam: null, ret: null };
  let ojB = [3, 3.14];
  const poner = n => { for (const c in img) img[c].classList.toggle('on', c === n); };
  const plano = n => { const p = PL[n]; S.cam = { x: p[0], y: p[1], z: p[2] }; }; // encuadre fijo: el piano manda; Bach, de medio cuerpo, a la derecha

  /* ---------- dibujo ---------- */
  const cx = $e('#ee-motas').getContext('2d'), motas = [...Array(46)].map(() => ({ x: Math.random() * 800, y: Math.random() * 450, r: .6 + Math.random() * 1.7, v: 3 + Math.random() * 7, f: Math.random() * 6 }));
  function capa(q, d) { const c = S.cam, z = 1 + (c.z - 1) * d, x = 800 + (c.x - 800) * d, y = 450 + (c.y - 450) * d; let tx = 800 - x * z, ty = 450 - y * z; tx = Math.min(0, Math.max(1600 - 1600 * z, tx)); ty = Math.min(0, Math.max(900 - 900 * z, ty)); $e(q).style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')'; }
  let raf = 0, vtUlt = T.vt, pUlt = performance.now(), detenidas = [];
  function cuadro() {
    if (!activa.vivo) return; raf = requestAnimationFrame(cuadro);
    root.classList.toggle('ee-quieto', !!C.pausa); // la pausa de la app congela también las animaciones de las teclas y las estrellas
    if (C.pausa && !detenidas.length) detenidas = root.getAnimations({ subtree: true }).filter(a => a.playState === 'running').map(a => { a.pause(); return a; });
    else if (!C.pausa && detenidas.length) { detenidas.forEach(a => { try { a.play(); } catch (e) { } }); detenidas = []; }
    if (C.pausa || T.congelado) return;
    const p = performance.now(); if (T.vt !== vtUlt) { vtUlt = T.vt; pUlt = p; }
    const t = T.vt + Math.min(.016, (p - pUlt) / 1000) * T.vel, rt = t;
    capa('#ee-cF', .86); capa('#ee-cP', 1);
    if (rt > ojB[1]) { ojB = [rt + 2.4 + Math.random() * 3, 0]; ojB[1] = ojB[0] + .14; }
    let n; if (S.habla && t < S.habla.t0 + dur(S.habla.k)) { const a = (niv[S.habla.k] || [])[Math.max(0, Math.floor((t - S.habla.t0) / .05))] || 0; n = a > .5 ? 'abierta' : a > .16 ? 'media' : 'cerrada'; } else { S.habla = null; n = 'cerrada'; }
    if (rt > ojB[0]) n += '-ojos-cerrados'; poner(n); if (n !== S.ret) { S.ret = n; $e('#ee-cart i').style.backgroundImage = 'url(' + EE_DIR + 'b-' + n + '.webp)'; }
    B.style.transform = 'scale(1,' + (1 + Math.sin(rt * 1.7) * .004) + ')';
    cx.clearRect(0, 0, 800, 450); for (const m of motas) { m.y -= m.v / 60; m.x += Math.sin(rt * .5 + m.f) * .12; if (m.y < -5) { m.y = 455; m.x = Math.random() * 800; } cx.globalAlpha = .22 + .3 * (.5 + .5 * Math.sin(rt + m.f)); cx.fillStyle = '#fff0c0'; cx.beginPath(); cx.arc(m.x, m.y, m.r, 0, 7); cx.fill(); }
  }

  /* ---------- teclado de la escena (DO4–DO5, grande): sus toques entran por el motor, igual que el piano MIDI y el del computador ---------- */
  const kb = $e('#ee-kb'), tec = {};
  { const bl = []; for (let n = 60; n <= 72; n++) if (!esNegra(n)) bl.push(n); const w = 100 / bl.length; bl.forEach((n, i) => { const e = el('div', 'ee-bl', kb); e.style.left = i * w + '%'; e.style.width = w + '%'; tec[n] = e; if ([0, 2, 5, 7, 9].includes(n % 12) && n < 72) { const g = el('div', 'ee-ng', kb); g.style.left = (i + 1) * w - w * .3 + '%'; g.style.width = w * .6 + '%'; tec[n + 1] = g; } }); }
  const abajo = new Set();
  for (const n in tec) {
    const e = tec[n];
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) { } abajo.add(+n); Entrada._nota(+n, 90, true, performance.now(), 'pantalla'); });
    for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(x, () => { if (abajo.delete(+n)) Entrada._nota(+n, 0, false, performance.now(), 'pantalla'); });
  }
  let oye = null; const viv = new Set(); // teclas que el niño tiene oprimidas
  Esc.libre = e => { viv.add(e.n); if (tec[e.n]) tec[e.n].classList.add('abajo'); if (oye) oye(e.n, e.tv, e); };
  const fz = e => e.fuente === 'midi' || e.fuente === 'simulado' ? e.fuerza : null; // para el registro: la pantalla y el computador no miden fuerza
  EscenaEstrellita.suelta = n => { if (!viv.delete(n)) return; if (tec[n]) tec[n].classList.remove('abajo'); };
  const brilla = n => { for (const k in tec) { tec[k].classList.toggle('pide', +k === n); tec[k].classList.remove('fuerte'); } };
  // lo que se espera del niño (el simulado de las pruebas lee C.arr)
  function pide(paso, modo, esperando) { Object.assign(C.arr, { paso: 'escena ' + paso, serial: (C.arr.serial || 0) + 1, modo, esperando, pulsos: null, idx: 0, diag: false, fuerza: null, control: null, sostSeg: 0 }); }
  const nada = () => { C.arr.esperando = []; C.arr.modo = null; };
  /* una nota de Bach: suena en el reloj de audio (o en el piano del niño si papá eligió «Mi piano») */
  const ZP = [36, 39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75];
  function piano(n, at, d, v, cae = .14) {
    if (Mus.aMidi()) { Salida.nota(n, Math.round(v * 100), aud(at), d); return; }
    const z = ZP.reduce((a, b) => Math.abs(b - n) < Math.abs(a - n) ? b : a), s = son('p' + z, 'piano', at, v, 2 ** ((n - z) / 12)); if (s) { s.g.gain.setTargetAtTime(0, aud(at + d), cae); s.stop(aud(at + d) + .9); }
  }
  // la mano derecha que toca Bach: la tecla se enciende con ella
  function bach(n, at, d, v) {
    programa(at, t => { piano(n, t, d, v); if (tec[n]) tec[n].classList.add('abajo'); });
    programa(at + d - .07, () => { if (tec[n] && !viv.has(n)) tec[n].classList.remove('abajo'); });
  }
  /* la izquierda de Bach: suena, pero no mueve las teclas del niño */
  const grave = (n, at, d, v) => programa(at, t => piano(n, t, d * .96, v, .12));

  /* ---------- piezas de pantalla ---------- */
  const tecl = v => { $e('#ee-teclado').classList.toggle('on', v); $e('#ee-cart').classList.toggle('bajo', !v); };
  async function dice(id, extra = .25) {
    S.habla = { k: id, t0: now() + .05 }; const s = son(id, 'voz', S.habla.t0, VOL[id] || 1);
    $e('#ee-cart span').textContent = L[id]; $e('#ee-cart').classList.add('on'); lg('frase', { id, quien: 'bach' }); (C.frases = C.frases || []).push(id);
    await M.espera(listo => { const x = T.en(.05 + dur(id) + extra, listo); Voz.actual = { a: null, id, salta: () => { T.cancelar(x); try { s && s.stop(); } catch (e) { } S.habla = null; listo(); } }; }); // «Saltar frase» del modo padres
    Voz.actual = null; $e('#ee-cart').classList.remove('on');
  }
  const turno = q => { const k = $e('#ee-teclado').classList; k.toggle('mio', q === 'bach'); k.toggle('tuyo', q === 'nino'); };

  /* ---------- el niño toca la melodía entera; Bach lo sigue ---------- */
  async function cancion(m) {
    const N = DER.length; let i = 0, b = TM.pulso_nino_seg, ant = null, ult = now(), avisos = 0, mal = false, limpias = 0, fallos = 0;
    turno('nino'); brilla(DER[0][0]); pide(m.id, 'espera', DER.map(x => x[0]));
    Quieto.poner([[180, 3]]); // tres minutos sin tocar: la pausa de siempre
    const F = Registro.abrir({ ej: dat.ref + '-' + m.id, tipo: 'obra', hab: 'estrellita', guia: 'tecla' });
    oye = (n, t, ev) => {
      ult = t; if (i >= N) return; F.nota(DER[i][0], n, { luz: !!tec[DER[i][0]] && tec[DER[i][0]].classList.contains('pide'), fuerza: fz(ev) }); if (n !== DER[i][0]) { fallos++; mal = true; return; }
      const [, q, d] = DER[i]; if (ant && q - ant.q > .7) { const x = (t - ant.t) / (q - ant.q); if (x < 1.6) b = Math.max(.4, Math.min(1.1, b * .6 + x * .4)); } ant = { t, q };
      const sig = i + 1 < N ? DER[i + 1][1] : q + d; for (const [n2, p, l] of IZQ) if (p >= q && p < sig) grave(n2, t + (p - q) * b, l * b, .42);
      if (!mal) limpias++; mal = false; i++; C.arr.idx = i; brilla(-1); if (i < N) { const k = i; luego(q % 1 ? .06 : .13, () => { if (i === k && oye) brilla(DER[k][0]); }); } else oye = null;
    };
    try {
      while (i < N) {
        await cuando(() => i >= N, .25); const z = now() - ult;
        if (z > TM.brilla_fuerte_seg && i < N && tec[DER[i][0]].classList.contains('pide')) { tec[DER[i][0]].classList.add('fuerte'); F.ayuda(1); }
        if (i < N && z > TM.aviso_seg + avisos * TM.repite_seg && avisos < 2) { avisos++; await dice(m.voz_aviso, 0); }
      }
      F.cerrar('completo');
    } finally { F.cerrar('cortado'); }
    oye = null; nada(); brilla(-1); Quieto.parar(); await cuando(() => !viv.size, 2); turno(null);
    // queda anotada en el registro de la clase, como los demás ejercicios: «aciertos» = notas sin ninguna tecla equivocada antes
    cierraEj({ tag: dat.titulo + ' · ' + m.nombre, modo: 'espera', total: N, aciertos: limpias, fallos, ok: true, intentos: 1, demos: 0 });
  }

  /* ---------- las estrellas: una sola vez, al final, y pocas (una al cierre de cada tramo de la canción) ---------- */
  function cielo(cuantas) {
    const largo = DER.reduce((a, [, q, d]) => Math.max(a, q + d), 0);
    const P = [...Array(cuantas)].map((_, k) => [...DER].reverse().find(x => x[1] < (k + 1) * largo / cuantas)).map(([n, q]) => [110 + q / 47 * 1380, 560 - (n - 60) / 9 * 360]);
    let h = '<defs><radialGradient id="ee-gE"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs>';
    for (let k = 0; k < 24; k++) { const x = (k * 397) % 1600, y = (k * 211 + k * k * 7) % 880; h += `<circle cx="${x}" cy="${y}" r="${1 + k % 3 * .6}" fill="#cfd8ff" opacity="${.18 + k % 4 * .08}"/>`; }
    h += `<polyline id="ee-hilo" points="${P.map(p => p.map(v => v.toFixed(1)).join()).join(' ')}" fill="none" stroke="#e8b93c" stroke-width="3" stroke-opacity=".6" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>`;
    P.forEach(([x, y]) => { let p = ''; for (let i = 0; i < 10; i++) { const g = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? 10 : 23; p += (x + Math.cos(g) * R).toFixed(1) + ',' + (y + Math.sin(g) * R).toFixed(1) + ' '; } h += `<g class="ee-es" opacity="0"><circle cx="${x}" cy="${y}" r="44" fill="url(#ee-gE)"/><polygon points="${p}" fill="#ffd866" stroke="#c98c14" stroke-width="1.6" stroke-linejoin="round"/></g>`; });
    $e('#ee-svg').innerHTML = h; $e('#ee-cielo').classList.add('on');
  }

  /* ---------- la escena, momento por momento ---------- */
  const MOM = {
    async conoces(m) {
      padEntra(.12); anim($e('#ee-velo'), [{ opacity: 1 }, { opacity: 0 }], { duration: 2400 }); await dorm(1.7); tecl(true); await dorm(.6); await dice(m.voz, .1); padSale(1.6);
      turno('bach'); const t = now() + .15, P = TM.paso_seg, q1 = m.negras;
      for (const [n, q, d] of DER) if (q < q1) bach(n, t + q * P, d * P * .94, .72);
      for (const [n, q, d] of IZQ) if (q < q1) grave(n, t + q * P, d * P, .4);
      await hasta(t + q1 * P + .25); turno(null); await dorm(.3);
    },
    async conmigo(m) { tecl(true); await dorm(.2); await dice(m.voz, 0); await cancion(m); await dorm(.7); },
    async estrellas(m) {
      tecl(false); $e('#ee-cP').classList.add('va'); padEntra(.2); cielo(m.estrellas); await dorm(1.5);
      root.querySelectorAll('.ee-es').forEach((e, i) => anim(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: i * 500 })); await dorm(3.4);
      anim($e('#ee-hilo'), [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 2200 }); await dorm(1.5); await dice(m.voz, 1.6); padSale(2.4); await dorm(1.6);
    },
  };
  // cada momento empieza con la pantalla limpia (por si el editor cambia el orden)
  const limpia = () => { $e('#ee-cP').classList.remove('va'); $e('#ee-cielo').classList.remove('on'); $e('#ee-cart').classList.remove('on'); brilla(-1); turno(null); };

  /* ---------- correr y recoger ---------- */
  try {
    await cargar();
    plano(dat.momentos[0].plano); poner('cerrada'); cuadro(); root.classList.add('ee-ver');
    for (const m of dat.momentos) {
      if (!MOM[m.id]) throw new Error('escena estrellita: momento desconocido ' + m.id);
      lg('escena', { momento: m.id }); limpia(); plano(m.plano); await MOM[m.id](m);
    }
    root.classList.remove('ee-ver'); await dorm(.6);
  } finally {
    // salida (terminó, «saltar momento», reiniciar o terminar la clase): ni temporizadores, ni sonido, ni DOM
    activa.vivo = false; cancelAnimationFrame(raf); removeEventListener('resize', medir); corta(); oye = null; Esc.libre = null; EscenaEstrellita.suelta = null; Quieto.parar(); Voz.actual = null; nada();
    abajo.forEach(n => Entrada._nota(n, 0, false, performance.now(), 'pantalla')); abajo.clear(); viv.clear();
    for (const s of fuentes) { try { s.stop(); } catch (e) { } } fuentes.clear(); pad = null; if (fin) { try { fin.disconnect(); } catch (e) { } }
    root.getAnimations({ subtree: true }).forEach(a => a.cancel()); root.remove();
  }
}

const EscenaEstrellita = { suelta: null };
Entrada.on(ev => { if (!ev.on && EscenaEstrellita.suelta) EscenaEstrellita.suelta(ev.nota); });
ESCENAS.estrellita = escenaEstrellita;
