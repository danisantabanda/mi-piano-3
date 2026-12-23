'use strict';
// =====================================================================
//  ESCENA JUGABLE «DO, RE y MI» (1.1.6): el niño busca las dos teclas negras, encuentra DO, conoce a sus vecinas RE y MI, canta y toca
//  cuatro frases con Bach y las ve escritas en el cuaderno. Es la escena aprobada (charlas/escena-1-1-6/index.html) dentro del motor:
//  momento de clase de tipo «escena» con ref «doremi». Lo editable (orden de los momentos, voces, frases cantadas, tiempos, pistas,
//  plano de cámara, estrellitas del final) viene en los datos de la clase; aquí solo está el código de cada momento.
//  Del motor usa: el reloj virtual T (pausa, velocidad de pruebas), M (cancelar), las notas por Entrada → Esc.libre (el sonido de la
//  tecla del niño lo pone el motor), cierraEj y C.arr (niño simulado). Se monta bajo #er (lienzo de 1600×900) y al salir no deja nada.
//  Imágenes y sonidos: web/clase/escenas/doremi/ (los copia build-clase.js).
// =====================================================================
const ER_DIR = 'escenas/doremi/';
const ER_SONIDOS = ['p48', 'p54', 'p57', 'p60', 'p63', 'p66', 'p69', 'p72', 'p75', 'pad']; // propios de la escena (clase/escenas/doremi/)
const ER_SFX = ['pagina', 'pluma']; // efectos que ya están en clase/sfx/

async function escenaDoremi(dat) {
  const L = dat.lineas, PL = dat.planos, VOL = dat.volumen || {}, FRASES = dat.frases, TM = dat.tiempos, BEAT = TM.pulso_seg, FIG = dat.figura;
  const COLOR = { 0: '#ff5a5a', 2: '#ff9a3c', 4: '#ffd046' }, NOM = { 0: 'DO', 2: 'RE', 4: 'MI' }, DEDO = { 60: 1, 62: 2, 64: 3 };
  const activa = { vivo: true };
  /* ---------- montaje ---------- */
  ES({ fondo: 'estudio-dia', tira: 1, kb: false, bach: null });
  const root = el('div', '', V.E); root.id = 'er';
  root.innerHTML = '<div id="er-esc">' +
    '<div class="er-capa" id="er-cF"><img class="er-bg" src="' + ER_DIR + 'dia-blur.webp" alt=""></div>' +
    '<div class="er-capa" id="er-cP"><div class="er-pj" id="er-bach" style="left:779px;top:205px;width:622px;height:597px"></div></div>' +
    '<div id="er-rayos"></div><div id="er-vin"></div><canvas id="er-motas" width="800" height="450" style="width:1600px;height:900px"></canvas>' +
    '<div id="er-cart"><i></i><span></span></div><div id="er-teclado"><div id="er-ven"><div id="er-kb"></div></div></div>' +
    '<div id="er-libro"><div id="er-cam"><img class="er-bk" src="' + ER_DIR + 'libro.webp" alt=""><svg id="er-sP" viewBox="0 0 1600 900"></svg><img id="er-pluma" src="' + ER_DIR + 'pluma.webp" alt=""><div id="er-estrellas"></div></div></div></div>';
  const $e = q => root.querySelector(q);
  function medir() { const z = Math.min(1280 / 1600, V.H / 900); $e('#er-esc').style.transform = 'scale(' + z + ') translate(-50%,-50%)'; }
  medir(); addEventListener('resize', medir);

  /* ---------- audio: el mismo contexto de la app (así la pausa lo congela) y todo el tiempo sale del reloj virtual ---------- */
  A.iniciar();
  const ac = A.listo ? KitSonido.contexto() : null, bus = {}, buf = {}, niv = {}, fuentes = new Set(); let fin = null;
  if (ac) { fin = ac.createDynamicsCompressor(); fin.connect(ac.destination); for (const [n, g] of [['voz', 1], ['piano', .85], ['fx', .45]]) { bus[n] = ac.createGain(); bus[n].gain.value = g; bus[n].connect(fin); } }
  const now = () => T.vt;
  const aud = vt => A.deVirtual(vt || T.vt); // instante virtual → reloj de audio
  const dur = id => buf[id] ? buf[id].duration : (Voz.dur[id] || 3);
  async function cargar() {
    const claves = [...new Set([...ER_SONIDOS, ...ER_SFX, ...Object.keys(L)])];
    const sonidos = !ac ? [] : claves.map(async c => {
      try { const r = await fetch(ER_DIR + c + '.mp3'); if (!r.ok) return; const b = await r.arrayBuffer(); buf[c] = await new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }); } catch (e) { console.warn('escena: sonido ' + c, e); }
    });
    const fotos = [...root.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(() => { }) : Promise.resolve());
    await M.espera(listo => { Promise.all(sonidos.concat(fotos)).then(() => listo()); });
    for (const c of Object.keys(L)) { if (!buf[c]) continue; const d = buf[c].getChannelData(0), p = Math.floor(buf[c].sampleRate * .05), a = []; let mx = 0; for (let i = 0; i < d.length; i += p) { let s = 0; for (let j = i; j < Math.min(d.length, i + p); j++) s += d[j] * d[j]; const r = Math.sqrt(s / p); a.push(r); mx = Math.max(mx, r); } niv[c] = a.map(x => x / (mx || 1)); }
  }
  function son(c, b, at, vol = 1, rate = 1, off = 0) { if (!ac || !buf[c]) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[c]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(bus[b]); s.start(aud(at), off); fuentes.add(s); s.onended = () => fuentes.delete(s); s.g = g; return s; }
  /* el colchón de la bienvenida, suave, mientras se abre el cuaderno */
  let pad = null;
  function padEntra(v) { padSale(.05); if (!ac || !buf.pad) return; const t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter(), s = ac.createBufferSource(); s.buffer = buf.pad; s.loop = true; s.loopStart = .2; s.loopEnd = 25.2; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(9000, t + 2.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 1.8); s.connect(f); f.connect(g); g.connect(bus.voz); s.start(t, .2); fuentes.add(s); s.onended = () => fuentes.delete(s); pad = { g, s }; }
  function padSale(d = 2) { if (!pad) return; const p = pad, t = ac.currentTime; pad = null; const v = p.g.gain.value; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(v, t); p.g.gain.setTargetAtTime(0, t, d / 4); p.s.stop(t + d + .1); }
  // la música que toca la app: en la tablet con las muestras de la escena, o en el piano del niño si papá eligió «Mi piano»
  const ZP = [48, 54, 57, 60, 63, 66, 69, 72, 75];
  function piano(n, v, at, d) { if (Mus.aMidi()) { Salida.nota(n, Math.round(v * 100), aud(at), d); return; } const z = ZP.reduce((a, b) => Math.abs(b - n) < Math.abs(a - n) ? b : a), s = son('p' + z, 'piano', at, v, 2 ** ((n - z) / 12)); if (s) { s.g.gain.setTargetAtTime(0, aud((at || T.vt) + d), .14); s.stop(aud((at || T.vt) + d) + .9); } }

  /* ---------- esperas cancelables (M.cancelar las corta) ---------- */
  const hasta = t => dormir(Math.max(0, t - T.vt));
  const dorm = s => dormir(s);
  const cuando = async (f, tope = 1e9) => { const tf = T.vt + tope; while (!f() && T.vt < tf) await dormir(.05); };
  let prog = []; // lo programado: f recibe el instante virtual en que debe sonar
  const programa = (at, f) => prog.push(T.en(Math.max(0, at - T.vt - .07 * T.vel), () => f(Math.max(at, T.vt))));
  const corta = () => { prog.forEach(T.cancelar); prog = []; };
  // animaciones del navegador: siguen la velocidad del reloj y se detienen con la pausa
  const anim = (q, kf, d) => { const a = (typeof q === 'string' ? $e(q) : q).animate(kf, { fill: 'forwards', easing: 'ease-in-out', duration: d * 1000 }); a.playbackRate = T.vel; if (C.pausa) a.pause(); return a; };

  /* ---------- personajes ---------- */
  const B = $e('#er-bach'), img = {};
  ['cerrada', 'media', 'abierta'].flatMap(b => [b, b + '-ojos-cerrados']).forEach(n => { const i = new Image(); i.src = ER_DIR + 'b-' + n + '.webp'; i.alt = ''; B.appendChild(i); img[n] = i; });
  const S = { habla: null, ret: null, pista: false, ultima: 0, oct: 0 };
  let ojB = [3, 3.14];
  const poner = n => { for (const c in img) img[c].classList.toggle('on', c === n); };

  /* ---------- dibujo ---------- */
  const cx = $e('#er-motas').getContext('2d'), motas = [...Array(46)].map(() => ({ x: Math.random() * 800, y: Math.random() * 450, r: .6 + Math.random() * 1.7, v: 3 + Math.random() * 7, f: Math.random() * 6 }));
  function capa(q, d, p) { const z = 1 + (p[2] - 1) * d, x = 800 + (p[0] - 800) * d, y = 450 + (p[1] - 450) * d; let tx = 800 - x * z, ty = 450 - y * z; tx = Math.min(0, Math.max(1600 - 1600 * z, tx)); ty = Math.min(0, Math.max(900 - 900 * z, ty)); $e(q).style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')'; }
  const plano = n => { capa('#er-cF', .86, PL[n]); capa('#er-cP', 1, PL[n]); }; // encuadre fijo: el piano manda; Bach, de medio cuerpo, a la derecha
  let raf = 0, vtUlt = T.vt, pUlt = performance.now(), detenidas = [];
  function cuadro() {
    if (!activa.vivo) return; raf = requestAnimationFrame(cuadro);
    // la pausa de la app congela también las animaciones de las teclas y del cuaderno
    root.classList.toggle('er-quieto', !!C.pausa);
    if (C.pausa && !detenidas.length) detenidas = $e('#er-libro').getAnimations({ subtree: true }).filter(a => a.playState === 'running').map(a => { a.pause(); return a; });
    else if (!C.pausa && detenidas.length) { detenidas.forEach(a => { try { a.play(); } catch (e) { } }); detenidas = []; }
    if (C.pausa || T.congelado) return;
    const p = performance.now(); if (T.vt !== vtUlt) { vtUlt = T.vt; pUlt = p; }
    const t = T.vt + Math.min(.016, (p - pUlt) / 1000) * T.vel, rt = t;
    if (rt > ojB[1]) { ojB = [rt + 2.4 + Math.random() * 3, 0]; ojB[1] = ojB[0] + .14; }
    let n; if (S.habla && t < S.habla.t0 + dur(S.habla.k)) { const a = (niv[S.habla.k] || [])[Math.max(0, Math.floor((t - S.habla.t0) / .05))] || 0; n = a > .5 ? 'abierta' : a > .16 ? 'media' : 'cerrada'; } else { S.habla = null; n = 'cerrada'; }
    if (rt > ojB[0]) n += '-ojos-cerrados'; poner(n); if (n !== S.ret) { S.ret = n; $e('#er-cart i').style.backgroundImage = 'url(' + ER_DIR + 'b-' + n + '.webp)'; }
    B.style.transform = 'scale(1,' + (1 + Math.sin(rt * 1.7) * .004) + ')';
    cx.clearRect(0, 0, 800, 450); for (const m of motas) { m.y -= m.v / 60; m.x += Math.sin(rt * .5 + m.f) * .12; if (m.y < -5) { m.y = 455; m.x = Math.random() * 800; } cx.globalAlpha = .22 + .3 * (.5 + .5 * Math.sin(rt + m.f)); cx.fillStyle = '#fff0c0'; cx.beginPath(); cx.arc(m.x, m.y, m.r, 0, 7); cx.fill(); }
  }

  /* ---------- teclado de la escena (DO3–DO6, con acercamiento a DO4–DO5): sus toques entran por el motor, igual que el piano MIDI y el del computador ---------- */
  const kb = $e('#er-kb'), tec = {};
  { const bl = []; for (let n = 48; n <= 84; n++) if (!esNegra(n)) bl.push(n); const w = 100 / bl.length; bl.forEach((n, i) => { const e = el('div', 'er-bl', kb); e.style.left = i * w + '%'; e.style.width = w + '%'; tec[n] = e; if ([0, 2, 5, 7, 9].includes(n % 12) && n < 84) { const g = el('div', 'er-ng', kb); g.style.left = (i + 1) * w - w * .3 + '%'; g.style.width = w * .6 + '%'; tec[n + 1] = g; } }); }
  const abajo = new Set();
  for (const n in tec) {
    const e = tec[n];
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) { } abajo.add(+n); Entrada._nota(+n, 90, true, performance.now(), 'pantalla'); });
    for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(x, () => { if (abajo.delete(+n)) Entrada._nota(+n, 0, false, performance.now(), 'pantalla'); });
  }
  let oye = null; const viv = new Set(); // teclas que el niño tiene oprimidas
  Esc.libre = e => { viv.add(e.n); if (tec[e.n]) tec[e.n].classList.add('abajo'); if (oye) oye(e.n, e); };
  EscenaDoremi.suelta = n => { if (!viv.delete(n)) return; if (tec[n]) tec[n].classList.remove('abajo'); };
  const brilla = (...n) => { for (const k in tec) tec[k].classList.toggle('pide', n.includes(+k)); };
  // lo que se espera del niño (el simulado de las pruebas lee C.arr)
  function pide(paso, esperando) { Object.assign(C.arr, { paso: 'escena ' + paso, serial: (C.arr.serial || 0) + 1, modo: 'espera', esperando, pulsos: null, idx: 0, diag: false, fuerza: null, control: null, sostSeg: 0 }); }
  const nada = () => { C.arr.esperando = []; C.arr.modo = null; };
  /* una nota de Bach: suena en el reloj de audio y la tecla se enciende con ella */
  function bach(n, at, d, v) {
    programa(at, t => { piano(n, v, t, d); if (tec[n]) tec[n].classList.add('abajo'); });
    programa(at + d - .07, () => { if (tec[n] && !viv.has(n)) tec[n].classList.remove('abajo'); });
  }

  /* ---------- piezas de pantalla ---------- */
  const tecl = v => { $e('#er-teclado').classList.toggle('on', v); $e('#er-cart').classList.toggle('bajo', !v); };
  const cartel = t => { $e('#er-cart span').textContent = t; $e('#er-cart').classList.add('on'); };
  const dicho = id => { lg('frase', { id, quien: 'bach' }); (C.frases = C.frases || []).push(id); };
  async function dice(id, extra = .25) {
    S.habla = { k: id, t0: now() + .05 }; const s = son(id, 'voz', S.habla.t0, VOL[id] || 1);
    cartel(L[id]); dicho(id);
    await M.espera(listo => { const x = T.en(.05 + dur(id) + extra, listo); Voz.actual = { a: null, id, salta: () => { T.cancelar(x); try { s && s.stop(); } catch (e) { } S.habla = null; listo(); } }; }); // «Saltar frase» del modo padres
    Voz.actual = null; $e('#er-cart').classList.remove('on');
  }
  /* la voz cantada siempre va con el piano */
  function canta(id, t) { S.habla = { k: id, t0: t - TM.antes_seg }; son(id, 'voz', t - TM.antes_seg, VOL[id] || .85); cartel(L[id]); dicho(id); }
  const turno = q => { const k = $e('#er-teclado').classList; k.toggle('mio', q === 'bach'); k.toggle('tuyo', q === 'nino'); };
  /* ---------- nombres y dedos sobre las teclas ---------- */
  function nombra(n) { let e = tec[n].querySelector('.er-nom'); if (!e) { e = el('div', 'er-nom', tec[n], NOM[n % 12]); e.style.background = COLOR[n % 12]; void e.offsetWidth; } e.classList.add('on'); }
  function dedos(v) { for (const n in DEDO) { let e = tec[n].querySelector('.er-ded'); if (!e) { e = el('div', 'er-ded', tec[n], String(DEDO[n])); void e.offsetWidth; } e.classList.toggle('on', v); } }
  const cerca = v => $e('#er-ven').classList.toggle('cerca', v);
  const PAR = n => [1, 3].includes(n % 12) ? Math.floor(n / 12) : 0; // ¿es una de las dos negras juntas? → su octava
  function techo(o) { for (const n in tec) tec[n].classList.toggle('techo', !!o && PAR(+n) === o); }

  /* registro de notas: lo que el niño toca cuando se le pide (luz = esa tecla estaba encendida) */
  const apunta = (f, pedida, n, e, ok, avanza) => f.nota(pedida, n, { ok, avanza, luz: !!tec[n] && tec[n].classList.contains('pide'), fuerza: e.fuente === 'midi' || e.fuente === 'simulado' ? e.fuerza : null });
  /* espera a que el niño encuentre algo. ok(nota) dice si acertó; pistas = [[segundos, teclas], …]. Se puede tocar desde que Bach empieza a
     hablar; la luz y las pistas cuentan desde ahí */
  let malas = 0;
  async function busca(paso, ok, pistas, esperando, [id, pedida, hab, vale]) {
    const reg_ = Registro.abrir({ ej: dat.ref + '-' + id, tipo: 'busca', hab, guia: 'voz' });
    try {
    let ya = null, ult = now(), avisado = false; const luz = pistas.map(p => [...p]); turno('nino'); pide(paso, esperando);
    oye = (n, e) => { if (ya) return; apunta(reg_, pedida, n, e, vale && vale(n)); const z = ok(n); if (z) { ya = z; oye = null; C.arr.idx = C.arr.esperando.length; } };
    while (!ya) { await cuando(() => !!ya, .1); if (ya) break; const z = now() - ult; while (luz.length && z > luz[0][0]) brilla(...luz.shift()[1]); if (z > TM.invita_seg && !avisado) { avisado = true; await dice(dat.voz_aviso, 0); } }
    reg_.cerrar('completo');
    nada(); brilla(); await cuando(() => !viv.size, 1.2); turno(null); return ya;
    } finally { reg_.cerrar('cortado'); }
  }
  const encuentra = async (voz, ...a) => (await Promise.all([dice(voz, 0), busca(...a)]))[1];
  /* ---------- un eco: toca Bach, responde el niño (con una segunda vuelta guiada si falló) ---------- */
  async function eco(paso, f) {
    const seq = f.notas; let r = null;
    for (let vez = 0; vez < 2; vez++) {
      turno('bach'); brilla(); await dorm(.3); let t = now() + .05; canta(f.voz, t); seq.forEach(([n, d]) => { bach(n, t, d * BEAT, .62); t += d * BEAT; }); await hasta(t - .12); $e('#er-cart').classList.remove('on');
      turno('nino'); const got = []; let bien = true, ult = now(); const guia = vez === 1, sig = () => brilla(seq[got.length] ? seq[got.length][0] : -1);
      pide(paso, seq.map(x => x[0]));
      const reg_ = Registro.abrir({ ej: dat.ref + '-' + paso + '-' + (FRASES.indexOf(f) + 1), tipo: 'eco', hab: 'eco-' + seq.length, intento: vez + 1, guia: guia ? 'tecla' : 'eco' }); if (guia) reg_.ayuda(1);
      try {
      oye = (n, ev) => { ult = now(); const e = seq[got.length][0]; apunta(reg_, e, n, ev, undefined, !(guia || S.pista)); if ((guia || S.pista) && n !== e) return; if (n !== e) { bien = false; malas++; } got.push(n); C.arr.idx = got.length; S.ultima = n; S.pista = false; brilla(); if (got.length === seq.length) oye = null; else if (guia) sig(); };
      if (guia) sig();
      while (got.length < seq.length && now() - ult < TM.espera_seg) { await cuando(() => got.length === seq.length || (!S.pista && !guia && now() - ult > TM.ayuda_seg), 1); if (got.length < seq.length && !guia && !S.pista && now() - ult > TM.ayuda_seg) { S.pista = true; sig(); } }
      for (const [n] of seq.slice(got.length)) reg_.omitida(n);
      reg_.cerrar('completo');
      } finally { reg_.cerrar('cortado'); }
      oye = null; nada(); S.pista = false; brilla(); await cuando(() => !viv.size, 1.6); turno(null); await dorm(.35);
      const completo = got.length === seq.length;
      r = { completo, limpio: vez === 0 && bien && completo, vueltas: vez + 1 };
      if (bien) break;
    }
    return r;
  }
  /* actividades (quedan anotadas en el registro de la clase, como los demás ejercicios) */
  const anota = (m, total, aciertos, fallos, ok, intentos = 1) => cierraEj({ tag: dat.titulo + ' · ' + m.nombre, modo: 'espera', total, aciertos, fallos, ok, intentos, demos: 0 });

  /* ---------- el cuaderno: la negra, y ahora DO, RE y MI ---------- */
  const ORLA = (x, y) => `<g transform="translate(${x} ${y})" fill="none" stroke="#c9971a" stroke-width="3" stroke-linecap="round"><path d="M-120 0C-80 -14 -50 14 -16 0M120 0C80 -14 50 14 16 0"/><path d="M0 -9L9 0L0 9L-9 0Z" fill="#a3283c" stroke="none"/></g>`;
  const LET = [966, 1077, 1188];
  function cuaderno() {
    const F = 'font-family="Andika,\'Trebuchet MS\',sans-serif" font-weight="700" text-anchor="middle"';
    let h = `<ellipse cx="514" cy="372" rx="58" ry="41" transform="rotate(-20 514 372)" fill="#1b1626"/><line x1="567" x2="567" y1="356" y2="184" stroke="#1b1626" stroke-width="12" stroke-linecap="round"/><text x="528" y="492" ${F} font-size="56" fill="#3b2412">${FIG.nombre}</text>${ORLA(528, 540)}`;
    LET.forEach(x => h += `<rect x="${x - 55}" y="190" width="110" height="270" rx="10" fill="#fffdf3" stroke="#3b2412" stroke-width="5"/>`);
    for (const x of [1021.5, 1132.5]) h += `<rect x="${x - 33}" y="188" width="66" height="158" rx="7" fill="#1b1626"/>`;
    LET.forEach((x, i) => h += `<g class="er-lt" opacity="0"><circle cx="${x}" cy="404" r="43" fill="${COLOR[i * 2]}" stroke="#3b2412" stroke-width="4"/><text x="${x}" y="418" ${F} font-size="38" fill="#1b1626">${NOM[i * 2]}</text></g>`);
    $e('#er-sP').innerHTML = h + ORLA(1077, 540);
  }
  const pl = (x, y) => `translate(${x - 3}px,${y - 226}px)`;
  /* el único premio animado: pocas estrellitas, al final, cuando el niño ya no está tocando */
  async function estrellas(k) {
    const c = $e('#er-estrellas'); for (let i = 0; i < k; i++) { const e = el('div', 'er-est', c, ESTRELLA); e.style.left = (1077 + (i - (k - 1) / 2) * 58) + 'px'; e.style.top = (500 + Math.abs(i - (k - 1) / 2) * 6) + 'px'; anim(e, [{ opacity: 0, transform: 'scale(.3) rotate(-40deg)' }, { opacity: 1, transform: 'scale(1.12) rotate(6deg)', offset: .7 }, { opacity: 1, transform: 'scale(1) rotate(0)' }], .6); await dorm(.22); }
  }

  /* ---------- la escena, momento por momento ---------- */
  const MOM = {
    async negras(m) {
      cerca(false); await dorm(.4); tecl(true); await dorm(.6);
      /* valen juntas o una después de la otra */
      let u = null, mal = 0;
      const o = await encuentra(m.voz, 'negras', n => {
        const p = PAR(n); if (!p) { u = null; mal++; C.arr.idx = 0; return 0; }
        if (u && u.p === p && u.n !== n && now() - u.t < TM.juntas_seg) return p;
        u = { p, n, t: now() }; C.arr.esperando = [n, n % 12 === 1 ? n + 2 : n - 2]; C.arr.idx = 1; return 0;
      }, m.pistas, m.pistas[0][1].slice(), [m.id, 'grupo:2', 'grupo-2']);
      S.oct = Math.max(4, Math.min(6, o)); techo(S.oct); anota(m, 1, mal ? 0 : 1, mal, true); await dorm(.35);
    },
    async casa(m) {
      cerca(false); tecl(true); S.oct = S.oct || 5; techo(S.oct); const d = S.oct * 12; await dorm(.15); let mal = 0;
      await encuentra(m.voz, 'casa', n => n === d ? 1 : (mal++, 0), [[m.pista_seg, [d]]], [d], [m.id, d, 'nota-do']); nombra(d); await dorm(.55);
      techo(0); const x = d === 60 ? 72 : 60;
      const e = await encuentra(m.voz_otro, 'otro DO', n => n % 12 === 0 && n !== d ? n : (mal++, 0), [[m.pista_otro_seg, [x + 1, x + 3]], [m.pista_tecla_seg, [x]]], [x], [m.id + '-otro-do', 'cualquier:DO', 'nota-do', n => n % 12 === 0 && n !== d]); if (tec[e]) nombra(e);
      anota(m, 2, Math.max(0, 2 - mal), mal, true); await dorm(.9);
    },
    async vecinas(m) {
      tecl(true); techo(0); cerca(true); nombra(60); await dorm(1.1); let mal = 0;
      await encuentra(m.voz, 'RE', n => n === 62 ? 1 : (mal++, 0), [[m.pista_seg, [62]]], [62], [m.id + '-re', 62, 'nota-re']); nombra(62); await dorm(.3);
      await encuentra(m.voz_mi, 'MI', n => n === 64 ? 1 : (mal++, 0), [[m.pista_mi_seg, [64]]], [64], [m.id + '-mi', 64, 'nota-mi']); nombra(64);
      anota(m, 2, Math.max(0, 2 - mal), mal, true); await dorm(.7);
    },
    async canta(m) {
      tecl(true); cerca(true); [60, 62, 64].forEach(nombra); dedos(true); await dorm(.4); await dice(m.voz, .1);
      let limpios = 0, hechos = 0, vueltas = 1; malas = 0;
      for (const f of FRASES) { const r = await eco(m.id, f); if (r.limpio) limpios++; if (r.completo) hechos++; vueltas = Math.max(vueltas, r.vueltas); }
      anota(m, FRASES.length, limpios, malas, hechos === FRASES.length, vueltas); await dice(m.voz_bien, .1);
    },
    async cuaderno(m) {
      cuaderno(); dedos(false); padEntra(.12); son('pagina', 'fx', 0, 1.4); $e('#er-libro').classList.add('on'); anim('#er-cam', [{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], 2.6); await dorm(.5); tecl(false); await dorm(.7);
      $e('#er-pluma').style.opacity = 1; const Lt = [...root.querySelectorAll('.er-lt')]; anim('#er-pluma', [{ transform: pl(1420, 150) }, { transform: pl(LET[0] - 20, 410) }], .7); await dorm(.7);
      for (let i = 0; i < 3; i++) {
        const x = LET[i]; piano([60, 62, 64][i], .5, 0, 1.4); const s = son('pluma', 'fx', 0, .7, 1.25, .1 + i * .35); if (s) s.stop(aud(now() + .6));
        anim('#er-pluma', [{ transform: pl(x - 20, 410) }, { transform: pl(x + 16, 396) }, { transform: pl(x - 8, 418) }, { transform: pl(x + 24, 408) }], .5); anim(Lt[i], [{ opacity: 0 }, { opacity: 1 }], .45); await dorm(.55);
        if (i < 2) { anim('#er-pluma', [{ transform: pl(x + 24, 408) }, { transform: pl(LET[i + 1] - 20, 410) }], .22); await dorm(.22); }
      }
      anim('#er-pluma', [{ transform: pl(LET[2] + 24, 408) }, { transform: pl(1500, 60) }], .7); programa(now() + .6, () => { $e('#er-pluma').style.opacity = 0; }); await dorm(.7);
      await estrellas(m.estrellas); padSale(3); await dorm(1.9);
    },
  };

  /* ---------- correr y recoger ---------- */
  try {
    await cargar();
    poner('cerrada'); cuadro(); root.classList.add('er-ver');
    Quieto.poner([[180, 3]]); // tres minutos sin tocar: la pausa de siempre
    for (const m of dat.momentos) {
      if (!MOM[m.id]) throw new Error('escena doremi: momento desconocido ' + m.id);
      // cada momento empieza con la pantalla limpia (por si el editor cambia el orden)
      lg('escena', { momento: m.id }); $e('#er-libro').classList.remove('on'); turno(null); plano(m.plano); await MOM[m.id](m);
    }
    root.classList.remove('er-ver'); await dorm(.6);
  } finally {
    // salida (terminó, «saltar momento», reiniciar o terminar la clase): ni temporizadores, ni sonido, ni DOM
    activa.vivo = false; cancelAnimationFrame(raf); removeEventListener('resize', medir); corta(); oye = null; Esc.libre = null; EscenaDoremi.suelta = null; Quieto.parar(); Voz.actual = null; nada();
    abajo.forEach(n => Entrada._nota(n, 0, false, performance.now(), 'pantalla')); abajo.clear(); viv.clear();
    for (const s of fuentes) { try { s.stop(); } catch (e) { } } fuentes.clear(); pad = null; if (fin) { try { fin.disconnect(); } catch (e) { } }
    root.getAnimations({ subtree: true }).forEach(a => a.cancel()); root.remove();
  }
}

const EscenaDoremi = { suelta: null };
Entrada.on(ev => { if (!ev.on && EscenaDoremi.suelta) EscenaDoremi.suelta(ev.nota); });
ESCENAS.doremi = escenaDoremi;
