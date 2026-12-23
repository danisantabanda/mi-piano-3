'use strict';
// =====================================================================
//  ESCENA JUGABLE «EL PULSO» (1.1.5): Bach y Tic en la sala de música. Es la escena aprobada (charlas/escena-1-1-5/index.html)
//  dentro del motor: momento de clase de tipo «escena» con ref «pulso». Lo editable (orden de los momentos, frases, pulso, tics,
//  melodía, planos de cámara) viene en los datos de la clase; aquí solo está el código de cada momento.
//  Del motor usa: el reloj virtual T (pausa, velocidad de pruebas), M (cancelar), las notas por Entrada → Esc.libre,
//  reg().medido (cierraEj) y C.arr (niño simulado). Se monta bajo #ep (lienzo de 1600×900 centrado en el escenario) y al salir no deja nada.
//  Imágenes y sonidos: web/clase/escenas/pulso/ (los copia build-clase.js).
// =====================================================================
const EP_DIR = 'escenas/pulso/';
// sonidos propios de la escena (clase/escenas/pulso/) y efectos que ya están en clase/sfx/ (build-clase.js los reúne en la carpeta de la escena)
const EP_SONIDOS = ['p54', 'p57', 'p60', 'p63', 'p66', 'p69', 'p72', 'p75', 'canto', 'pad'];
const EP_SFX = ['arpa-cierre', 'arpa-seccion', 'pagina', 'pluma', 'aplauso-sala', 'yuju'];
// cuánto se adelanta cada voz de la cuenta de Tic para que la sílaba caiga en el clic (medido en cada grabación)
const EP_ADELANTO = { 't-gen-001': .168, 't-gen-002': .175, 't-gen-003': .16, 't-gen-004': .183 };

async function escenaPulso(dat) {
  const L = dat.lineas, PL = dat.planos, MEL = dat.melodia, FIG = dat.figura;
  const activa = { vivo: true };
  /* ---------- montaje ---------- */
  ES({ fondo: 'sala-dia', kb: false, bach: null });
  const root = el('div', '', V.E); root.id = 'ep';
  root.innerHTML = '<div id="ep-esc">' +
    '<div class="ep-capa" id="ep-cF"><img class="ep-bg" src="' + EP_DIR + 'fondo.webp" alt=""><img class="ep-bg" id="ep-fb" src="' + EP_DIR + 'fondo-blur.webp" alt="" style="opacity:0"></div>' +
    '<div class="ep-capa" id="ep-cC"><div class="ep-som" style="left:1010px;top:690px;width:430px;height:70px"></div><img src="' + EP_DIR + 'clave.webp" alt="" style="left:1030px;top:330px;width:390px"></div>' +
    '<div class="ep-capa" id="ep-cP"><div class="ep-som" id="ep-sB" style="left:470px;top:738px;width:290px;height:56px"></div><div class="ep-som" id="ep-sT" style="width:200px;height:40px"></div><div id="ep-onda"></div>' +
    '<div class="ep-pj" id="ep-bach" style="left:304px;top:191px;width:622px;height:597px"></div><div id="ep-corazon" style="left:405px;top:265px"></div>' +
    '<div class="ep-pj" id="ep-tic" style="left:0;top:0;width:292px;height:280px;transform-origin:50% 50%"></div></div>' +
    '<div id="ep-rayos"></div><canvas id="ep-motas" width="800" height="450" style="width:1600px;height:900px"></canvas><div id="ep-vin"></div>' +
    '<div id="ep-libro"><img src="' + EP_DIR + 'libro.webp" alt=""><svg class="ep-pag" id="ep-pI" width="1600" height="900"></svg><svg class="ep-pag" id="ep-pD" width="1600" height="900"></svg><img id="ep-pluma" src="' + EP_DIR + 'pluma.webp" alt=""></div><div id="ep-brillo"></div>' +
    '<div id="ep-lat"></div><div id="ep-num"></div><div id="ep-hoja"></div><div id="ep-cart"><i></i><span></span></div><div id="ep-teclado"><div id="ep-kb"></div></div></div>';
  const $e = q => root.querySelector(q);
  function medir() { const k = Math.min(1280 / 1600, V.H / 900); $e('#ep-esc').style.transform = 'scale(' + k + ') translate(-50%,-50%)'; }
  medir(); addEventListener('resize', medir);

  /* ---------- audio: el mismo contexto de la app (así la pausa lo congela) y todo el tiempo sale del reloj virtual ---------- */
  A.iniciar();
  const ac = A.listo ? KitSonido.contexto() : null, bus = {}, buf = {}, niv = {}, fuentes = new Set(); let fin = null;
  if (ac) { fin = ac.createDynamicsCompressor(); fin.connect(ac.destination); for (const [n, g] of [['voz', 1], ['piano', .85], ['tic', .9], ['fx', .45]]) { bus[n] = ac.createGain(); bus[n].gain.value = g; bus[n].connect(fin); } }
  const now = () => T.vt;
  const aud = vt => A.deVirtual(vt || T.vt); // instante virtual → reloj de audio
  const dur = k => buf[k] ? buf[k].duration : (Voz.dur[k] || 3);
  async function cargar() {
    const claves = [...new Set([...EP_SONIDOS, ...EP_SFX, ...Object.keys(L)])];
    const sonidos = !ac ? [] : claves.map(async k => {
      try { const r = await fetch(EP_DIR + k + '.mp3'); if (!r.ok) return; const b = await r.arrayBuffer(); buf[k] = await new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }); } catch (e) { console.warn('escena: sonido ' + k, e); }
    });
    const fotos = [...root.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(() => { }) : Promise.resolve());
    await M.espera(listo => { Promise.all(sonidos.concat(fotos)).then(() => listo()); });
    for (const k of Object.keys(L).concat('canto')) { if (!buf[k]) continue; const d = buf[k].getChannelData(0), p = Math.floor(buf[k].sampleRate * .05), a = []; let mx = 0; for (let i = 0; i < d.length; i += p) { let s = 0; for (let j = i; j < Math.min(d.length, i + p); j++) s += d[j] * d[j]; const r = Math.sqrt(s / p); a.push(r); mx = Math.max(mx, r); } niv[k] = a.map(x => x / (mx || 1)); }
  }
  function son(k, b, at, vol = 1, rate = 1) { if (!ac || !buf[k]) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(bus[b]); s.start(aud(at)); fuentes.add(s); s.onended = () => fuentes.delete(s); s.g = g; return s; }
  function tono(b, f, at, d, v, tipo = 'sine', f2) { if (!ac) return; const t = aud(at), o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(bus[b]); o.start(t); o.stop(t + d + .02); fuentes.add(o); o.onended = () => fuentes.delete(o); }
  const clic = (at, uno) => { tono('tic', uno ? 1568 : 1175, at, .07, uno ? .5 : .38, 'triangle'); tono('tic', 2800, at, .018, .3); };
  const latido = at => { tono('fx', 72, at, .17, .95, 'sine', 46); tono('fx', 62, at + .2, .15, .6, 'sine', 42); };
  const hola = at => [1047, 1319, 1568].forEach((f, i) => tono('fx', f, at + i * .12, .2, .35, 'triangle'));
  /* colchón agudo y muy pasito (quinta abierta DO-SOL), del inicio hasta que llega Tic. Pad worship (ElevenLabs): bucle sin costura de 4.500 s */
  let pad = null;
  const PAD_VOL = .1;
  function padEntra() { padSale(.05); if (!ac || !buf.pad) return; const t = ac.currentTime, g = ac.createGain(), s = ac.createBufferSource(); s.buffer = buf.pad; s.loop = true; s.loopStart = .2; s.loopEnd = 24.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(PAD_VOL, t + 3); s.connect(g); g.connect(bus.voz); s.start(t, .2); pad = { g, os: [s] }; }
  function padSale(d = 2) { if (!pad) return; const p = pad, t = ac.currentTime; pad = null; const v = p.g.gain.value; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(v, t); p.g.gain.setTargetAtTime(0, t, d / 4); p.os.forEach(o => o.stop(t + d + .1)); }
  // la música que toca la app: en la tablet con las muestras de la escena, o en el piano del niño si papá eligió «Mi piano»
  const ZP = [54, 57, 60, 63, 66, 69, 72, 75];
  function piano(n, v = .85, at, d = .9) { if (Mus.aMidi()) { Salida.nota(n, Math.round(v * 100), aud(at), d); return; } const z = ZP.reduce((a, b) => Math.abs(b - n) < Math.abs(a - n) ? b : a); son('p' + z, 'piano', at, v, 2 ** ((n - z) / 12)); }

  /* ---------- esperas cancelables (M.cancelar las corta) ---------- */
  const hasta = t => dormir(Math.max(0, t - T.vt));
  const dorm = s => dormir(s);
  const cuando = async (f, tope = 1e9) => { const tf = T.vt + tope; while (!f() && T.vt < tf) await dormir(.05); };
  let prog = []; // lo programado: f recibe el instante virtual en que debe sonar
  const programa = (at, f) => prog.push(T.en(Math.max(0, at - T.vt - .07 * T.vel), () => f(Math.max(at, T.vt))));
  const corta = () => { prog.forEach(T.cancelar); prog = []; };
  // animaciones del navegador: siguen la velocidad del reloj y se detienen con la pausa
  const anim = (q, kf, op) => { const a = (typeof q === 'string' ? $e(q) : q).animate(kf, op); a.playbackRate = T.vel; if (C.pausa) a.pause(); return a; };

  /* ---------- personajes ---------- */
  const B = $e('#ep-bach'), Ti = $e('#ep-tic'), img = {};
  const carga = (p, pre, l) => l.forEach(n => { const i = new Image(); i.src = EP_DIR + pre + '-' + n + '.webp'; i.alt = ''; p.appendChild(i); img[pre + n] = i; });
  const bocas = ['cerrada', 'media', 'abierta'].flatMap(b => [b, b + '-ojos-cerrados']);
  carga(B, 'b', [...bocas, 'senala', 'escucha', 'aplaude']); carga(Ti, 't', [...bocas, 'celebra']);
  const S = { pose: null, poseT: -9, habla: null, latT: -9, bpm: 0, t0: 0, tic: { x: -200, y: 170 }, ticA: { x: -200, y: 170 }, ticB: { x: -200, y: 170 }, tv0: 0, tvd: 1, ticPose: null, ticHabla: -9, cam: { x: 800, y: 450, z: 1 }, ca: { x: 800, y: 450, z: 1 }, cb: { x: 800, y: 450, z: 1 }, c0: 0, cd: 1, ret: null };
  let ojB = [3, 3.14], ojT = [2, 2.12];
  const poner = (pre, n) => { for (const k in img) if (k[0] === pre) img[k].classList.toggle('on', k === pre + n); };
  const pose = p => { if (S.pose !== p) { S.pose = p; S.poseT = now(); } };
  function cam(x, y, z, d = 1.6) { S.ca = { ...S.cam }; S.cb = { x, y, z }; S.c0 = now(); S.cd = d; }
  function volar(x, y, d = 1.4) { S.ticA = { ...S.tic }; S.ticB = { x, y }; S.tv0 = now(); S.tvd = d; }
  const plano = (n, d) => cam(...PL[n], d);
  const ticEn = (x, y) => { S.tic = S.ticA = S.ticB = { x, y }; };
  const suave = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (u * 6 - 15) + 10);

  /* ---------- dibujo ---------- */
  const cx = $e('#ep-motas').getContext('2d'), motas = [...Array(46)].map(() => ({ x: Math.random() * 800, y: Math.random() * 450, r: .6 + Math.random() * 1.7, v: 3 + Math.random() * 7, f: Math.random() * 6 }));
  function capa(q, d) { const c = S.cam, z = 1 + (c.z - 1) * d, x = 800 + (c.x - 800) * d, y = 450 + (c.y - 450) * d; let tx = 800 - x * z, ty = 450 - y * z; tx = Math.min(0, Math.max(1600 - 1600 * z, tx)); ty = Math.min(0, Math.max(900 - 900 * z, ty)); $e(q).style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')'; }
  let raf = 0, vtUlt = T.vt, pUlt = performance.now(), detenidas = [];
  function cuadro() {
    if (!activa.vivo) return; raf = requestAnimationFrame(cuadro);
    // la pausa de la app congela también las animaciones del navegador
    if (C.pausa && !detenidas.length) detenidas = root.getAnimations({ subtree: true }).filter(a => a.playState === 'running').map(a => { a.pause(); return a; });
    else if (!C.pausa && detenidas.length) { detenidas.forEach(a => { try { a.play(); } catch (e) { } }); detenidas = []; }
    if (C.pausa || T.congelado) return;
    const p = performance.now(); if (T.vt !== vtUlt) { vtUlt = T.vt; pUlt = p; }
    const t = T.vt + Math.min(.016, (p - pUlt) / 1000) * T.vel, rt = t;
    let u = suave((t - S.c0) / S.cd); for (const k of 'xyz') S.cam[k] = S.ca[k] + (S.cb[k] - S.ca[k]) * u;
    const der = Math.sin(rt * .31) * 3; S.cam.x += der * .4; capa('#ep-cF', .86); capa('#ep-cC', .94); capa('#ep-cP', 1); S.cam.x -= der * .4;
    $e('#ep-fb').style.opacity = Math.min(1, Math.max(0, (S.cam.z - 1.04) / .5));
    /* pulso */
    let fase = 1, nb = -1; if (S.bpm && t >= S.t0 - .02) { const b = (t - S.t0) * S.bpm / 60; nb = Math.floor(b + .001); fase = b - nb; }
    const gol = nb >= 0 ? Math.exp(-fase * 6) : 0;
    /* Bach */
    if (rt > ojB[1]) { ojB = [rt + 2.2 + Math.random() * 3, 0]; ojB[1] = ojB[0] + .14; }
    let n; if (S.habla && t < S.habla.t0 + dur(S.habla.k)) { const a = (niv[S.habla.k] || [])[Math.floor((t - S.habla.t0) / .05)] || 0; n = a > .5 ? 'abierta' : a > .16 ? 'media' : 'cerrada'; } else { S.habla = null; n = S.pose || 'cerrada'; }
    if (/cerrada|media|abierta/.test(n) && rt > ojB[0]) n += '-ojos-cerrados'; poner('b', n); if (n !== S.ret && /cerrada|media|abierta/.test(n)) { S.ret = n; $e('#ep-cart i').style.backgroundImage = 'url(' + EP_DIR + 'b-' + n + '.webp)'; }
    const pt = t - S.poseT, ap = pt < .3 && pt >= 0 ? Math.sin(pt / .3 * Math.PI) * .022 : 0, hab = S.habla ? Math.sin(t * 5.2) * .35 : 0;
    B.style.transform = 'rotate(' + (Math.sin(rt * .8) * .45 + hab) + 'deg) scale(' + (1 + ap * .6) + ',' + (1 + Math.sin(rt * 1.7) * .006 - ap - gol * .014) + ')';
    /* Tic: vuelo en arco, péndulo con el pulso */
    u = suave((t - S.tv0) / S.tvd); const Aa = S.ticA, Z = S.ticB, arc = Math.sin(u * Math.PI) * -Math.min(120, Math.hypot(Z.x - Aa.x, Z.y - Aa.y) * .22);
    S.tic = { x: Aa.x + (Z.x - Aa.x) * u, y: Aa.y + (Z.y - Aa.y) * u + arc }; if (u >= 1) S.tic = { x: Z.x, y: Z.y };
    if (rt > ojT[1]) { ojT = [rt + 1.8 + Math.random() * 3, 0]; ojT[1] = ojT[0] + .12; }
    let m = S.ticPose || (t - S.ticHabla < .3 && t >= S.ticHabla ? 'abierta' : gol > .55 && S.bpm ? 'media' : 'cerrada'); if (m !== 'celebra' && rt > ojT[0]) m += '-ojos-cerrados'; poner('t', m);
    const pen = nb >= 0 ? (nb % 2 ? 1 : -1) * Math.cos(fase * Math.PI) * 9 : Math.sin(rt * 1.3) * 2.5, vu = u < 1 && u > 0 ? Math.max(-14, Math.min(14, (Z.x - Aa.x) * .05)) : 0;
    const ty = S.tic.y + Math.sin(rt * 2.1) * 7 - gol * 16 - (S.ticPose === 'celebra' ? Math.abs(Math.sin(rt * 6)) * 26 : 0);
    Ti.style.transform = 'translate(' + (S.tic.x - 146) + 'px,' + (ty - 140) + 'px) rotate(' + (pen + vu) + 'deg)';
    const lej = Math.max(.45, 1 - (770 - S.tic.y) / 700); $e('#ep-sT').style.cssText = 'width:200px;height:40px;transform:translate(' + (S.tic.x - 100) + 'px,748px) scale(' + lej + ');opacity:' + lej * .8;
    const on = $e('#ep-onda'); on.style.opacity = nb >= 0 ? Math.max(0, .85 - fase * 1.4) : 0; on.style.transform = 'translate(' + (S.tic.x - 150) + 'px,728px) scale(' + (.6 + fase * 1.1) + ')';
    const lt = t - S.latT, l1 = lt >= 0 && lt < .9 ? Math.exp(-lt * 7) + (lt > .2 ? .7 * Math.exp(-(lt - .2) * 7) : 0) : 0; $e('#ep-corazon').style.opacity = Math.min(1, l1); $e('#ep-corazon').style.transform = 'scale(' + (.7 + l1 * .45) + ')';
    $e('#ep-rayos').style.opacity = .8 + Math.sin(rt * .5) * .2;
    cx.clearRect(0, 0, 800, 450); for (const q of motas) { q.y -= q.v / 60; q.x += Math.sin(rt * .5 + q.f) * .12; if (q.y < -5) { q.y = 455; q.x = Math.random() * 800; } cx.globalAlpha = .22 + .3 * (.5 + .5 * Math.sin(rt + q.f)); cx.fillStyle = '#fff0c0'; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.fill(); }
  }

  /* ---------- teclado de la escena (DO4–DO6): sus toques entran por el motor, igual que el piano MIDI y el teclado del computador ---------- */
  const kb = $e('#ep-kb'), tec = {};
  { const bl = []; for (let n = 60; n <= 84; n++) if (!esNegra(n)) bl.push(n); const w = 100 / bl.length; bl.forEach((n, i) => { const e = el('div', 'ep-bl', kb); e.style.left = i * w + '%'; e.style.width = w + '%'; tec[n] = e; if ([0, 2, 5, 7, 9].includes(n % 12) && n < 84) { const g = el('div', 'ep-ng', kb); g.style.left = (i + 1) * w - w * .3 + '%'; g.style.width = w * .6 + '%'; tec[n + 1] = g; } }); }
  const abajo = new Set();
  for (const n in tec) {
    const e = tec[n];
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) { } abajo.add(+n); Entrada._nota(+n, 90, true, performance.now(), 'pantalla'); });
    for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(x, () => { if (abajo.delete(+n)) Entrada._nota(+n, 0, false, performance.now(), 'pantalla'); });
  }
  let oye = null;
  Esc.libre = e => { if (tec[e.n]) tec[e.n].classList.add('abajo'); if (oye) oye(e.n, e.t, e); };
  const fz = e => e.fuente === 'midi' || e.fuente === 'simulado' ? e.fuerza : null; // para el registro: la pantalla y el computador no miden fuerza
  const encendida = n => !!tec[n] && tec[n].classList.contains('pide');
  EscenaPulso.suelta = n => { if (tec[n]) tec[n].classList.remove('abajo'); };
  const brilla = n => { for (const k in tec) tec[k].classList.toggle('pide', +k === n); };
  // lo que se espera del niño (el simulado de las pruebas lee C.arr)
  function pide(paso, modo, esperando, pulsos, diag) { Object.assign(C.arr, { paso: 'escena ' + paso, serial: (C.arr.serial || 0) + 1, modo, esperando, pulsos: pulsos || null, idx: 0, diag: !!diag, fuerza: null, control: null, sostSeg: 0 }); }
  const nada = () => { C.arr.esperando = []; C.arr.pulsos = null; C.arr.modo = null; };

  /* ---------- piezas de pantalla ---------- */
  const tecl = v => { $e('#ep-teclado').classList.toggle('on', v); $e('#ep-cart').classList.toggle('bajo', !v); };
  async function dice(k, extra = .25) {
    pose(null); S.habla = { k, t0: now() + .05 }; const s = son(k, 'voz', S.habla.t0);
    $e('#ep-cart span').textContent = L[k]; $e('#ep-cart').classList.add('on'); lg('frase', { id: k, quien: /^t-/.test(k) ? 'tic' : 'bach' }); (C.frases = C.frases || []).push(k);
    await M.espera(listo => { const x = T.en(.05 + dur(k) + extra, listo); Voz.actual = { a: null, id: k, salta: () => { T.cancelar(x); try { s && s.stop(); } catch (e) { } S.habla = null; listo(); } }; }); // «Saltar frase» del modo padres
    Voz.actual = null; $e('#ep-cart').classList.remove('on');
  }
  function latidos(n, txt = '') { const l = $e('#ep-lat'); l.innerHTML = ''; for (let i = 0; i < n; i++) el('div', '', l).textContent = txt; l.classList.toggle('on', n > 0); return [...l.children]; }
  const EN_HOJA = { k: 20, y: 190, x1: 34, x2: 728, cl: 86, nx: 226, dx: 142, ty: 266, fs: 26 }, EN_LIBRO = { k: 19, y: 400, x1: 340, x2: 720, cl: 382, nx: 462, dx: 76, ty: 474, fs: 31 };
  const grado = m => Math.floor(m / 12) * 7 + [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][m % 12]; // escalón diatónico: el MI4 va en la primera línea
  function penta({ k, y, x1, x2, cl, nx, dx, ty, fs }) {
    const s = k, yG = y - s, e = k / 20; let h = ''; for (let i = 0; i < 5; i++) h += `<line x1="${x1}" x2="${x2}" y1="${y - i * s}" y2="${y - i * s}" stroke="#4a3220" stroke-width="2.4"/>`;
    const p = a => a.map(v => (v * s).toFixed(1)).join(' ');
    h += `<g transform="translate(${cl} ${yG})" fill="none" stroke="#2c1a0c" stroke-width="${5 * e}" stroke-linecap="round" stroke-linejoin="round"><path d="M${p([.1, 3.2])}L${p([.1, -3.4])}C${p([.1, -5.6, 1.9, -5.6, 1.7, -3.6])}C${p([1.5, -1.9, -1.9, -1.4, -1.7, .8])}C${p([-1.5, 2.3, .9, 2.4, 1.2, .6])}C${p([1.5, -1.2, -.6, -1.6, -.7, .2])}"/><path d="M${p([.1, 3.2])}C${p([.1, 4.4, -1.2, 4.6, -1.2, 3.5])}"/><circle cx="${-1.2 * s}" cy="${3.5 * s}" r="${.35 * s}" fill="#2c1a0c" stroke="none"/></g>`;
    MEL.forEach((m, i) => { const d = grado(m) - grado(64), x = nx + i * dx, yy = y - d * s / 2, elp = `cx="${x}" cy="${yy}" rx="${13.5 * e}" ry="${10 * e}" transform="rotate(-20 ${x} ${yy})"`; h += `<g class="ep-nt" data-i="${i}">${d <= -2 ? `<line x1="${x - 24 * e}" x2="${x + 24 * e}" y1="${y + s}" y2="${y + s}" stroke="#4a3220" stroke-width="2.4"/>` : ''}<ellipse class="ep-hu" ${elp} fill="#fffdf3" fill-opacity=".9" stroke="#8a6420" stroke-width="3.4" stroke-dasharray="4 4"/><g class="ep-ll" opacity="0"><ellipse ${elp} fill="#1b1626"/><line x1="${x + 12.4 * e}" x2="${x + 12.4 * e}" y1="${yy - 3 * e}" y2="${yy - 70 * e}" stroke="#1b1626" stroke-width="${3.6 * e}"/></g><text x="${x}" y="${ty}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#3b2412" class="ep-tn" opacity="0">${FIG.silaba}</text></g>`; }); return h;
  }
  function hoja(n) { $e('#ep-hoja').innerHTML = '<svg viewBox="0 0 762 632">' + penta(EN_HOJA) + '</svg>'; $e('#ep-hoja').classList.toggle('on', n); }
  const llena = (i, v = 1) => { const g = $e(`#ep-hoja .ep-nt[data-i="${i}"]`); if (g) { g.querySelector('.ep-ll').setAttribute('opacity', v); g.querySelector('.ep-tn').setAttribute('opacity', v); } };

  /* ---------- el cuaderno: dos páginas en perspectiva ---------- */
  const ORLA = (x, y) => `<g transform="translate(${x} ${y})" fill="none" stroke="#c9971a" stroke-width="3" stroke-linecap="round"><path d="M-120 0C-80 -14 -50 14 -16 0M120 0C80 -14 50 14 16 0"/><path d="M0 -9L9 0L0 9L-9 0Z" fill="#a3283c" stroke="none"/></g>`;
  const NG = { hx: 1062, hy: 398, px: 1121, py: 380, top: 190, tx: 1077 }; /* cabeza, plica y textos de la negra grande */
  function paginas() {
    $e('#ep-pI').innerHTML = `<text x="528" y="236" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="58" fill="#1d3a8a">${dat.titulo}</text>${ORLA(528, 268)}` + penta(EN_LIBRO).replaceAll('class="ep-ll" opacity="0"', 'class="ep-ll"').replaceAll('class="ep-tn" opacity="0"', 'class="ep-tn"').replaceAll('class="ep-hu"', 'class="ep-hu" display="none"') + ORLA(528, 556);
    $e('#ep-pD').innerHTML = `<circle id="ep-aura" cx="${NG.hx}" cy="${NG.hy}" r="118" fill="url(#ep-gAura)" opacity="0"/><defs><radialGradient id="ep-gAura"><stop offset="0" stop-color="#ffd24a" stop-opacity=".95"/><stop offset="1" stop-color="#ffd24a" stop-opacity="0"/></radialGradient></defs><g id="ep-cab" opacity="0"><ellipse cx="${NG.hx}" cy="${NG.hy}" rx="64" ry="46" transform="rotate(-20 ${NG.hx} ${NG.hy})" fill="#1b1626"/></g><line id="ep-pal" x1="${NG.px - 1}" x2="${NG.px - 1}" y1="${NG.py}" y2="${NG.top}" stroke="#1b1626" stroke-width="13" stroke-linecap="round" stroke-dasharray="200" stroke-dashoffset="200" opacity="0"/><text id="ep-tN" x="${NG.tx}" y="524" text-anchor="middle" font-size="60" font-weight="700" fill="#3b2412" opacity="0">${FIG.nombre}</text><text id="ep-tT" x="${NG.tx}" y="608" text-anchor="middle" font-size="80" font-weight="700" fill="#a3283c" opacity="0">${FIG.silaba}</text>`;
  }
  const PZ = { x: 42, y: 78 }; /* tintero, en pantalla */
  const plumaEn = (x, y) => `translate(${x - 4}px,${y - 282}px)`;
  function pluma(pasos, d) { anim('#ep-pluma', pasos.map(([p, x, y, o = 1]) => ({ offset: p, transform: plumaEn(x, y), opacity: o })), { duration: d * 1000, fill: 'forwards', easing: 'linear' }); }
  const sale = (q, d = 350) => { const e = $e(q); e.setAttribute('opacity', 1); anim(e, [{ opacity: 0 }, { opacity: 1 }], { duration: d }); };
  async function alLibro() {
    /* 1. la sala se detiene: Bach señala lo que el niño tocó */
    const t = now(); pose('senala'); son('arpa-seccion', 'fx', t + .35, .8); await dorm(1.15);
    /* 2. la hoja vuela al cuaderno y todo cambia de lugar */
    son('pagina', 'fx', 0, 1.6); paginas(); $e('#ep-libro').classList.add('on');
    anim('#ep-brillo', [{ opacity: 0 }, { opacity: .95, offset: .35 }, { opacity: 0 }], { duration: 1500, easing: 'ease-in-out' });
    anim('#ep-libro', [{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1, offset: .42 }, { opacity: 1 }], { duration: 1500 });
    anim('#ep-libro', [{ transform: 'scale(1.4)' }, { transform: 'scale(1)' }], { duration: 3200, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
    anim('#ep-hoja', [{ transform: 'none', opacity: 1 }, { transform: 'translate(-660px,205px) scale(.6) rotate(-2deg)', opacity: 1, offset: .75 }, { transform: 'translate(-675px,215px) scale(.56)', opacity: 0 }], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' });
    await dorm(2.2);
  }
  async function escribeNegra(voz) {
    const c = [NG.hx, NG.hy], a = [NG.px, NG.py], z = [NG.px, NG.top], f = [1236, 560];
    pluma([[0, PZ.x + 260, PZ.y - 120, 0], [.3, PZ.x, PZ.y], [.45, PZ.x, PZ.y + 10], [1, c[0] - 30, c[1]]], 1.5); await dorm(1.35);
    const Te = now() + .05, v = dice(voz, .5);
    programa(Te + .45, () => { son('pluma', 'fx', 0, .7); sale('#ep-cab', 500); const p = []; for (let i = 0; i <= 16; i++) { const g = i / 16 * Math.PI * 4, r = 1 - i / 20; p.push([i / 24, c[0] + Math.cos(g) * 34 * r, c[1] + Math.sin(g) * 20 * r]); } p.push([.72, a[0], a[1]], [.95, z[0], z[1]], [1, z[0] + 10, z[1] - 14]); pluma(p, 1.75); anim('#ep-pal', [{ strokeDashoffset: 200 }, { strokeDashoffset: 200, offset: .72 }, { strokeDashoffset: 0, offset: .95 }, { strokeDashoffset: 0 }], { duration: 1750, fill: 'forwards' }); });
    programa(Te + .45 + 1.27, () => $e('#ep-pal').setAttribute('opacity', 1));
    programa(Te + 2.34, () => { sale('#ep-tN'); pluma([[0, z[0] + 10, z[1] - 14], [1, f[0], f[1]]], .9); });
    programa(Te + 4.05, at => { sale('#ep-tT', 150); anim('#ep-tT', [{ fontSize: '80px' }, { fontSize: '98px' }, { fontSize: '80px' }], { duration: 500 }); clic(at, false); });
    programa(Te + 4.6, () => pluma([[0, f[0], f[1]], [1, c[0] + 20, c[1]]], .4));
    programa(Te + 4.95, () => { const p = []; for (let i = 0; i <= 20; i++) { const g = i / 20 * Math.PI * 6; p.push([i / 20, c[0] + Math.cos(g) * 30, c[1] + Math.sin(g) * 17]); } pluma(p, 1.3); anim('#ep-aura', [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: .9, offset: .7 }, { opacity: 0 }], { duration: 1900 }); });
    programa(Te + 6.6, () => pluma([[0, c[0] + 30, c[1]], [1, PZ.x + 220, PZ.y - 160, 0]], .9));
    await v;
    /* lo que tocó, ahora escrito: suena y cada negra se enciende */
    const t = now() + .3; MEL.forEach((n, i) => programa(t + i, at => { piano(n, .8, at); clic(at, i === 0); const g = $e(`#ep-pI .ep-nt[data-i="${i}"]`); g.querySelectorAll('.ep-ll ellipse,.ep-ll line').forEach(e => anim(e, [{ fill: '#e0a21a', stroke: '#e0a21a' }, { fill: '#1b1626', stroke: '#1b1626' }], { duration: 950, easing: 'ease-in' })); anim('#ep-aura', [{ opacity: .95 }, { opacity: 0 }], { duration: 850 }); }));
    await hasta(t + 4.4);
  }
  async function delLibro() {
    son('pagina', 'fx', 0, 1.6); $e('#ep-hoja').className = ''; plano('general', .01); ticEn(900, 560);
    anim('#ep-brillo', [{ opacity: 0 }, { opacity: .9, offset: .4 }, { opacity: 0 }], { duration: 1100 }); await dorm(.45); guarda(); await dorm(.5);
  }
  function guarda() { for (const q of ['#ep-libro', '#ep-hoja', '#ep-pluma', '#ep-brillo']) $e(q).getAnimations().forEach(a => a.cancel()); $e('#ep-libro').className = ''; $e('#ep-pI').innerHTML = $e('#ep-pD').innerHTML = ''; }

  /* ---------- actividades (quedan anotadas en el registro de la clase, como los demás ejercicios) ---------- */
  const anota = (m, modo, total, aciertos, fallos, ok, intentos = 1) => cierraEj({ tag: dat.titulo + ' · ' + m.nombre, modo, total, aciertos, fallos, ok, intentos, demos: 0 });
  /* cualquier tecla, una por pulso; no hay error */
  async function conTic(m, txt) {
    const bpm = m.bpm, n = m.tics, l = latidos(n, txt), per = 60 / bpm, t0 = now() + .5; S.bpm = bpm; S.t0 = t0; let c = 0, si = 0, ult = -1; const max = n * 2 + 4; kb.classList.add('cual');
    for (let i = 0; i < max; i++) programa(t0 + i * per, at => clic(at, i % 4 === 0));
    /* Bach canta desde el quinto tic, siempre con el piano doblando su DO (regla de Daniel) */
    const tc = t0 + 4 * per; if (m.canto) programa(tc - .05, () => { S.habla = { k: 'canto', t0: tc - .04 }; son('canto', 'voz', tc - .04, .8); for (let i = 0; i < 8; i++) for (const q of [48, 60]) piano(q, .34, tc + i * per); });
    pide(m.id, 'tempo', Array.from({ length: n }, (_, i) => MEL[i % MEL.length]), Array.from({ length: n }, (_, i) => t0 + (i + 4) * per), true);
    const F = Registro.abrir({ ej: dat.ref + '-' + m.id, tipo: 'pulso', hab: 'pulso', guia: 'voz' }); // vale cualquier tecla: «ok» = cayó en el tic
    oye = (nt, t, ev) => { kb.classList.remove('cual'); const b = (t - t0) / per, q = Math.round(b), bien = Math.abs(b - q) <= .25 && q !== ult && q >= 0; F.nota(c < n ? 'cualquier' : null, nt, { ok: bien, avanza: true, desfase: (b - q) * per * 1000, fuerza: fz(ev) }); if (c >= n) return; l[c].classList.add(bien ? 'si' : 'casi'); if (bien) si++; ult = q; c++; C.arr.idx = c; };
    try {
      await cuando(() => c >= n, max * per); nada(); if (m.canto) await hasta(tc + 8.1); await dorm(.55); oye = null; S.bpm = 0; corta(); latidos(0); kb.classList.remove('cual');
      for (let i = c; i < n; i++) F.omitida('cualquier');
      F.cerrar('completo');
    } finally { F.cerrar('cortado'); }
    anota(m, 'pulso', n, si, c - si, c >= (m.minimo || Math.ceil(n / 2))); return c;
  }
  async function aTuRitmo(m) {
    hoja(true); let i = 0, ult = now(), mal = 0; brilla(MEL[0]); pide(m.id, 'espera', MEL.slice());
    const F = Registro.abrir({ ej: dat.ref + '-' + m.id, tipo: 'melodia', hab: 'ritmo-tan', guia: 'tecla' });
    oye = (n, t, ev) => { ult = now(); F.nota(i < MEL.length ? MEL[i] : null, n, { luz: encendida(MEL[i]), fuerza: fz(ev) }); if (i >= MEL.length) return; if (n === MEL[i]) { llena(i); clic(now() + .01, false); S.latT = -9; i++; C.arr.idx = i; brilla(MEL[i]); } else mal++; };
    Quieto.poner([[180, 3]]); // tres minutos sin tocar: la pausa de siempre
    try {
      let aviso = 0; while (i < MEL.length) { await cuando(() => i >= MEL.length || now() - ult > 9); if (i < MEL.length) { ult = now(); if (aviso++ < 2) { await dice(m.voz_aviso); ult = now(); } } }
      F.cerrar('completo');
    } finally { F.cerrar('cortado'); }
    Quieto.parar(); oye = null; nada(); anota(m, 'espera', MEL.length, i, mal, true); await dorm(1);
  }
  async function aTempo(m, bpm, intento = 1) {
    hoja(true); const per = 60 / bpm, t0 = now() + .6; S.bpm = bpm; S.t0 = t0;
    for (let i = 0; i < 8; i++) {
      programa(t0 + i * per, at => clic(at, i % 4 === 0));
      if (i < 4) { const k = dat.cuenta[i]; son(k, 'tic', t0 + i * per - (EP_ADELANTO[k] || .17), 1); programa(t0 + i * per, at => { S.ticHabla = at; const e = $e('#ep-num'); e.textContent = L[k]; anim(e, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: .2 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: per * 900 }); }); }
    }
    MEL.forEach((n, i) => programa(t0 + (3.55 + i) * per, () => brilla(n)));
    const ok = [0, 0, 0, 0]; let mal = 0; pide(m.id, 'tempo', MEL.slice(), MEL.map((_, i) => t0 + (4 + i) * per));
    const F = Registro.abrir({ ej: dat.ref + '-' + m.id, tipo: 'pulso', hab: 'pulso', intento, guia: 'tecla' }); if (intento > 1) F.ayuda(1);
    oye = (n, t, ev) => { const x = (t - t0) / per - 4, q = Math.round(x), cerca = q >= 0 && q < 4 && Math.abs(x - q) * per <= .22 && !ok[q]; F.nota(cerca ? MEL[q] : null, n, { avanza: true, luz: cerca && encendida(MEL[q]), desfase: cerca ? (x - q) * per * 1000 : null, fuerza: fz(ev) }); if (cerca && n === MEL[q]) { ok[q] = 1; llena(q); } else mal++; };
    try {
      await hasta(t0 + 8 * per - .1); oye = null; nada(); brilla(-1);
      for (let q = 0; q < 4; q++) if (!ok[q]) F.omitida(MEL[q]);
      F.cerrar('completo');
    } finally { F.cerrar('cortado'); }
    S.bpm = 0; corta(); await dorm(.35); return { r: ok.reduce((a, b) => a + b), mal };
  }

  /* ---------- la escena, momento por momento ---------- */
  const MOM = {
    async corazon(m) {
      tecl(false); plano('general', .01); ticEn(-200, 170); padEntra(); await dorm(1.1); plano(m.plano, 3.4); await dorm(.7);
      const t = now(); for (let i = 0; i < m.latidos; i++) programa(t + 1.6 + i, at => { latido(at); S.latT = at; }); await dice(m.voz, .5); pose('escucha'); await dorm(1.1);
    },
    async con_tic(m) { plano(m.plano, 2); volar(930, 560, 1.9); padSale(2.4); await dorm(.9); hola(now() + .3); await dorm(1.2); pose(null); tecl(true); await dice(m.voz, .1); await conTic(m); },
    async despacio(m) { plano(m.plano, 1); tecl(true); await dice(m.voz, .1); await conTic(m); },
    async rapido(m) {
      plano(m.plano, 1); tecl(true); await dice(m.voz, .1);
      if (await conTic(m) < m.minimo) { await dice(m.voz_mal); return; }
      S.ticPose = 'celebra'; son('yuju', 'voz', 0, .75); volar(930, 470, .35); await dorm(.5); volar(930, 560, .6); await dorm(1); S.ticPose = null;
    },
    async tan(m) {
      plano(m.plano, 1.6); tecl(false);
      { const v = dice(m.voz, .1); programa(now() + 2.1, () => { plano(m.plano_despues, 1.2); tecl(true); kb.classList.add('cual'); }); await v; }
      await conTic(m, FIG.silaba);
    },
    async ritmo(m) { plano(m.plano, 1.6); tecl(true); await dice(m.voz, .1); await aTuRitmo(m); },
    async cuenta(m) {
      plano(m.plano, 1); tecl(true); hoja(true); await dice(m.voz, .1);
      let x = await aTempo(m, m.bpm), intentos = 1; if (x.r < 4) { await dice(m.voz_reintento, .1); x = await aTempo(m, m.bpm_reintento, 2); intentos = 2; }
      anota(m, 'tempo', 4, x.r, x.mal, x.r === 4, intentos);
      if (x.r === 4) { S.ticPose = 'celebra'; pose('aplaude'); const ap = son('aplauso-sala', 'voz', 0, 4.5); await dorm(2); if (ap) ap.g.gain.setTargetAtTime(1.1, ac.currentTime, .25); await dice(m.voz_bien); S.ticPose = null; } else await dice(m.voz_mal);
    },
    async negra(m) {
      plano(m.plano, .6); tecl(false); S.ticPose = null; if (!$e('#ep-hoja').classList.contains('on')) hoja(true); for (let i = 0; i < MEL.length; i++) llena(i);
      await alLibro(); await escribeNegra(m.voz); await dorm(.8); // del cuaderno se pasa directo a DO, RE y MI, sin aplauso (Daniel, 23-dic)
    },
  };

  /* ---------- correr y recoger ---------- */
  try {
    await cargar();
    poner('b', 'cerrada'); poner('t', 'cerrada'); cuadro(); root.classList.add('ep-ver');
    for (const m of dat.momentos) {
      if (!MOM[m.id]) throw new Error('escena pulso: momento desconocido ' + m.id);
      lg('escena', { momento: m.id });
      if (m.id !== 'corazon' && m.id !== 'con_tic' && S.ticB.x < 0) ticEn(930, 560); // si el editor cambió el orden, Tic ya está en la sala
      await MOM[m.id](m);
      if (m.id !== 'ritmo' && m.id !== 'cuenta') hoja(false);
    }
    root.classList.remove('ep-ver'); await dorm(.6);
  } finally {
    // salida (terminó, «saltar momento», reiniciar o terminar la clase): ni temporizadores, ni sonido, ni DOM
    activa.vivo = false; cancelAnimationFrame(raf); removeEventListener('resize', medir); corta(); oye = null; Esc.libre = null; EscenaPulso.suelta = null; Quieto.parar(); Voz.actual = null; nada();
    abajo.forEach(n => Entrada._nota(n, 0, false, performance.now(), 'pantalla')); abajo.clear();
    for (const s of fuentes) { try { s.stop(); } catch (e) { } } fuentes.clear(); pad = null; if (fin) { try { fin.disconnect(); } catch (e) { } }
    root.getAnimations({ subtree: true }).forEach(a => a.cancel()); root.remove();
  }
}

const EscenaPulso = { suelta: null };
// el motor no avisa las notas que se sueltan a quien escucha: un solo oyente permanente para apagar la tecla de la escena
Entrada.on(ev => { if (!ev.on && EscenaPulso.suelta) EscenaPulso.suelta(ev.nota); });
// las escenas jugables que la fábrica sabe correr: ref → función(datos del momento)
const ESCENAS = { pulso: escenaPulso };
