'use strict';
// =====================================================================
//  ESCENA JUGABLE «EL FINAL, LOS TRES JUNTOS» (1.1.9): el niño toca Estrellita completa leyendo la partitura. Primera vuelta a su paso
//  (Bach le pone la izquierda y Mozart la melodía una octava arriba, detrás de cada nota: si él espera, la música espera); segunda
//  vuelta a tempo con Tic; después el aplauso de la clase (una sola vez, al final), la venia y la vela. Es la escena aprobada
//  (charlas/escena-1-1-9/index.html) dentro del motor: momento de clase de tipo «escena» con ref «final». Lo editable (momentos, voces,
//  tiempos, cámara) viene en los datos de la clase; la música sale de la partitura transcrita (MUSICA.k265, Mozart K. 265), una octava
//  abajo. Del motor usa: el reloj virtual T (pausa, velocidad de pruebas), M (cancelar), las notas por Entrada → Esc.libre (el sonido de
//  la tecla del niño lo pone el motor), Quieto, cierraEj y C.arr (niño simulado). Se monta bajo #ef (lienzo de 1600×900) y al salir no
//  deja nada. Imágenes y sonidos: web/clase/escenas/final/ (los copia build-clase.js).
// =====================================================================
const EF_DIR = 'escenas/final/';
const EF_SONIDOS = ['p36', 'p39', 'p42', 'p45', 'p48', 'p51', 'p54', 'p57', 'p60', 'p63', 'p66', 'p69', 'p72', 'p75', 'pad', 't1', 't2', 'yuju', 'aplauso', 'pagina']; // propios de la escena (clase/escenas/final/)
const EF_SFX = []; // no usa efectos de clase/sfx/
const EF_VOCAL = [0, .168, .175]; // dónde cae la vocal de «un» y de «dos»: esa es la que va con el clic

async function escenaFinal(dat) {
  const L = dat.lineas, VOL = dat.volumen || {}, TM = dat.tiempos, PASO = TM.paso_seg;
  // cada nota: [tecla, tiempo en que entra, cuánto dura]; 1 = negra
  const plano1 = mano => { let q = 0; const o = []; mano.forEach(c => c.forEach(([n, d]) => { o.push([n + dat.octava, q, d]); q += d; })); return o; };
  const DER = plano1(MUSICA.k265.rh), IZQ = plano1(MUSICA.k265.lh), FIN = DER[DER.length - 1][1] + DER[DER.length - 1][2]; // negras del tema (48)
  const activa = { vivo: true };
  /* ---------- montaje ---------- */
  ES({ fondo: 'estudio-dia', tira: 2, kb: false, bach: null });
  const root = el('div', '', V.E); root.id = 'ef';
  root.innerHTML = '<div id="ef-esc">' +
    '<div class="ef-capa" id="ef-cF"><img class="ef-bg" src="' + EF_DIR + 'sala-blur.webp" alt=""></div><div id="ef-tarde"></div>' +
    '<div class="ef-capa" id="ef-cP"><div class="ef-som" style="left:480px;top:758px;width:300px;height:46px"></div><div class="ef-som" style="left:975px;top:762px;width:230px;height:38px"></div>' +
    '<div class="ef-pj" id="ef-bach" style="left:257px;top:88px;width:746px;height:717px"></div><div class="ef-pj" id="ef-moz" style="left:779px;top:205px;width:622px;height:597px"></div></div>' +
    '<div id="ef-vin"></div><canvas id="ef-motas" width="800" height="450" style="width:1600px;height:900px"></canvas>' +
    '<div class="ef-luz" id="ef-l1" style="left:470px;top:-330px;width:900px;height:720px"></div>' +
    '<div id="ef-hoja"></div><div id="ef-grupo"><i id="ef-gm" style="top:262px"></i><i id="ef-gb" style="top:440px"></i></div><div id="ef-tic"></div>' +
    '<div id="ef-noche"><svg viewBox="0 0 200 480"><defs><radialGradient id="ef-hl"><stop offset="0" stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient><linearGradient id="ef-ce" x1="0" x2="1"><stop offset="0" stop-color="#d9b98a"/><stop offset=".45" stop-color="#fff3d6"/><stop offset="1" stop-color="#c39a62"/></linearGradient><linearGradient id="ef-or" x1="0" x2="1"><stop offset="0" stop-color="#8a5a12"/><stop offset=".45" stop-color="#f2c964"/><stop offset="1" stop-color="#8a5a12"/></linearGradient></defs><circle cx="100" cy="84" r="98" fill="url(#ef-hl)"/><g id="ef-llama"><path d="M100 28C122 64 126 84 122 98C117 120 83 120 78 98C74 84 82 62 100 28Z" fill="#ffb02e"/><path d="M100 62C112 84 113 94 109 103C105 113 95 113 91 103C87 94 90 82 100 62Z" fill="#fff4c4"/></g><path d="M100 106V128" stroke="#3b2412" stroke-width="4" stroke-linecap="round"/><path d="M76 128Q100 118 124 128V360H76Z" fill="url(#ef-ce)" stroke="#6b4a22" stroke-width="3"/><path d="M118 130c10 4 8 26 4 44c-3 8-9 4-8-4z" fill="#fff3d6"/><path d="M60 358H140L130 384H70ZM88 384H112L108 430H92ZM40 430H160L172 452H28Z" fill="url(#ef-or)" stroke="#5a3a0c" stroke-width="3" stroke-linejoin="round"/></svg></div>' +
    '<div id="ef-cart"><i></i><span></span></div><div id="ef-teclado"><div id="ef-kb"></div></div></div>';
  const $e = q => root.querySelector(q);
  function medir() { const z = Math.min(1280 / 1600, V.H / 900); $e('#ef-esc').style.transform = 'scale(' + z + ') translate(-50%,-50%)'; }
  medir(); addEventListener('resize', medir);

  /* ---------- audio: el mismo contexto de la app (así la pausa lo congela) y todo el tiempo sale del reloj virtual ---------- */
  A.iniciar();
  const ac = A.listo ? KitSonido.contexto() : null, bus = {}, buf = {}, niv = {}, fuentes = new Set(); let fin = null;
  if (ac) { fin = ac.createDynamicsCompressor(); fin.connect(ac.destination); for (const [n, g] of [['voz', 1], ['piano', .85], ['tic', .55], ['fx', .45]]) { bus[n] = ac.createGain(); bus[n].gain.value = g; bus[n].connect(fin); } }
  const now = () => T.vt;
  const aud = vt => A.deVirtual(vt || T.vt); // instante virtual → reloj de audio
  const dur = id => buf[id] ? buf[id].duration : (Voz.dur[id] || 3);
  async function cargar() {
    const claves = [...new Set([...EF_SONIDOS, ...Object.keys(L)])];
    const sonidos = !ac ? [] : claves.map(async c => {
      try { const r = await fetch(EF_DIR + c + '.mp3'); if (!r.ok) return; const b = await r.arrayBuffer(); buf[c] = await new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }); } catch (e) { console.warn('escena: sonido ' + c, e); }
    });
    const fotos = [...root.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(() => { }) : Promise.resolve());
    await M.espera(listo => { Promise.all(sonidos.concat(fotos)).then(() => listo()); });
    for (const c of Object.keys(L)) { if (!buf[c]) continue; const d = buf[c].getChannelData(0), p = Math.floor(buf[c].sampleRate * .05), a = []; let mx = 0; for (let i = 0; i < d.length; i += p) { let s = 0; for (let j = i; j < Math.min(d.length, i + p); j++) s += d[j] * d[j]; const r = Math.sqrt(s / p); a.push(r); mx = Math.max(mx, r); } niv[c] = a.map(x => x / (mx || 1)); }
  }
  function son(c, b, at, vol = 1, rate = 1) { if (!ac || !buf[c]) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[c]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(bus[b]); s.start(aud(at)); fuentes.add(s); s.onended = () => fuentes.delete(s); s.g = g; return s; }
  function tono(b, f, at, d, v, tipo = 'sine') { if (!ac) return; const t = aud(at), o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(bus[b]); o.start(t); o.stop(t + d + .02); fuentes.add(o); o.onended = () => fuentes.delete(o); }
  const clic = (at, uno) => { tono('tic', uno ? 1568 : 1175, at, .07, uno ? .5 : .38, 'triangle'); tono('tic', 2800, at, .018, .3); };
  const hola = at => [1047, 1319, 1568].forEach((f, i) => tono('fx', f, at + i * .12, .2, .35, 'triangle')); // la llegada de Tic
  /* el colchón (pad «organo»), igual que en la escena aprobada */
  let pad = null;
  function padEntra(v = .2) { padSale(.05); if (!ac || !buf.pad) return; const t = aud(), g = ac.createGain(), f = ac.createBiquadFilter(), s = ac.createBufferSource(); s.buffer = buf.pad; s.loop = true; s.loopStart = .2; s.loopEnd = 28.2; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(9000, t + 2.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 1.8); s.connect(f); f.connect(g); g.connect(bus.voz); s.start(t, .2); fuentes.add(s); s.onended = () => fuentes.delete(s); pad = { g, s }; }
  function padSale(d = 2) { if (!pad) return; const p = pad, t = aud(); pad = null; const v = p.g.gain.value; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(v, t); p.g.gain.setTargetAtTime(0, t, d / 4); p.s.stop(t + d + .1); }

  /* ---------- esperas cancelables (M.cancelar las corta) ---------- */
  const hasta = t => dormir(Math.max(0, t - T.vt));
  const dorm = s => dormir(s);
  const cuando = async (f, tope = 1e9) => { const tf = T.vt + tope; while (!f() && T.vt < tf) await dormir(.05); };
  let prog = []; // lo programado: f recibe el instante virtual en que debe pasar
  const programa = (at, f) => prog.push(T.en(Math.max(0, at - T.vt - .07 * T.vel), () => f(Math.max(at, T.vt)))); // sonidos: se agendan un poco antes en el reloj de audio
  const despues = (at, f) => prog.push(T.en(Math.max(0, at - T.vt), f)); // lo que se ve o se juzga: a su hora
  const corta = () => { prog.forEach(T.cancelar); prog = []; };
  // animaciones del navegador: siguen la velocidad del reloj y se detienen con la pausa
  const anim = (q, kf, d) => { const a = $e(q).animate(kf, { fill: 'forwards', easing: 'ease-in-out', duration: Math.max(.01, d) * 1000 }); a.playbackRate = T.vel; if (C.pausa) a.pause(); return a; };

  /* ---------- personajes: Mozart (m), Bach (b) y Tic, que vuela y cuyo cuerpo es el péndulo del pulso ---------- */
  const foto = (caja, mapa, pref, n) => { const i = new Image(); i.src = EF_DIR + pref + '-' + n + '.webp'; i.alt = ''; caja.appendChild(i); mapa[n] = i; };
  const CARAS = ['cerrada', 'media', 'abierta'].flatMap(b => [b, b + '-ojos-cerrados']);
  const GENTE = { m: { el: $e('#ef-moz'), img: {}, oj: [3, 3.14] }, b: { el: $e('#ef-bach'), img: {}, oj: [4.2, 4.34] } };
  for (const q in GENTE) CARAS.forEach(n => foto(GENTE[q].el, GENTE[q].img, q, n));
  [['m', 'celebra'], ['m', 'venia'], ['b', 'aplaude']].forEach(([q, n]) => foto(GENTE[q].el, GENTE[q].img, q, n));
  const Ti = $e('#ef-tic'), timg = {}; CARAS.concat('celebra').forEach(n => foto(Ti, timg, 't', n));
  const K = { x: -250, y: 200, z: .9, de: null, a: null, t: 0, d: 1, pose: null, habla: -9, lat: -9, per: PASO, n: 0, oj: [2, 2.12], m: null };
  const volar = (x, y, z, d = 1.5) => { if (d) { K.de = { x: K.x, y: K.y, z: K.z }; K.a = { x, y, z }; K.t = T.vt; K.d = d; } else Object.assign(K, { x, y, z, de: null }); };
  const S = { habla: null, venia: 0, veniaB: 0, toco: false, ret: {} };
  // la cara de Bach en la cartela y las dos del costado siguen sus gestos
  const cara = (e, q) => { const g = GENTE[q]; if (g.pose) return; const u = 'url(' + EF_DIR + q + '-' + (g.n || 'cerrada') + '.webp)'; if (S.ret[e] !== u) { S.ret[e] = u; $e(e).style.backgroundImage = u; } };

  /* ---------- dibujo (el encuadre de los tres no se mueve) ---------- */
  const CAM = { x: dat.planos.dos[0], y: dat.planos.dos[1], z: dat.planos.dos[2] };
  const suave = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (u * 6 - 15) + 10);
  const cx = $e('#ef-motas').getContext('2d'), motas = [...Array(46)].map(() => ({ x: Math.random() * 800, y: Math.random() * 450, r: .6 + Math.random() * 1.7, v: 3 + Math.random() * 7, f: Math.random() * 6 }));
  function capa(q, d) { const c = CAM, z = 1 + (c.z - 1) * d, x = 800 + (c.x - 800) * d, y = 450 + (c.y - 450) * d; let tx = 800 - x * z, ty = 450 - y * z; tx = Math.min(0, Math.max(1600 - 1600 * z, tx)); ty = Math.min(0, Math.max(900 - 900 * z, ty)); $e(q).style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')'; }
  let raf = 0, vtUlt = T.vt, pUlt = performance.now(), prevT = T.vt, detenidas = [];
  function cuadro() {
    if (!activa.vivo) return; raf = requestAnimationFrame(cuadro);
    root.classList.toggle('ef-quieto', !!C.pausa); // la pausa de la app congela también las animaciones de las teclas y la llama
    if (C.pausa && !detenidas.length) detenidas = root.getAnimations({ subtree: true }).filter(a => a.playState === 'running').map(a => { a.pause(); return a; });
    else if (!C.pausa && detenidas.length) { detenidas.forEach(a => { try { a.play(); } catch (e) { } }); detenidas = []; }
    if (C.pausa || T.congelado) return;
    const p = performance.now(); if (T.vt !== vtUlt) { vtUlt = T.vt; pUlt = p; }
    const t = T.vt + Math.min(.016, (p - pUlt) / 1000) * T.vel, rt = t, dt = Math.min(.05, Math.max(0, t - prevT)); prevT = t;
    capa('#ef-cF', .86); capa('#ef-cP', 1);
    if (S.habla && t >= S.habla.t0 + dur(S.habla.k)) S.habla = null;
    for (const q in GENTE) {
      const g = GENTE[q]; if (rt > g.oj[1]) { const z = rt + 2.4 + Math.random() * 3; g.oj = [z, z + .14]; }
      const habla = S.habla && S.habla.q === q; let n = 'cerrada'; if (g.pose && !habla) n = g.pose; else if (habla) { const a = (niv[S.habla.k] || [])[Math.max(0, Math.floor((t - S.habla.t0) / .05))] || 0; n = a > .5 ? 'abierta' : a > .16 ? 'media' : 'cerrada'; }
      if ((rt > g.oj[0] && n !== g.pose) || (g.ciego && !g.pose)) n = n.replace('-ojos-cerrados', '') + '-ojos-cerrados';
      if (n !== g.n) { g.n = n; for (const k in g.img) g.img[k].classList.toggle('on', k === n); }
      for (const k in g.img) g.img[k].style.transform = 'scale(1,' + (1 + Math.sin(rt * 1.7 + (q === 'b' ? 1 : 0)) * .004) + ')';
    }
    cara('#ef-gm', 'm'); cara('#ef-gb', 'b'); cara('#ef-cart i', 'b');
    S.venia += (S.veniaB - S.venia) * Math.min(1, dt * 3.2); GENTE.b.el.style.transform = 'rotate(' + S.venia * 5 + 'deg) scale(1,' + (1 - S.venia * .035) + ')';
    if (K.de) { const u = suave((t - K.t) / K.d), A0 = K.de, Z = K.a; K.x = A0.x + (Z.x - A0.x) * u; K.y = A0.y + (Z.y - A0.y) * u - Math.sin(u * Math.PI) * 60; K.z = A0.z + (Z.z - A0.z) * u; if (u >= 1) { K.x = Z.x; K.y = Z.y; K.de = null; } }
    if (rt > K.oj[1]) { const z = rt + 1.8 + Math.random() * 3; K.oj = [z, z + .12]; }
    const fa = (t - K.lat) / K.per, vivo = fa >= 0 && fa < 1.6, gol = fa >= 0 ? Math.exp(-fa * 6) : 0; let m = K.pose || (t >= K.habla && t - K.habla < .3 ? 'abierta' : gol > .55 ? 'media' : 'cerrada'); if (m !== 'celebra' && rt > K.oj[0]) m += '-ojos-cerrados';
    if (m !== K.m) { K.m = m; for (const k in timg) timg[k].classList.toggle('on', k === m); }
    const pen = vivo ? (K.n % 2 ? 1 : -1) * Math.cos(Math.min(1, fa) * Math.PI) * 9 : Math.sin(rt * 1.3) * 2.5;
    Ti.style.transform = 'translate(' + (K.x - 146) + 'px,' + (K.y - 140 + Math.sin(rt * 2.1) * 6 - (K.pose === 'celebra' ? Math.abs(Math.sin(rt * 6)) * 24 : 0)) + 'px) scale(' + K.z + ') rotate(' + (pen + S.venia * 9) + 'deg)';
    cx.clearRect(0, 0, 800, 450); for (const o of motas) { o.y -= o.v / 60; o.x += Math.sin(rt * .5 + o.f) * .12; if (o.y < -5) { o.y = 455; o.x = Math.random() * 800; } cx.globalAlpha = .22 + .3 * (.5 + .5 * Math.sin(rt + o.f)); cx.fillStyle = '#fff0c0'; cx.beginPath(); cx.arc(o.x, o.y, o.r, 0, 7); cx.fill(); }
  }

  /* ---------- teclado de la escena (DO4–DO5): sus toques entran por el motor, igual que el piano MIDI y el del computador ---------- */
  const kb = $e('#ef-kb'), tec = {};
  { const bl = []; for (let n = 60; n <= 72; n++) if (!esNegra(n)) bl.push(n); const w = 100 / bl.length; bl.forEach((n, i) => { const e = el('div', 'ef-bl', kb); e.style.left = i * w + '%'; e.style.width = w + '%'; tec[n] = e; if ([0, 2, 5, 7, 9].includes(n % 12) && n < 72) { const g = el('div', 'ef-ng', kb); g.style.left = (i + 1) * w - w * .3 + '%'; g.style.width = w * .6 + '%'; tec[n + 1] = g; } }); }
  const abajo = new Set();
  for (const n in tec) {
    const e = tec[n];
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) { } abajo.add(+n); Entrada._nota(+n, 90, true, performance.now(), 'pantalla'); });
    for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(x, () => { if (abajo.delete(+n)) Entrada._nota(+n, 0, false, performance.now(), 'pantalla'); });
  }
  let oye = null; const viv = new Set(); // teclas que el niño tiene oprimidas
  Esc.libre = e => { viv.add(e.n); if (tec[e.n]) tec[e.n].classList.add('abajo'); if (oye) oye(e); };
  EscenaFinal.suelta = n => { if (!viv.delete(n)) return; if (tec[n]) tec[n].classList.remove('abajo'); };
  const brilla = n => { for (const k in tec) { tec[k].classList.toggle('pide', +k === n); tec[k].classList.remove('fuerte'); } };
  const pideTecla = n => tec[n].classList.contains('pide');
  // lo que se espera del niño (el simulado de las pruebas lee C.arr)
  function pide(paso, modo, esperando, pulsos) { Object.assign(C.arr, { paso: 'escena ' + paso, serial: (C.arr.serial || 0) + 1, modo, esperando, pulsos: pulsos || null, idx: 0, diag: false, fuerza: null, control: null, sostSeg: 0 }); }
  const nada = () => { C.arr.esperando = []; C.arr.pulsos = null; C.arr.modo = null; };
  /* Mozart y Bach: suenan en el reloj de audio (o en el piano del niño si papá eligió «Mi piano»), sin mover las teclas del niño */
  const ZP = [36, 39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75];
  function piano(n, at, d, v) {
    if (Mus.aMidi()) { Salida.nota(n, Math.round(v * 100), aud(at), d); return; }
    const z = ZP.reduce((a, b) => Math.abs(b - n) < Math.abs(a - n) ? b : a), s = son('p' + z, 'piano', at, v, 2 ** ((n - z) / 12)); if (s) { s.g.gain.setTargetAtTime(0, aud(at + d), .12); s.stop(aud(at + d) + .9); }
  }
  const grave = (n, at, d, v) => programa(at, t => piano(n, t, d * .96, v));

  /* ---------- piezas de pantalla ---------- */
  const tecl = v => { $e('#ef-teclado').classList.toggle('on', v); $e('#ef-cart').classList.toggle('bajo', !v); };
  const sala = v => { $e('#ef-cP').classList.toggle('va', !v); $e('#ef-hoja').classList.toggle('on', !v); $e('#ef-grupo').classList.toggle('on', !v); tecl(!v); };
  const tarde = d => { anim('#ef-tarde', [{ opacity: d ? 0 : 1 }, { opacity: 1 }], d); anim('#ef-l1', [{ opacity: d ? 0 : .8 }, { opacity: .8 }], d); };
  const turno = q => { $e('#ef-teclado').classList.toggle('tuyo', q === 'nino'); };
  async function dice(id, extra = .25) {
    S.habla = { k: id, q: 'b', t0: now() + .05 }; const s = son(id, 'voz', S.habla.t0, VOL[id] || 1);
    $e('#ef-cart span').textContent = L[id]; $e('#ef-cart').classList.add('on'); lg('frase', { id, quien: 'bach' }); (C.frases = C.frases || []).push(id);
    await M.espera(listo => { const x = T.en(.05 + dur(id) + extra, listo); Voz.actual = { a: null, id, salta: () => { T.cancelar(x); try { s && s.stop(); } catch (e) { } S.habla = null; listo(); } }; }); // «Saltar frase» del modo padres
    Voz.actual = null; $e('#ef-cart').classList.remove('on');
  }

  /* ---------- la partitura completa: dos páginas, una frase de cuatro compases en cada renglón; no se mueve, solo se encienden las notas ---------- */
  { const s = 23, X0 = 34, X1 = 1330, XN = 200, W = (X1 - XN) / 4, TI = '#4a3220', pie = [128, 316, 504]; let h = '', id = 0;
    const p = v => v.map(q => (q * s).toFixed(1)).join(' ');
    for (let k = 0; k < 6; k++) {
      const y = pie[k % 3]; if (k % 3 === 0) h += (k ? '</g>' : '') + '<g class="ef-pag" id="ef-pag' + k / 3 + '"><text x="1330" y="560" text-anchor="end" font-family="Georgia,serif" font-size="26" fill="#7a5a30">' + (k / 3 + 1) + ' de 2</text>';
      for (let i = 0; i < 5; i++) h += `<line x1="${X0}" x2="${X1}" y1="${y - i * s}" y2="${y - i * s}" stroke="${TI}" stroke-width="2"/>`;
      h += `<g transform="translate(80 ${y - s}) scale(.8)" fill="none" stroke="#2c1a0c" stroke-width="6.6" stroke-linecap="round" stroke-linejoin="round"><path d="M${p([.1, 3.2])}L${p([.1, -3.4])}C${p([.1, -5.6, 1.9, -5.6, 1.7, -3.6])}C${p([1.5, -1.9, -1.9, -1.4, -1.7, .8])}C${p([-1.5, 2.3, .9, 2.4, 1.2, .6])}C${p([1.5, -1.2, -.6, -1.6, -.7, .2])}"/><path d="M${p([.1, 3.2])}C${p([.1, 4.4, -1.2, 4.6, -1.2, 3.5])}"/><circle cx="${-1.2 * s}" cy="${3.5 * s}" r="${.35 * s}" fill="#2c1a0c" stroke="none"/></g>`;
      if (!k) h += `<g font-family="Georgia,serif" font-weight="700" font-size="${s * 2.7}" text-anchor="middle" fill="#2c1a0c"><text x="150" y="${y - 2.05 * s}">2</text><text x="150" y="${y - .05 * s}">4</text></g>`;
      for (let c = 1; c <= 4; c++) { const x = XN + c * W; if (c === 4 && k === 5) h += `<line x1="${x - 10}" x2="${x - 10}" y1="${y - 4 * s}" y2="${y}" stroke="${TI}" stroke-width="2.4"/><line x1="${x - 2}" x2="${x - 2}" y1="${y - 4 * s}" y2="${y}" stroke="${TI}" stroke-width="7"/>`; else h += `<line x1="${x}" x2="${x}" y1="${y - 4 * s}" y2="${y}" stroke="${TI}" stroke-width="2.4"/>`; }
      for (let c = 0; c < 4; c++) {
        const N = DER.filter(n => n[1] >= k * 8 + c * 2 && n[1] < k * 8 + c * 2 + 2), pos = [[], [.3], [.27, .72], [.2, .55, .8]][N.length], cab = [];
        N.forEach(([n, q, d], i) => {
          const paso = { 60: -2, 62: -1, 64: 0, 65: 1, 67: 2, 69: 3 }[n], x = XN + (c + pos[i]) * W, yy = y - paso * s / 2; cab.push({ x: x + s * .6, yy, d });
          const haz = N.length === 3 && i > 0, top = haz ? y - s * 3.8 : yy - s * 3.2;
          h += `<g class="ef-nt" data-i="${id++}"><circle class="ef-br" cx="${x}" cy="${yy}" r="${s * 1.3}" fill="#ffc84a" fill-opacity=".6"/>${n === 60 ? `<line x1="${x - s * 1.15}" x2="${x + s * 1.15}" y1="${yy}" y2="${yy}" stroke="${TI}" stroke-width="2.2"/>` : ''}<ellipse cx="${x}" cy="${yy}" rx="${s * .66}" ry="${s * .46}" transform="rotate(-20 ${x} ${yy})" ${d > 1 ? 'fill="#fffaf0" stroke="currentColor" stroke-width="4.4"' : 'fill="currentColor"'}/><line x1="${x + s * .6}" x2="${x + s * .6}" y1="${yy - 3}" y2="${top}" stroke="currentColor" stroke-width="4"/>${d === .75 ? `<circle cx="${x + s * 1.15}" cy="${yy - (paso % 2 ? 0 : s / 2)}" r="4.4" fill="currentColor"/>` : ''}</g>`;
        });
        if (N.length === 3) { const [, a, b] = cab, t = y - s * 3.8; h += `<path d="M${a.x - 1.7} ${t}H${b.x + 1.7}V${t + 8.5}H${a.x - 1.7}ZM${b.x - s * .9} ${t + 13}H${b.x + 1.7}V${t + 20}H${b.x - s * .9}Z" fill="#1b1626"/>`; }
      }
    }
    $e('#ef-hoja').innerHTML = '<svg viewBox="0 0 1364 574">' + h + '</g></svg>';
  }
  const marca = (i, c) => { const g = $e('#ef-hoja .ef-nt[data-i="' + i + '"]'); if (g) g.setAttribute('class', 'ef-nt ' + c); };
  let hojaN = -1; const pagina = n => { if (n === hojaN) return; if (n === 1 && hojaN === 0 && $e('#ef-hoja').classList.contains('on')) son('pagina', 'fx', 0, .13); hojaN = n; for (const k of [0, 1]) $e('#ef-pag' + k).classList.toggle('on', k === n); };
  const limpiaHoja = () => { DER.forEach((_, i) => marca(i, '')); pagina(0); };
  // queda anotado en el registro de la clase, como los demás ejercicios
  const anota = (m, modo, aciertos, fallos) => cierraEj({ tag: dat.titulo + ' · ' + m.nombre, modo, total: DER.length, aciertos, fallos, ok: aciertos >= DER.length * dat.minimo_ok, intentos: 1, demos: 0 });

  /* registro de notas: una fila por vuelta; se lee en la partitura (luz = además esa tecla estaba encendida) */
  const abre = (m, tipo) => Registro.abrir({ ej: dat.ref + '-' + m.id, tipo, hab: 'estrellita', guia: 'partitura' });
  const apunta = (f, pedida, e, o) => f.nota(pedida, e.n, Object.assign({ luz: !!tec[e.n] && pideTecla(e.n), fuerza: e.fuente === 'midi' || e.fuente === 'simulado' ? e.fuerza : null }, o));
  /* ---------- primera vuelta: el niño lleva la melodía a su paso; Bach (izquierda) y Mozart (la misma melodía, una octava arriba) lo siguen. Sin clic ---------- */
  let paso = TM.tempo_min_seg;
  async function aSuPaso(m) {
    let i = 0, b = PASO, ant = null, mal = false, limpias = 0, fallos = 0; const dt = [], M0 = DER; limpiaHoja();
    const t0 = now() + .3; turno('nino'); marca(0, 'tuya'); brilla(M0[0][0]); pide(m.id, 'espera', M0.map(x => x[0])); let ult = t0;
    Quieto.poner([[180, 3]]); // tres minutos sin tocar: la pausa de siempre
    const reg_ = abre(m, 'obra');
    try {
    oye = e => {
      const n = e.n, t = e.tv; if (i >= M0.length) return; apunta(reg_, M0[i][0], e); if (n !== M0[i][0]) { fallos++; mal = true; return; } ult = t;
      const [, q, d] = M0[i]; if (ant && q - ant.q > .7) { const x = (t - ant.t) / (q - ant.q); dt.push(x); if (x < 1.6) b = Math.max(.42, Math.min(1.1, b * .6 + x * .4)); } ant = { t, q };
      const sig = i + 1 < M0.length ? M0[i + 1][1] : q + d; for (const [n2, p, l] of IZQ) if (p >= q && p < sig) grave(n2, t + (p - q) * b, l * b, .4);
      grave(n + 12, t, d * b, .2);
      marca(i, 'suena'); const h = i; despues(t + Math.max(.22, d * b * .85), () => marca(h, 'ya'));
      if (!mal) limpias++; mal = false; S.toco = true; i++; C.arr.idx = i; brilla(-1);
      if (i < M0.length) {
        marca(i, 'tuya'); if (M0[i][1] === 24) despues(t + .3, () => pagina(1));
        /* pocas luces: solo la primera tecla de cada compás */ if (M0[i][1] % 2 === 0) { const k = i; despues(t + .13, () => { if (i === k && oye) brilla(M0[k][0]); }); }
      } else oye = null;
    };
    while (i < M0.length) { await cuando(() => i >= M0.length, .1); const z = now() - ult; if (i < M0.length) { const k = M0[i][0]; if (z > TM.brilla_seg && !pideTecla(k)) brilla(k); if (z > TM.brilla_fuerte_seg) tec[k].classList.add('fuerte'); } }
    reg_.cerrar('completo');
    } finally { reg_.cerrar('cortado'); }
    nada(); Quieto.parar();
    /* el tempo de la segunda vuelta sale de la primera: su paso del medio, un poco más despacio (Daniel, 23-dic): entre 52 y 68 negras por minuto */
    dt.sort((a, c) => a - c); paso = Math.max(TM.tempo_min_seg, Math.min(TM.tempo_max_seg, (dt[dt.length >> 1] || PASO) * TM.tempo_factor));
    oye = null; brilla(-1); await dorm(2 * b); await cuando(() => !viv.size, 2.5); turno(null);
    anota(m, 'espera', limpias, fallos);
  }
  /* ---------- segunda vuelta: a tempo con Tic. El pulso no espera; Mozart y Bach siguen, y el niño se vuelve a subir cuando pueda ---------- */
  async function aTempo(m) {
    const M0 = DER, b = paso, hecho = new Set(); let seg = 0, fallos = 0; limpiaHoja(); turno('nino'); marca(0, 'tuya');
    const c = now() + .7, t0 = c + 4 * b;
    pide(m.id, 'tempo', M0.map(x => x[0]), M0.map(x => t0 + x[1] * b));
    for (let k = 0; k < 4; k++) { son('t' + (k % 2 + 1), 'tic', c + k * b - EF_VOCAL[k % 2 + 1], 1.5); despues(c + k * b, () => { K.habla = T.vt; }); }
    for (let k = 0; k < FIN + 4; k++) { programa(c + k * b, at => clic(at, k % 2 === 0)); despues(c + k * b, () => { K.lat = c + k * b; K.per = b; K.n++; }); }
    for (const [n, q, d] of IZQ) grave(n, t0 + q * b, d * b, .4); for (const [n, q, d] of M0) grave(n + 12, t0 + q * b, d * b, .22);
    M0.forEach(([n, q, d], k) => {
      const antes = Math.min(.45 * b, k ? (q - M0[k - 1][1]) * b * .5 : .45 * b);
      despues(t0 + q * b - antes, () => { if (hecho.has(k)) return; marca(k, 'tuya'); if (q % 2 === 0 || seg >= 2) brilla(n); });
      /* se pasó su momento: queda en tinta, sin ningún aviso */
      despues(t0 + (q + Math.min(.5, d * .8)) * b, () => { if (!hecho.has(k)) { marca(k, ''); seg++; if (pideTecla(n) && !(k + 1 < M0.length && M0[k + 1][0] === n)) brilla(-1); } });
    });
    despues(t0 + 23.55 * b, () => pagina(1));
    const reg_ = abre(m, 'pulso');
    try {
    oye = e => {
      const t = e.t; let j = -1, mejor = .5; M0.forEach(([p, q], k) => { const x = Math.abs((t - t0) / b - q); if (p === e.n && !hecho.has(k) && x < mejor) { mejor = x; j = k; } }); if (j < 0) {
        /* otra tecla: se anota contra la nota que tocaba en ese momento; si no tocaba ninguna, es una de más */
        let k = -1, cerca = .5; M0.forEach(([, q], i) => { const x = Math.abs((t - t0) / b - q); if (!hecho.has(i) && x < cerca) { cerca = x; k = i; } });
        apunta(reg_, k < 0 ? null : M0[k][0], e, { ok: false, avanza: true, desfase: k < 0 ? null : (t - t0 - M0[k][1] * b) * 1000 }); fallos++; return;
      }
      apunta(reg_, M0[j][0], e, { ok: true, desfase: (t - t0 - M0[j][1] * b) * 1000 });
      hecho.add(j); S.toco = true; C.arr.idx = hecho.size; seg = 0; marca(j, 'suena'); brilla(-1); despues(now() + Math.max(.22, M0[j][2] * b * .8), () => marca(j, 'ya'));
    };
    await hasta(t0 + FIN * b + .1);
    M0.forEach(([n], k) => { if (!hecho.has(k)) reg_.omitida(n); }); reg_.cerrar('completo');
    } finally { reg_.cerrar('cortado'); }
    oye = null; nada(); brilla(-1); await cuando(() => !viv.size, 2); turno(null);
    anota(m, 'tempo', hecho.size, fallos);
  }

  /* ---------- la escena, momento por momento ---------- */
  const MOM = {
    async terminar(m) { sala(true); padEntra(.1); await dorm(.5); tarde(3.2); await dorm(1); await dice(m.voz, .3); padSale(1.6); },
    async tres(m) { tarde(0); limpiaHoja(); sala(false); await dorm(1); await aSuPaso(m); await dorm(.9); },
    async tempo(m) {
      tarde(0); sala(true); volar(812, 250, .86, 1.6); hola(now() + .9); await dorm(.5); if (S.toco) await dice(m.voz, .2); limpiaHoja(); sala(false); volar(1498, 176, .6, 1.1) /* un poco más abajo que en la escena suelta: el botón del cuaderno va arriba a la derecha */; await dorm(1.1); await aTempo(m); await dorm(1);
    },
    // el único premio, al final y sin teclas: aplauso y «¡Bravo!» de viva voz, solo si el niño tocó
    async aplauso(m) {
      tarde(0); volar(812, 250, .86, K.x < 0 ? 0 : 1); sala(true); await dorm(.45);
      if (!S.toco) return;
      GENTE.m.pose = 'celebra'; GENTE.b.pose = 'aplaude'; K.pose = 'celebra'; const ap = son('aplauso', 'voz', 0, 4.5); son('yuju', 'voz', now() + .25, .7); await dorm(1.9);
      const baja = (v, tc) => { if (ap) ap.g.gain.setTargetAtTime(v, aud(), tc); };
      baja(1.3, .25); await dice(m.voz_bravo[S_()], .1); baja(3.6, .3); await dorm(1.5); baja(0, .7);
    },
    async venia() {
      tarde(0); if (K.x < 0) volar(812, 250, .86, 0); sala(true); K.pose = null; GENTE.b.pose = null; GENTE.b.ciego = true; GENTE.m.pose = 'venia'; S.veniaB = 1; padEntra(.1); await dorm(1.9); S.veniaB = 0; GENTE.m.pose = null; GENTE.b.ciego = false; await dorm(1);
      anim('#ef-noche', [{ opacity: 0 }, { opacity: 1 }], 2.8); await dorm(1.2); volar(812, -260, .86, 1.4); await dorm(1.7); padSale(3); await dorm(1.5);
    },
  };

  /* ---------- correr y recoger ---------- */
  try {
    await cargar();
    limpiaHoja(); cuadro(); root.classList.add('ef-ver');
    for (const m of dat.momentos) {
      if (!MOM[m.id]) throw new Error('escena final: momento desconocido ' + m.id);
      lg('escena', { momento: m.id }); await MOM[m.id](m);
    }
    root.classList.remove('ef-ver'); await dorm(.6);
  } finally {
    // salida (terminó, «saltar momento», reiniciar o terminar la clase): ni temporizadores, ni sonido, ni DOM
    activa.vivo = false; cancelAnimationFrame(raf); removeEventListener('resize', medir); corta(); oye = null; Esc.libre = null; EscenaFinal.suelta = null; Quieto.parar(); Voz.actual = null; nada();
    abajo.forEach(n => Entrada._nota(n, 0, false, performance.now(), 'pantalla')); abajo.clear(); viv.clear();
    for (const s of fuentes) { try { s.stop(); } catch (e) { } } fuentes.clear(); if (fin) { try { fin.disconnect(); } catch (e) { } }
    root.getAnimations({ subtree: true }).forEach(a => a.cancel()); root.remove();
  }
}

const EscenaFinal = { suelta: null };
Entrada.on(ev => { if (!ev.on && EscenaFinal.suelta) EscenaFinal.suelta(ev.nota); });
ESCENAS.final = escenaFinal;
