'use strict';
// =====================================================================
//  ESCENA JUGABLE «EL ECO» (1.1.2): Bach toca frases cortas y el niño las repite de oído; después el niño inventa y Bach lo imita,
//  las frases se ven en partitura y aparece el libro. Es la escena aprobada (charlas/escena-1-1-2/index.html) dentro del motor:
//  momento de clase de tipo «escena» con ref «eco». Lo editable (orden de los momentos, frases y su volumen, melodías, tiempos,
//  planos de cámara) viene en los datos de la clase; aquí solo está el código de cada momento.
//  Del motor usa: el reloj virtual T (pausa, velocidad de pruebas), M (cancelar), las notas por Entrada → Esc.libre (el sonido de la
//  tecla del niño lo pone el motor), cierraEj y C.arr (niño simulado). Se monta bajo #ec (lienzo de 1600×900) y al salir no deja nada.
//  Imágenes y sonidos: web/clase/escenas/eco/ (los copia build-clase.js).
// =====================================================================
const EC_DIR = 'escenas/eco/';
const EC_SONIDOS = ['p54', 'p57', 'p60', 'p63', 'p66', 'p69', 'p72', 'p75', 'pad']; // propios de la escena (clase/escenas/eco/)
const EC_SFX = []; // no usa efectos de clase/sfx/

async function escenaEco(dat) {
  const L = dat.lineas, PL = dat.planos, VOL = dat.volumen || {}, ECOS = dat.ecos, TM = dat.tiempos, BEAT = TM.pulso_seg;
  const activa = { vivo: true };
  /* ---------- montaje ---------- */
  ES({ fondo: 'estudio-dia', tira: 1, kb: false, bach: null });
  const root = el('div', '', V.E); root.id = 'ec';
  root.innerHTML = '<div id="ec-esc">' +
    '<div class="ec-capa" id="ec-cF"><img class="ec-bg" src="' + EC_DIR + 'dia-blur.webp" alt=""></div>' +
    '<div class="ec-capa" id="ec-cP"><div class="ec-pj" id="ec-bach" style="left:779px;top:205px;width:622px;height:597px"></div></div>' +
    '<div id="ec-rayos"></div><div id="ec-vin"></div><canvas id="ec-motas" width="800" height="450" style="width:1600px;height:900px"></canvas>' +
    '<div id="ec-hoja"></div><div id="ec-cart"><i></i><span></span></div><div id="ec-teclado"><div id="ec-kb"></div></div>' +
    '<div id="ec-lib"><img src="' + EC_DIR + 'estudio-libro.webp" alt=""><div id="ec-brillo"></div></div><div id="ec-burb"></div></div>';
  const $e = q => root.querySelector(q);
  function medir() { const z = Math.min(1280 / 1600, V.H / 900); $e('#ec-esc').style.transform = 'scale(' + z + ') translate(-50%,-50%)'; }
  medir(); addEventListener('resize', medir);

  /* ---------- audio: el mismo contexto de la app (así la pausa lo congela) y todo el tiempo sale del reloj virtual ---------- */
  A.iniciar();
  const ac = A.listo ? KitSonido.contexto() : null, bus = {}, buf = {}, niv = {}, fuentes = new Set(); let fin = null;
  if (ac) { fin = ac.createDynamicsCompressor(); fin.connect(ac.destination); for (const [n, g] of [['voz', 1], ['piano', .85]]) { bus[n] = ac.createGain(); bus[n].gain.value = g; bus[n].connect(fin); } }
  const now = () => T.vt;
  const aud = vt => A.deVirtual(vt || T.vt); // instante virtual → reloj de audio
  const dur = id => buf[id] ? buf[id].duration : (Voz.dur[id] || 3);
  async function cargar() {
    const claves = [...new Set([...EC_SONIDOS, ...Object.keys(L)])];
    const sonidos = !ac ? [] : claves.map(async c => {
      try { const r = await fetch(EC_DIR + c + '.mp3'); if (!r.ok) return; const b = await r.arrayBuffer(); buf[c] = await new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }); } catch (e) { console.warn('escena: sonido ' + c, e); }
    });
    const fotos = [...root.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(() => { }) : Promise.resolve());
    await M.espera(listo => { Promise.all(sonidos.concat(fotos)).then(() => listo()); });
    for (const c of Object.keys(L)) { if (!buf[c]) continue; const d = buf[c].getChannelData(0), p = Math.floor(buf[c].sampleRate * .05), a = []; let mx = 0; for (let i = 0; i < d.length; i += p) { let s = 0; for (let j = i; j < Math.min(d.length, i + p); j++) s += d[j] * d[j]; const r = Math.sqrt(s / p); a.push(r); mx = Math.max(mx, r); } niv[c] = a.map(x => x / (mx || 1)); }
  }
  function son(c, b, at, vol = 1, rate = 1) { if (!ac || !buf[c]) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[c]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(bus[b]); s.start(aud(at)); fuentes.add(s); s.onended = () => fuentes.delete(s); s.g = g; return s; }
  /* el sonido de la burbuja: el colchón de la bienvenida; se abre mientras sube y sigue sonando hacia la escena del libro */
  let pad = null;
  function padEntra() { padSale(.05); if (!ac || !buf.pad) return; const t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter(), s = ac.createBufferSource(); s.buffer = buf.pad; s.loop = true; s.loopStart = .2; s.loopEnd = 25.2; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(9000, t + 2.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.24, t + 1.4); g.gain.linearRampToValueAtTime(.12, t + 4.6); s.connect(f); f.connect(g); g.connect(bus.voz); s.start(t, .2); fuentes.add(s); s.onended = () => fuentes.delete(s); pad = { g, s }; }
  function padSale(d = 2) { if (!pad) return; const p = pad, t = ac.currentTime; pad = null; const v = p.g.gain.value; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(v, t); p.g.gain.setTargetAtTime(0, t, d / 4); p.s.stop(t + d + .1); }

  /* ---------- esperas cancelables (M.cancelar las corta) ---------- */
  const hasta = t => dormir(Math.max(0, t - T.vt));
  const dorm = s => dormir(s);
  const cuando = async (f, tope = 1e9) => { const tf = T.vt + tope; while (!f() && T.vt < tf) await dormir(.05); };
  let prog = []; // lo programado: f recibe el instante virtual en que debe sonar
  const programa = (at, f) => prog.push(T.en(Math.max(0, at - T.vt - .07 * T.vel), () => f(Math.max(at, T.vt))));
  const corta = () => { prog.forEach(T.cancelar); prog = []; };

  /* ---------- personajes ---------- */
  const B = $e('#ec-bach'), img = {};
  const bocas = ['cerrada', 'media', 'abierta'].flatMap(b => [b, b + '-ojos-cerrados']);
  [...bocas, 'escucha'].forEach(n => { const i = new Image(); i.src = EC_DIR + 'b-' + n + '.webp'; i.alt = ''; B.appendChild(i); img[n] = i; });
  const S = { pose: null, habla: null, bur: null, lib: 0, libB: 0, bri: 0, briB: 0, z: 0, pista: false, ultima: 0, cam: null, ca: null, cb: null, c0: 0, cd: 1, ret: null };
  { const p = PL[dat.momentos[0].plano], c = { x: p[0], y: p[1], z: p[2] }; S.cam = { ...c }; S.ca = S.cb = c; }
  let ojB = [3, 3.14];
  const poner = n => { for (const c in img) img[c].classList.toggle('on', c === n); };
  const pose = p => { S.pose = p; };
  function plano(n, d = 1.6) { const p = PL[n]; S.ca = { ...S.cam }; S.cb = { x: p[0], y: p[1], z: p[2] }; S.c0 = now(); S.cd = d; }
  const suave = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (u * 6 - 15) + 10);

  /* ---------- dibujo ---------- */
  const cx = $e('#ec-motas').getContext('2d'), motas = [...Array(46)].map(() => ({ x: Math.random() * 800, y: Math.random() * 450, r: .6 + Math.random() * 1.7, v: 3 + Math.random() * 7, f: Math.random() * 6 }));
  function capa(q, d) { const c = S.cam, z = 1 + (c.z - 1) * d, x = 800 + (c.x - 800) * d, y = 450 + (c.y - 450) * d; let tx = 800 - x * z, ty = 450 - y * z; tx = Math.min(0, Math.max(1600 - 1600 * z, tx)); ty = Math.min(0, Math.max(900 - 900 * z, ty)); $e(q).style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')'; }
  let raf = 0, vtUlt = T.vt, pUlt = performance.now(), antes = T.vt;
  function cuadro() {
    if (!activa.vivo) return; raf = requestAnimationFrame(cuadro);
    root.classList.toggle('ec-quieto', !!C.pausa); // la pausa de la app congela también las animaciones de las teclas
    if (C.pausa || T.congelado) return;
    const p = performance.now(); if (T.vt !== vtUlt) { vtUlt = T.vt; pUlt = p; }
    const t = T.vt + Math.min(.016, (p - pUlt) / 1000) * T.vel, rt = t, dt = Math.min(.05 * T.vel, Math.max(0, t - antes)); antes = t;
    const u = suave((t - S.c0) / S.cd); for (const c of 'xyz') S.cam[c] = S.ca[c] + (S.cb[c] - S.ca[c]) * u;
    capa('#ec-cF', .86); capa('#ec-cP', 1);
    if (rt > ojB[1]) { ojB = [rt + 2.4 + Math.random() * 3, 0]; ojB[1] = ojB[0] + .14; }
    let n; if (S.habla && t < S.habla.t0 + dur(S.habla.k)) { const a = (niv[S.habla.k] || [])[Math.max(0, Math.floor((t - S.habla.t0) / .05))] || 0; n = a > .5 ? 'abierta' : a > .16 ? 'media' : 'cerrada'; } else { S.habla = null; n = S.pose || 'cerrada'; }
    if (/^(cerrada|media|abierta)$/.test(n) && rt > ojB[0]) n += '-ojos-cerrados'; poner(n); if (n !== S.ret && /^(cerrada|media|abierta)/.test(n)) { S.ret = n; $e('#ec-cart i').style.backgroundImage = 'url(' + EC_DIR + 'b-' + n + '.webp)'; }
    B.style.transform = 'scale(1,' + (1 + Math.sin(rt * 1.7) * .004) + ')';
    /* el libro, el brillo y la burbuja */
    S.lib += (S.libB - S.lib) * Math.min(1, dt * 3.2); S.bri += (S.briB - S.bri) * Math.min(1, dt * 2); S.z += dt * (S.libB ? .022 : 0);
    $e('#ec-lib').style.opacity = S.lib; $e('#ec-brillo').style.opacity = S.bri * (.85 + Math.sin(rt * 2) * .12); const z = 2.1 + S.z; $e('#ec-lib img').style.transform = 'translate(' + (800 - 732 * z) + 'px,' + (520 - 718 * z) + 'px) scale(' + z + ')';
    const b = S.bur, be = $e('#ec-burb');
    if (!b) be.style.opacity = 0; else { const k = b.d ? suave((t - b.t) / b.d) : 1, x = b.x + (b.x1 - b.x) * k + Math.sin(k * 6.28) * 34, y = b.y + (b.y1 - b.y) * k - Math.sin(k * 3.14) * (b.alto || 0), e = b.z + (b.z1 - b.z) * k; be.style.opacity = Math.max(0, Math.min(1, (t - b.n) / .4)) * (b.fin ? Math.max(0, Math.min(1, (b.fin - t) / .5)) : 1); be.style.transform = 'translate(' + x + 'px,' + (y + Math.sin(rt * 2.2) * 4) + 'px) scale(' + e + ')'; }
    cx.clearRect(0, 0, 800, 450); for (const m of motas) { m.y -= m.v / 60; m.x += Math.sin(rt * .5 + m.f) * .12; if (m.y < -5) { m.y = 455; m.x = Math.random() * 800; } cx.globalAlpha = .22 + .3 * (.5 + .5 * Math.sin(rt + m.f)); cx.fillStyle = '#fff0c0'; cx.beginPath(); cx.arc(m.x, m.y, m.r, 0, 7); cx.fill(); }
  }

  /* ---------- teclado de la escena (DO4–DO5, grande): sus toques entran por el motor, igual que el piano MIDI y el del computador ---------- */
  const kb = $e('#ec-kb'), tec = {};
  { const bl = []; for (let n = 60; n <= 72; n++) if (!esNegra(n)) bl.push(n); const w = 100 / bl.length; bl.forEach((n, i) => { const e = el('div', 'ec-bl', kb); e.style.left = i * w + '%'; e.style.width = w + '%'; tec[n] = e; if ([0, 2, 5, 7, 9].includes(n % 12) && n < 72) { const g = el('div', 'ec-ng', kb); g.style.left = (i + 1) * w - w * .3 + '%'; g.style.width = w * .6 + '%'; tec[n + 1] = g; } }); }
  const abajo = new Set();
  for (const n in tec) {
    const e = tec[n];
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) { } abajo.add(+n); Entrada._nota(+n, 90, true, performance.now(), 'pantalla'); });
    for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(x, () => { if (abajo.delete(+n)) Entrada._nota(+n, 0, false, performance.now(), 'pantalla'); });
  }
  let oye = null, oyeS = null; const viv = new Set(); // teclas que el niño tiene oprimidas
  Esc.libre = e => { viv.add(e.n); if (tec[e.n]) tec[e.n].classList.add('abajo'); if (oye) oye(e.n, e.tv, e.fuerza, e); };
  const fz = e => e.fuente === 'midi' || e.fuente === 'simulado' ? e.fuerza : null; // para el registro: la pantalla y el computador no miden fuerza
  EscenaEco.suelta = n => { if (!viv.delete(n)) return; if (tec[n]) tec[n].classList.remove('abajo'); if (oyeS) oyeS(n, T.vt); };
  const brilla = n => { for (const k in tec) tec[k].classList.toggle('pide', +k === n); };
  // lo que se espera del niño (el simulado de las pruebas lee C.arr)
  function pide(paso, modo, esperando) { Object.assign(C.arr, { paso: 'escena ' + paso, serial: (C.arr.serial || 0) + 1, modo, esperando, pulsos: null, idx: 0, diag: false, fuerza: null, control: null, sostSeg: 0 }); }
  const nada = () => { C.arr.esperando = []; C.arr.modo = null; };
  /* una nota de Bach: suena en el reloj de audio (o en el piano del niño si papá eligió «Mi piano») y la tecla se enciende con ella */
  const ZP = [54, 57, 60, 63, 66, 69, 72, 75];
  function bach(n, at, d, v, i) {
    programa(at, t => {
      if (Mus.aMidi()) Salida.nota(n, Math.round(v * 100), aud(t), d);
      else { const z = ZP.reduce((a, b) => Math.abs(b - n) < Math.abs(a - n) ? b : a), s = son('p' + z, 'piano', t, v, 2 ** ((n - z) / 12)); if (s) { s.g.gain.setTargetAtTime(0, aud(t + d), .14); s.stop(aud(t + d) + .9); } }
      if (tec[n]) tec[n].classList.add('abajo'); marca(i, 'suena');
    });
    programa(at + d - .07, () => { if (tec[n] && !viv.has(n)) tec[n].classList.remove('abajo'); marca(i, ''); });
  }

  /* ---------- piezas de pantalla ---------- */
  const tecl = v => { $e('#ec-teclado').classList.toggle('on', v); $e('#ec-cart').classList.toggle('bajo', !v); };
  async function dice(id, extra = .25) {
    pose(null); S.habla = { k: id, t0: now() + .05 }; const s = son(id, 'voz', S.habla.t0, VOL[id] || 1);
    $e('#ec-cart span').textContent = L[id]; $e('#ec-cart').classList.add('on'); lg('frase', { id, quien: 'bach' }); (C.frases = C.frases || []).push(id);
    await M.espera(listo => { const x = T.en(.05 + dur(id) + extra, listo); Voz.actual = { a: null, id, salta: () => { T.cancelar(x); try { s && s.stop(); } catch (e) { } S.habla = null; listo(); } }; }); // «Saltar frase» del modo padres
    Voz.actual = null; $e('#ec-cart').classList.remove('on');
  }
  const turno = q => { const k = $e('#ec-teclado').classList; k.toggle('mio', q === 'bach'); k.toggle('tuyo', q === 'nino'); };

  /* ---------- la partitura ---------- */
  function escribe(seq) {
    const s = 40, y = 262, yG = y - s, x1 = 36, x2 = 782, a = s / 20; let h = ''; for (let i = 0; i < 5; i++) h += `<line x1="${x1}" x2="${x2}" y1="${y - i * s}" y2="${y - i * s}" stroke="#4a3220" stroke-width="3.4"/>`;
    const p = v => v.map(q => (q * s).toFixed(1)).join(' ');
    h += `<g transform="translate(116 ${yG})" fill="none" stroke="#2c1a0c" stroke-width="${5 * a}" stroke-linecap="round" stroke-linejoin="round"><path d="M${p([.1, 3.2])}L${p([.1, -3.4])}C${p([.1, -5.6, 1.9, -5.6, 1.7, -3.6])}C${p([1.5, -1.9, -1.9, -1.4, -1.7, .8])}C${p([-1.5, 2.3, .9, 2.4, 1.2, .6])}C${p([1.5, -1.2, -.6, -1.6, -.7, .2])}"/><path d="M${p([.1, 3.2])}C${p([.1, 4.4, -1.2, 4.6, -1.2, 3.5])}"/><circle cx="${-1.2 * s}" cy="${3.5 * s}" r="${.35 * s}" fill="#2c1a0c" stroke="none"/></g>`;
    const paso = { 60: -2, 62: -1, 64: 0, 65: 1, 67: 2 }; let x = 300;
    seq.forEach(([n, d], i) => { const yy = y - paso[n] * s / 2; h += `<g class="ec-nt" data-i="${i}"><circle class="ec-br" cx="${x}" cy="${yy}" r="${s * 1.25}" fill="#ffc84a" fill-opacity=".55"/>${n === 60 ? `<line x1="${x - s * 1.15}" x2="${x + s * 1.15}" y1="${yy}" y2="${yy}" stroke="#4a3220" stroke-width="3.4"/>` : ''}<ellipse cx="${x}" cy="${yy}" rx="${s * .66}" ry="${s * .46}" transform="rotate(-20 ${x} ${yy})" ${d > 1 ? `fill="#fffaf0" stroke="currentColor" stroke-width="7"` : `fill="currentColor"`}/><line x1="${x + s * .62}" x2="${x + s * .62}" y1="${yy - 5}" y2="${yy - s * 3.3}" stroke="currentColor" stroke-width="6.5"/></g>`; x += d > 1 ? 200 : 160; });
    $e('#ec-hoja').innerHTML = `<svg viewBox="0 0 818 398">${h}<line x1="${x2}" x2="${x2}" y1="${y - 4 * s}" y2="${y}" stroke="#4a3220" stroke-width="6"/></svg>`; $e('#ec-hoja').classList.add('on');
  }
  const marca = (i, c) => { const g = $e(`#ec-hoja .ec-nt[data-i="${i}"]`); if (g) g.setAttribute('class', 'ec-nt ' + c); };

  /* ---------- un eco: toca Bach, responde el niño (con una segunda vuelta guiada si falló) ---------- */
  async function eco(paso, seq, conHoja) {
    let r = null;
    for (let vez = 0; vez < 2; vez++) {
      turno('bach'); brilla(-1); await dorm(.3); let t = now() + .05; seq.forEach(([n, d], i) => { bach(n, t, d * BEAT, .8, i); t += d * BEAT; }); await hasta(t - .12);
      turno('nino'); const got = []; let bien = true, ult = now(); const guia = vez === 1, sig = () => brilla(seq[got.length] ? seq[got.length][0] : -1);
      pide(paso, 'espera', seq.map(x => x[0]));
      /* registro de notas: una fila por vuelta */
      const F = Registro.abrir({ ej: dat.ref + '-' + paso, tipo: 'eco', hab: 'eco-' + seq.length, intento: vez + 1, guia: guia ? 'tecla' : 'eco' }); if (guia) F.ayuda(1);
      oye = (n, t, v, ev) => { ult = now(); const e = seq[got.length][0]; F.nota(e, n, { luz: guia || S.pista, fuerza: fz(ev), avanza: !(guia || S.pista) }); if ((guia || S.pista) && n !== e) return; if (n !== e) bien = false; const i = got.length; got.push(n); C.arr.idx = got.length; S.ultima = n; S.pista = false; brilla(-1); if (conHoja) { marca(i, 'tuya'); programa(now() + .55, () => marca(i, '')); } if (got.length === seq.length) oye = null; else if (guia) sig(); };
      if (guia) sig();
      try {
        while (got.length < seq.length && now() - ult < TM.espera_seg) { await cuando(() => got.length === seq.length || (!S.pista && !guia && now() - ult > TM.ayuda_seg), 1); if (got.length < seq.length && !guia && !S.pista && now() - ult > TM.ayuda_seg) { S.pista = true; F.ayuda(1); sig(); } }
        for (const [p] of seq.slice(got.length)) F.omitida(p);
        F.cerrar('completo');
      } finally { F.cerrar('cortado'); }
      oye = null; nada(); S.pista = false; brilla(-1); await cuando(() => !viv.size, 1.6); turno(null); await dorm(.35);
      const completo = got.length === seq.length;
      r = { completo, limpio: vez === 0 && bien && completo, malas: (r ? r.malas : 0) + seq.reduce((a, x, i) => a + (i < got.length && got[i] !== x[0] ? 1 : 0), 0), vueltas: vez + 1 };
      if (bien) break;
    }
    return r;
  }
  /* ---------- al revés: el niño inventa y Bach lo repite igual, con su mismo ritmo ---------- */
  async function imita(m, k) {
    const N = [], K = kb; turno('nino'); K.classList.add('cual'); let ult = now(), dichos = 0;
    const F = Registro.abrir({ ej: dat.ref + '-' + m.id, tipo: 'libre', hab: 'inventa', guia: 'voz' });
    const toca = (n, t, v, ev) => { F.nota(null, n, { fuerza: fz(ev) }); K.classList.remove('cual'); ult = t; if (N.length < 8) N.push({ n, t, v: (v || 90) / 127, d: null }); C.arr.idx = N.length; };
    oye = toca; oyeS = (n, t) => { ult = t; const x = [...N].reverse().find(x => x.n === n && x.d === null); if (x) x.d = t - x.t; };
    pide(m.id, 'ritmo', m.ejemplos[k % m.ejemplos.length]); // cualquier cosa vale; el niño simulado toca este ejemplo
    const t0 = now();
    try {
      while (!(N.length && !viv.size && now() - ult > TM.silencio_seg) && !(N.length >= 8 && now() - ult > .35)) {
        await cuando(() => false, .1);
        if (!N.length && now() - t0 > TM.invita_seg + dichos * TM.repite_seg) { if (dichos++ > 1) break; await dice(m.voz_aviso, 0); }
      }
      F.cerrar('completo');
    } finally { F.cerrar('cortado'); }
    oye = oyeS = null; nada(); K.classList.remove('cual'); if (!N.length) { turno(null); return false; }
    turno('bach'); await dorm(.35); const a = now() + .05, z = N[0].t; let f = a; for (const x of N) { const d = Math.max(.16, Math.min(3, x.d || .4)), v = .35 + x.v * .65; bach(x.n, a + x.t - z, d, v * .92, -1); f = Math.max(f, a + x.t - z + d); } await hasta(f + .35); turno(null); await dorm(.3);
    return true;
  }
  /* actividades (quedan anotadas en el registro de la clase, como los demás ejercicios) */
  const anota = (m, modo, total, aciertos, fallos, ok, intentos = 1) => cierraEj({ tag: dat.titulo + ' · ' + m.nombre, modo, total, aciertos, fallos, ok, intentos, demos: 0 });
  async function ecos(m, lista, conHoja) {
    let limpios = 0, hechos = 0, malas = 0, vueltas = 1;
    Quieto.poner([[180, 3]]); // tres minutos sin tocar: la pausa de siempre
    for (const i of lista) { if (conHoja) { escribe(ECOS[i]); await dorm(.25); } const r = await eco(m.id, ECOS[i], conHoja); if (r.limpio) limpios++; if (r.completo) hechos++; malas += r.malas; vueltas = Math.max(vueltas, r.vueltas); }
    Quieto.parar(); anota(m, 'espera', lista.length, limpios, malas, hechos === lista.length, vueltas);
  }

  /* ---------- la escena, momento por momento ---------- */
  const MOM = {
    async mismo(m) { await dorm(.4); tecl(true); await dorm(.6); await dice(m.voz, .1); await ecos(m, ECOS.map((_, i) => i), false); },
    async reves(m) {
      tecl(true); await dorm(.3); await dice(m.voz, .1); let n = 0; Quieto.poner([[180, 3]]);
      for (let k = 0; k < m.veces; k++) if (await imita(m, k)) n++;
      Quieto.parar(); anota(m, 'libre', m.veces, n, 0, n > 0);
    },
    async partitura(m) {
      tecl(true); await dorm(.3); escribe(ECOS[m.ecos[0]]); $e('#ec-cart').classList.add('sobre'); await dice(m.voz, .2);
      await ecos(m, m.ecos, true); if (S.ultima) await dice(m.voz_bien, .15);
    },
    async libro(m) {
      tecl(true); const e = tec[S.ultima || 67], x = e ? 42 + e.offsetLeft + e.offsetWidth / 2 : 800, t = now(); S.z = 0;
      S.bur = { x, y: 760, x1: 800, y1: 500, z: .5, z1: 1.25, t, n: t, d: 3.6, alto: 330 }; padEntra(); await dorm(.35); $e('#ec-hoja').classList.remove('on'); turno(null); tecl(false); $e('#ec-cP').classList.add('va'); await dorm(.85); S.libB = 1; await dorm(1.75); S.bur.fin = now() + .6; S.briB = 1.5; await dorm(1.3); S.bur = null; S.briB = .8; $e('#ec-cart').classList.remove('sobre'); await dice(m.voz, 1.2); padSale(2.4); await dorm(1.6);
    },
  };
  // cada momento empieza con la pantalla limpia (por si el editor cambia el orden)
  const limpia = () => { $e('#ec-hoja').classList.remove('on'); $e('#ec-cart').classList.remove('sobre'); $e('#ec-cP').classList.remove('va'); S.libB = S.briB = 0; S.bur = null; turno(null); };

  /* ---------- correr y recoger ---------- */
  try {
    await cargar();
    poner('cerrada'); cuadro(); root.classList.add('ec-ver');
    for (const m of dat.momentos) {
      if (!MOM[m.id]) throw new Error('escena eco: momento desconocido ' + m.id);
      lg('escena', { momento: m.id }); limpia(); plano(m.plano); await MOM[m.id](m);
    }
    root.classList.remove('ec-ver'); await dorm(.6);
  } finally {
    // salida (terminó, «saltar momento», reiniciar o terminar la clase): ni temporizadores, ni sonido, ni DOM
    activa.vivo = false; cancelAnimationFrame(raf); removeEventListener('resize', medir); corta(); oye = oyeS = null; Esc.libre = null; EscenaEco.suelta = null; Quieto.parar(); Voz.actual = null; nada();
    abajo.forEach(n => Entrada._nota(n, 0, false, performance.now(), 'pantalla')); abajo.clear(); viv.clear();
    for (const s of fuentes) { try { s.stop(); } catch (e) { } } fuentes.clear(); pad = null; if (fin) { try { fin.disconnect(); } catch (e) { } }
    root.remove();
  }
}

const EscenaEco = { suelta: null };
Entrada.on(ev => { if (!ev.on && EscenaEco.suelta) EscenaEco.suelta(ev.nota); });
ESCENAS.eco = escenaEco;
