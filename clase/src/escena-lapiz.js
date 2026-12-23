'use strict';
// =====================================================================
//  ESCENA JUGABLE «Hora del lápiz» (1.1.7): Bach escribe en su cuaderno y el niño en su hoja de papel: los números de sus dedos, los colores
//  de DO, RE y MI y las cuatro negras; al final se asoma Mozart. Es la escena aprobada (charlas/escena-1-1-7/index.html) dentro del motor:
//  momento de clase de tipo «escena» con ref «lapiz». Lo editable (orden de los momentos, voces, tiempos, tema de Mozart) viene en los datos
//  de la clase; la hoja se dibuja en clase/guia/hoja-lapiz.js (la misma que se imprime).
//  Del motor usa: el reloj virtual T (pausa, velocidad de pruebas), M (cancelar), las notas por Entrada → Esc.libre (cualquier tecla = «terminé»),
//  Quieto, cierraEj, reg().lapiz (el tiempo de lápiz no es de piano) y C.arr (niño simulado). Se monta bajo #lz y al salir no deja nada.
//  Imágenes y sonidos: web/clase/escenas/lapiz/ (los copia build-clase.js).
// =====================================================================
const EH_DIR = 'escenas/lapiz/';
const EH_SONIDOS = ['p72', 'p75', 'pad', 'risa']; // propios de la escena (clase/escenas/lapiz/)
const EH_SFX = ['pagina', 'pluma']; // efectos que ya están en clase/sfx/

async function escenaLapiz(dat) {
  const L = dat.lineas, VOL = dat.volumen || {}, TM = dat.tiempos;
  const activa = { vivo: true };
  /* ---------- montaje ---------- */
  ES({ fondo: 'estudio-dia', tira: 1, kb: false, bach: null });
  const root = el('div', '', V.E); root.id = 'lz';
  root.innerHTML = '<div id="lz-esc"><img id="lz-fondo" src="' + EH_DIR + 'dia-blur.webp" alt=""><div id="lz-bach"></div>' +
    '<div id="lz-rayos"></div><div id="lz-vin"></div><canvas id="lz-motas" width="800" height="450"></canvas>' +
    '<div id="lz-papel"></div><div id="lz-puerta"><img src="' + EH_DIR + 'puerta.webp" alt=""></div><div id="lz-cart"><i></i><span></span></div></div>';
  const $e = q => root.querySelector(q), todos = q => root.querySelectorAll(q);
  function medir() { const z = Math.min(1280 / 1600, V.H / 900); $e('#lz-esc').style.transform = 'scale(' + z + ') translate(-50%,-50%)'; }
  medir(); addEventListener('resize', medir);
  /* la hoja del niño (la misma que se imprime) */
  const Q = $e('#lz-papel');
  Q.innerHTML = HojaLapiz.svg({ nino: S_() === 'david' ? 'David' : 'Sarah', base: 'arte/' });

  /* ---------- audio: el mismo contexto de la app (así la pausa lo congela) y todo el tiempo sale del reloj virtual ---------- */
  A.iniciar();
  const ac = A.listo ? KitSonido.contexto() : null, bus = {}, buf = {}, niv = {}, fuentes = new Set(); let fin = null;
  if (ac) {
    fin = ac.createDynamicsCompressor(); fin.connect(ac.destination);
    for (const [n, g] of [['voz', 1], ['fx', .45], ['lejos', .5]]) { bus[n] = ac.createGain(); bus[n].gain.value = g; }
    bus.voz.connect(fin); bus.fx.connect(fin);
    // lo que suena al otro lado de la puerta: apagado, hasta que la vemos abierta
    bus.velo = ac.createBiquadFilter(); bus.velo.type = 'lowpass'; bus.velo.frequency.value = 700; bus.lejos.connect(bus.velo); bus.velo.connect(fin);
  }
  const now = () => T.vt;
  const aud = vt => A.deVirtual(vt || T.vt); // instante virtual → reloj de audio
  const dur = id => buf[id] ? buf[id].duration : (Voz.dur[id] || 3);
  async function cargar() {
    const claves = [...new Set([...EH_SONIDOS, ...EH_SFX, ...Object.keys(L)])];
    const sonidos = !ac ? [] : claves.map(async c => {
      try { const r = await fetch(EH_DIR + c + '.mp3'); if (!r.ok) return; const b = await r.arrayBuffer(); buf[c] = await new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }); } catch (e) { console.warn('escena: sonido ' + c, e); }
    });
    const fotos = [...todos('img')].map(i => i.decode ? i.decode().catch(() => { }) : Promise.resolve());
    await M.espera(listo => { Promise.all(sonidos.concat(fotos)).then(() => listo()); });
    for (const c of Object.keys(L)) { if (!buf[c]) continue; const d = buf[c].getChannelData(0), p = Math.floor(buf[c].sampleRate * .05), a = []; let mx = 0; for (let i = 0; i < d.length; i += p) { let s = 0; for (let j = i; j < Math.min(d.length, i + p); j++) s += d[j] * d[j]; const r = Math.sqrt(s / p); a.push(r); mx = Math.max(mx, r); } niv[c] = a.map(x => x / (mx || 1)); }
  }
  function son(c, b, at, vol = 1, rate = 1, off = 0) { if (!ac || !buf[c]) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[c]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(bus[b]); s.start(aud(at), off); fuentes.add(s); s.onended = () => fuentes.delete(s); s.g = g; return s; }
  /* el colchón de la bienvenida, muy suave, mientras el niño trabaja */
  let pad = null;
  function padEntra(v) { padSale(.05); if (!ac || !buf.pad) return; const t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter(), s = ac.createBufferSource(); s.buffer = buf.pad; s.loop = true; s.loopStart = .2; s.loopEnd = 25.2; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(9000, t + 2.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 1.8); s.connect(f); f.connect(g); g.connect(bus.voz); s.start(t, .2); fuentes.add(s); s.onended = () => fuentes.delete(s); pad = { g, s }; }
  function padSale(d = 2) { if (!pad) return; const p = pad, t = ac.currentTime; pad = null; const v = p.g.gain.value; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(v, t); p.g.gain.setTargetAtTime(0, t, d / 4); p.s.stop(t + d + .1); }
  /* el tema de Mozart (K. 265, compases 1 a 16; viene en los datos), a toda carrera y al otro lado de la puerta */
  function correMozart(t, paso) {
    for (const [n, b] of dat.tema) if (b < 16) { const z = Math.abs(n - 72) <= Math.abs(n - 75) ? 72 : 75, s = son('p' + z, 'lejos', t + b * paso, .75, 2 ** ((n - z) / 12)); if (s) { s.g.gain.setTargetAtTime(0, aud(t + b * paso + paso * 1.2), .12); s.stop(aud(t + b * paso) + 1); } }
  }

  /* ---------- esperas cancelables (M.cancelar las corta) ---------- */
  const dorm = s => dormir(s);
  const cuando = async (f, tope = 1e9) => { const tf = T.vt + tope; while (!f() && T.vt < tf) await dormir(.05); };
  let prog = []; // lo programado: f recibe el instante virtual en que debe sonar
  const programa = (at, f) => prog.push(T.en(Math.max(0, at - T.vt - .07 * T.vel), () => f(Math.max(at, T.vt))));
  const corta = () => { prog.forEach(T.cancelar); prog = []; };

  /* ---------- Bach ---------- */
  const B = $e('#lz-bach'), img = {};
  ['cerrada', 'media', 'abierta'].flatMap(b => [b, b + '-ojos-cerrados']).forEach(n => { const i = new Image(); i.src = EH_DIR + 'e-' + n + '.webp'; i.alt = ''; B.appendChild(i); img[n] = i; });
  const S = { habla: null, ret: null };
  let ojB = [3, 3.14];
  const poner = n => { for (const c in img) img[c].classList.toggle('on', c === n); };

  /* ---------- dibujo ---------- */
  const cx = $e('#lz-motas').getContext('2d'), motas = [...Array(46)].map(() => ({ x: Math.random() * 800, y: Math.random() * 450, r: .6 + Math.random() * 1.7, v: 3 + Math.random() * 7, f: Math.random() * 6 }));
  let raf = 0, vtUlt = T.vt, pUlt = performance.now(), detenidas = [];
  function cuadro() {
    if (!activa.vivo) return; raf = requestAnimationFrame(cuadro);
    // la pausa de la app congela también las animaciones de la hoja y de la puerta
    if (C.pausa && !detenidas.length) detenidas = root.getAnimations({ subtree: true }).filter(a => a.playState === 'running').map(a => { a.pause(); return a; });
    else if (!C.pausa && detenidas.length) { detenidas.forEach(a => { try { a.play(); } catch (e) { } }); detenidas = []; }
    if (C.pausa || T.congelado) return;
    const p = performance.now(); if (T.vt !== vtUlt) { vtUlt = T.vt; pUlt = p; }
    const t = T.vt + Math.min(.016, (p - pUlt) / 1000) * T.vel, rt = t;
    if (rt > ojB[1]) { ojB = [rt + 2.4 + Math.random() * 3, 0]; ojB[1] = ojB[0] + .14; }
    let n; if (S.habla && t < S.habla.t0 + dur(S.habla.k)) { const a = (niv[S.habla.k] || [])[Math.max(0, Math.floor((t - S.habla.t0) / .05))] || 0; n = a > .5 ? 'abierta' : a > .16 ? 'media' : 'cerrada'; } else { S.habla = null; n = 'cerrada'; }
    if (rt > ojB[0]) n += '-ojos-cerrados'; poner(n); if (n !== S.ret) { S.ret = n; $e('#lz-cart i').style.backgroundImage = 'url(' + EH_DIR + 'b-' + n + '.webp)'; }
    B.style.transform = 'scale(1,' + (1 + Math.sin(rt * 1.7) * .004) + ')';
    cx.clearRect(0, 0, 800, 450); for (const m of motas) { m.y -= m.v / 60; m.x += Math.sin(rt * .5 + m.f) * .12; if (m.y < -5) { m.y = 455; m.x = Math.random() * 800; } cx.globalAlpha = .22 + .3 * (.5 + .5 * Math.sin(rt + m.f)); cx.fillStyle = '#fff0c0'; cx.beginPath(); cx.arc(m.x, m.y, m.r, 0, 7); cx.fill(); }
  }

  /* ---------- entrada: aquí no se toca música; una tecla (cualquiera) o un toque en la hoja dicen «terminé» ---------- */
  let hecho = null; const viv = new Set(); // teclas que el niño tiene oprimidas
  Esc.libre = e => { viv.add(e.n); if (hecho) hecho(); };
  EscenaLapiz.suelta = n => viv.delete(n);
  Q.addEventListener('pointerdown', ev => { ev.preventDefault(); if (hecho && !C.pausa) hecho(); });

  /* ---------- piezas de pantalla ---------- */
  const dicho = id => { lg('frase', { id, quien: 'bach' }); (C.frases = C.frases || []).push(id); };
  async function dice(id, extra = .25) {
    S.habla = { k: id, t0: now() + .05 }; const s = son(id, 'voz', S.habla.t0, VOL[id] || 1);
    $e('#lz-cart span').textContent = L[id]; $e('#lz-cart').classList.add('on'); dicho(id);
    await M.espera(listo => { const x = T.en(.05 + dur(id) + extra, listo); Voz.actual = { a: null, id, salta: () => { T.cancelar(x); try { s && s.stop(); } catch (e) { } S.habla = null; listo(); } }; }); // «Saltar frase» del modo padres
    Voz.actual = null; $e('#lz-cart').classList.remove('on');
  }
  /* la hoja: entera, o de cerca en un bloque */
  const K = 1100 / 210, BLQ = [...todos('.blq')];
  function entera() { Q.classList.remove('fija'); Q.style.transform = 'translate(330px,16px) scale(.485)'; }
  function deCerca(i) { const [y, a] = HojaLapiz.BLOQ[i]; BLQ.forEach((e, j) => e.classList.toggle('act', j === i)); Q.classList.add('fija'); Q.style.transform = 'translate(30px,' + Math.round(408 - (y + a / 2) * K) + 'px) scale(1)'; }
  const muestra = (c, v = true) => todos(c).forEach(e => e.classList.toggle('si', v));
  const roce = (d = .6, v = .4) => { const s = son('pluma', 'fx', 0, v, 1.1, .1 + Math.random() * .5); if (s) s.stop(aud(now() + d)); };
  function prepara(i) { if (!pad) padEntra(.1); Q.classList.add('on'); deCerca(i); muestra('.uno,.col,.neg', false); }

  /* el niño trabaja en su hoja: aquí no hay reloj. A los tres minutos Bach pregunta; a los cuatro, la pausa de siempre */
  async function trabaja(m) {
    let ya = false, avisado = false, rasgo = now() + 2.5; const t0 = now();
    hecho = () => { if (now() - t0 > TM.minimo_seg) ya = true; };
    // (el niño simulado de las pruebas lee C.arr; tarda como en «La guía en papel»)
    Object.assign(C.arr, { paso: 'escena hoja ' + m.id, serial: (C.arr.serial || 0) + 1, modo: 'guia', guiaMin: 22, esperando: [60], pulsos: null, idx: 0, diag: false, fuerza: null, control: null, sostSeg: 0 });
    Quieto.poner([[TM.pausa_seg, 3]]);
    while (!ya) {
      await cuando(() => ya, .2); if (ya) break;
      if (now() > rasgo) { roce(.9, .22); rasgo = now() + 4 + Math.random() * 4; }
      if (now() - t0 > TM.aviso_seg && !avisado) { avisado = true; await dice(dat.voz_aviso, 0); }
    }
    hecho = null; Quieto.parar(); C.arr.guiaMin = 0; C.arr.esperando = []; C.arr.modo = null;
    // lo escrito en papel no se puede medir: queda anotado como hecho, como los demás ejercicios
    cierraEj({ tag: dat.titulo + ' · ' + m.nombre, modo: 'espera', total: 1, aciertos: 1, fallos: 0, ok: true, intentos: 1, demos: 0 });
    await cuando(() => !viv.size, 1.2); await dorm(.35);
  }

  /* ---------- la escena, momento por momento ---------- */
  const MOM = {
    async hora(m) {
      Q.style.transition = 'none'; entera(); void Q.offsetWidth; Q.style.transition = ''; padEntra(.1); await dorm(.5); son('pagina', 'fx', 0, .9); Q.classList.add('on'); await dorm(.7); await dice(m.voz, .5);
    },
    async manos(m) {
      prepara(0); await dorm(1); todos('.uno').forEach((e, i) => programa(now() + .5 + i * .3, () => { e.classList.add('si'); if (i % 2 < 1) roce(.3); })); await dice(m.voz, .5); await dice(m.voz_sigue, .1); await trabaja(m);
    },
    async colores(m) {
      prepara(1); await dorm(1); const c = todos('.col'); [.7, 3.1, 5].forEach((d, i) => programa(now() + d, () => { c[i].classList.add('si'); roce(.8); })); await dice(m.voz, .2); await trabaja(m);
    },
    async negra(m) {
      prepara(2); await dorm(1); programa(now() + .7, () => { muestra('.neg'); roce(.9); }); await dice(m.voz, .2); await trabaja(m);
    },
    async mozart(m) {
      Q.classList.add('on'); entera(); muestra('.uno,.col,.neg'); padSale(4); await dorm(1.5); await dice(m.voz, .5);
      const t = now() + .1; if (ac) { bus.velo.frequency.cancelScheduledValues(ac.currentTime); bus.velo.frequency.setValueAtTime(700, ac.currentTime); }
      correMozart(t, m.paso_seg); son('risa', 'lejos', t + 1.5, .9); await dorm(2.3);
      $e('#lz-puerta').classList.add('on');
      const a = $e('#lz-puerta img').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }], { fill: 'forwards', easing: 'ease-in-out', duration: 6000 }); a.playbackRate = T.vel; if (C.pausa) a.pause();
      if (ac) { bus.velo.frequency.setValueAtTime(700, ac.currentTime); bus.velo.frequency.exponentialRampToValueAtTime(7000, aud(now() + 2.6)); }
      await dorm(5.2);
    },
  };

  /* ---------- correr y recoger ---------- */
  try {
    await cargar();
    poner('cerrada'); cuadro(); root.classList.add('lz-ver');
    for (const m of dat.momentos) {
      if (!MOM[m.id]) throw new Error('escena lapiz: momento desconocido ' + m.id);
      lg('escena', { momento: m.id }); $e('#lz-puerta').classList.remove('on');
      const t0 = T.vt; await MOM[m.id](m);
      if (m.id !== 'mozart') reg().lapiz = (reg().lapiz || 0) + (T.vt - t0); // el tiempo de lápiz no cuenta como tiempo de piano
    }
    root.classList.remove('lz-ver'); await dorm(.6);
  } finally {
    // salida (terminó, «saltar momento», reiniciar o terminar la clase): ni temporizadores, ni sonido, ni DOM
    activa.vivo = false; cancelAnimationFrame(raf); removeEventListener('resize', medir); corta(); hecho = null; Esc.libre = null; EscenaLapiz.suelta = null; Quieto.parar(); Voz.actual = null;
    C.arr.guiaMin = 0; C.arr.esperando = []; C.arr.modo = null; viv.clear();
    for (const s of fuentes) { try { s.stop(); } catch (e) { } } fuentes.clear(); pad = null; if (fin) { try { fin.disconnect(); } catch (e) { } }
    root.getAnimations({ subtree: true }).forEach(a => a.cancel()); root.remove();
  }
}

const EscenaLapiz = { suelta: null };
Entrada.on(ev => { if (!ev.on && EscenaLapiz.suelta) EscenaLapiz.suelta(ev.nota); });
ESCENAS.lapiz = escenaLapiz;
