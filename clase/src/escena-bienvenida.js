'use strict';
// =====================================================================
//  ESCENA JUGABLE «BIENVENIDA Y PRIMER SONIDO» (1.1.1): Bach en su estudio casi a oscuras; la primera tecla del niño despierta el
//  cuarto y luego aprende a sentarse (vela, pies quietos, burbuja). Es la escena aprobada (charlas/escena-1-1-1/index.html) dentro
//  del motor: momento de clase de tipo «escena» con ref «bienvenida». Lo editable (orden de los momentos, frases y su volumen,
//  tiempos, planos de cámara) viene en los datos de la clase; aquí solo está el código de cada momento.
//  Del motor usa: el reloj virtual T (pausa, velocidad de pruebas), M (cancelar), las notas por Entrada → Esc.libre (el sonido de la
//  tecla lo pone el motor), cierraEj y C.arr (niño simulado). Se monta bajo #eb (lienzo de 1600×900) y al salir no deja nada.
//  El niño del medallón es el de la clase (Sarah o David). Imágenes y sonidos: web/clase/escenas/bienvenida/ (los copia build-clase.js).
// =====================================================================
const EB_DIR = 'escenas/bienvenida/';
const EB_SONIDOS = ['pasos', 'ambiente', 'pad']; // propios de la escena (clase/escenas/bienvenida/)
const EB_SFX = ['respira-in', 'respira-out']; // efectos que ya están en clase/sfx/ (build-clase.js los reúne en la carpeta de la escena)
const EB_HUECO = { sarah: [394, 374], david: [420, 404] }; // el hueco de la mano, dentro del medallón (según el dibujo de cada niño)

async function escenaBienvenida(dat) {
  const L = dat.lineas, PL = dat.planos, VOL = dat.volumen || {};
  const activa = { vivo: true }, quien = S_(), k = G.d.ninos[quien];
  const de = v => typeof v === 'string' ? v : v[quien]; // una línea puede ser distinta para cada niño
  /* ---------- montaje ---------- */
  ES({ fondo: 'estudio-dia', tira: 1, kb: false, bach: null });
  const root = el('div', '', V.E); root.id = 'eb';
  const foto = (n, extra = '') => '<img src="' + EB_DIR + n + '.webp" alt=""' + extra + '>';
  root.innerHTML = '<div id="eb-esc">' +
    '<div class="eb-capa" id="eb-cF">' + foto('noche', ' class="eb-bg"') + foto('noche-blur', ' class="eb-bg" id="eb-nb" style="opacity:0"') + '<div id="eb-luz" style="display:none">' + foto('dia', ' class="eb-bg"') + foto('cortina-i', ' class="eb-cort" id="eb-cI"') + foto('cortina-d', ' class="eb-cort" id="eb-cD"') + foto('dia-blur', ' class="eb-bg" id="eb-fb" style="opacity:0"') + '</div></div>' +
    '<div class="eb-capa" id="eb-cP"><div class="eb-som" style="left:945px;top:752px;width:290px;height:56px"></div><div class="eb-pj" id="eb-bach" style="left:779px;top:205px;width:622px;height:597px"></div></div>' +
    '<div id="eb-rayos"></div><div id="eb-vin"></div><div id="eb-calma"></div><div id="eb-sombra"></div><div id="eb-aro"></div>' +
    '<div id="eb-med">' +
    '<div class="eb-v" id="eb-vN"><svg viewBox="0 0 542 542"><ellipse cx="285" cy="478" rx="200" ry="20" fill="#8a5a20" opacity=".28"/><g transform="translate(118 0)"><path d="M-46 482C-46 462 46 462 46 482C46 490 -46 490 -46 482Z" fill="#c9971a" stroke="#4a3010" stroke-width="4"/><path d="M-11 466L-7 418L7 418L11 466Z" fill="#e8b93c" stroke="#4a3010" stroke-width="4"/><path d="M-26 418C-26 408 26 408 26 418L20 428L-20 428Z" fill="#e8b93c" stroke="#4a3010" stroke-width="4"/><rect x="-15" y="262" width="30" height="152" rx="7" fill="#fff8e2" stroke="#4a3010" stroke-width="4"/><path d="M-13 268c6 26 -2 34 3 48" stroke="#e6d3a3" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 262v-12" stroke="#4a3010" stroke-width="4"/></g><defs><radialGradient id="eb-gH"><stop offset="0" stop-color="#ffd45c" stop-opacity=".85"/><stop offset="1" stop-color="#ffd45c" stop-opacity="0"/></radialGradient></defs><g transform="translate(118 252)"><circle id="eb-halo" cx="0" cy="-26" r="50" fill="url(#eb-gH)"/><g id="eb-fuego"><path id="eb-fA" fill="#ff9d1e" stroke="#c4550c" stroke-width="3"/><path id="eb-fB" fill="#fff0a8"/></g></g></svg>' +
    foto('banco', ' style="left:285px;top:294px;width:190px;height:190px"') + foto('banco', ' id="eb-bq" style="left:186px;top:425px;width:128px;height:60px"') + '<div id="eb-nino" class="eb-nino" style="position:absolute;left:176px;top:26px;width:306px;height:428px"></div></div>' +
    '<div class="eb-v" id="eb-vM"><svg viewBox="0 0 542 542"><g stroke="#5a4020" stroke-width="4"><rect x="-10" y="392" width="140" height="170" rx="8" fill="#fffdf3"/><rect x="130" y="392" width="140" height="170" rx="8" fill="#fffdf3"/><rect x="270" y="392" width="140" height="170" rx="8" fill="#fffdf3"/><rect x="410" y="392" width="150" height="170" rx="8" fill="#fffdf3"/></g><rect x="-10" y="380" width="580" height="16" fill="#5a4020"/></svg>' + foto(quien + '-mano', ' style="left:40px;top:188px;width:470px"') + '</div>' +
    '</div>' +
    '<div id="eb-burb"></div><canvas id="eb-motas" width="800" height="450" style="width:1600px;height:900px"></canvas>' +
    '<div id="eb-cart"><i></i><span></span></div><div id="eb-teclado"><div id="eb-kb"></div></div></div>';
  const $e = q => root.querySelector(q);
  function medir() { const z = Math.min(1280 / 1600, V.H / 900); $e('#eb-esc').style.transform = 'scale(' + z + ') translate(-50%,-50%)'; }
  medir(); addEventListener('resize', medir);

  /* ---------- audio: el mismo contexto de la app (así la pausa lo congela) y todo el tiempo sale del reloj virtual ---------- */
  A.iniciar();
  const ac = A.listo ? KitSonido.contexto() : null, bus = {}, buf = {}, niv = {}, fuentes = new Set(); let fin = null;
  if (ac) { fin = ac.createDynamicsCompressor(); fin.connect(ac.destination); for (const [n, g] of [['voz', 1], ['fx', .45]]) { bus[n] = ac.createGain(); bus[n].gain.value = g; bus[n].connect(fin); } }
  const now = () => T.vt;
  const aud = vt => A.deVirtual(vt || T.vt);
  const dur = id => buf[id] ? buf[id].duration : (Voz.dur[id] || 3);
  async function cargar() {
    const claves = [...new Set([...EB_SONIDOS, ...EB_SFX, ...Object.keys(L)])];
    const sonidos = !ac ? [] : claves.map(async c => {
      try { const r = await fetch(EB_DIR + c + '.mp3'); if (!r.ok) return; const b = await r.arrayBuffer(); buf[c] = await new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }); } catch (e) { console.warn('escena: sonido ' + c, e); }
    });
    const fotos = [...root.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(() => { }) : Promise.resolve());
    await M.espera(listo => { Promise.all(sonidos.concat(fotos)).then(() => listo()); });
    for (const c of Object.keys(L)) { if (!buf[c]) continue; const d = buf[c].getChannelData(0), p = Math.floor(buf[c].sampleRate * .05), a = []; let mx = 0; for (let i = 0; i < d.length; i += p) { let s = 0; for (let j = i; j < Math.min(d.length, i + p); j++) s += d[j] * d[j]; const r = Math.sqrt(s / p); a.push(r); mx = Math.max(mx, r); } niv[c] = a.map(x => x / (mx || 1)); }
  }
  function son(c, b, at, vol = 1, desde = 0) { if (!ac || !buf[c]) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[c]; g.gain.value = vol; s.connect(g); g.connect(bus[b]); s.start(aud(at), desde); fuentes.add(s); s.onended = () => fuentes.delete(s); return s; }
  /* fondos en bucle: el colchón worship (en el tono de la primera nota del niño) y el ambiente del estudio a oscuras */
  function bucle(c, ini, finb, vol, sube, rate = 1) { if (!ac || !buf[c]) return null; const t = ac.currentTime, g = ac.createGain(), s = ac.createBufferSource(); s.buffer = buf[c]; s.loop = true; s.loopStart = ini; s.loopEnd = finb < 0 ? s.buffer.duration + finb : finb; s.playbackRate.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + sube); s.connect(g); g.connect(bus.voz); s.start(t, c === 'pad' ? ini : .5); fuentes.add(s); s.onended = () => fuentes.delete(s); return { g, s }; }
  function apaga(x, d) { if (!x) return; const t = ac.currentTime, v = x.g.gain.value; x.g.gain.cancelScheduledValues(t); x.g.gain.setValueAtTime(v, t); x.g.gain.setTargetAtTime(0, t, d / 4); x.s.stop(t + d + .1); }
  let pad = null, amb = null;
  const padSale = d => { apaga(pad, d); pad = null; }, ambSale = d => { apaga(amb, d); amb = null; };
  const padEntra = (rate = 1, sube = 3) => { padSale(.05); pad = bucle('pad', .2, 24.2, .1, sube, rate); };
  const ambEntra = () => { ambSale(.05); amb = bucle('ambiente', .1, -.1, 1.5, .8); };

  /* ---------- esperas cancelables (M.cancelar las corta) ---------- */
  const dorm = s => dormir(s);
  const cuando = async (f, tope = 1e9) => { const tf = T.vt + tope; while (!f() && T.vt < tf) await dormir(.05); };
  let prog = []; // lo programado: f recibe el instante virtual en que debe sonar
  const programa = (at, f) => prog.push(T.en(Math.max(0, at - T.vt - .07 * T.vel), () => f(Math.max(at, T.vt))));
  const corta = () => { prog.forEach(T.cancelar); prog = []; };

  /* ---------- personajes ---------- */
  const B = $e('#eb-bach'), img = {}, ni = {};
  const bocas = ['cerrada', 'media', 'abierta'].flatMap(b => [b, b + '-ojos-cerrados']);
  [...bocas, 'escucha', 'espalda', 'perfil', 'trescuartos'].forEach(n => { const i = new Image(); i.src = EB_DIR + 'b-' + n + '.webp'; i.alt = ''; B.appendChild(i); img[n] = i; });
  ['e0', 'e1', 'e2', 'e3', 'e4', 'p0', 'p1', 'p3', 'p4'].forEach(n => { const i = new Image(); i.src = EB_DIR + quien + '-' + n + '.webp'; i.alt = ''; $e('#eb-nino').appendChild(i); ni[n] = i; });
  $e('#eb-nino').classList.toggle('dav', quien === 'david');
  const S = { pose: null, poseT: -9, habla: null, cam: { x: 800, y: 450, z: 1 }, ca: { x: 800, y: 450, z: 1 }, cb: { x: 800, y: 450, z: 1 }, c0: 0, cd: 1, ya: false, luz: 0, on0: -99, ox: 800, espA: 0, espB: 0, esp0: -9, pies: 0, pieT: 0, llama: 0, llamaB: 0, fl: -9, bur: null, asi: 0, paso: [], resp: 0, respB: 0, calma: 0, calmaB: 0, cf: { x: 0, y: 0, z: 1 }, ret: null };
  let ojB = [3, 3.14], chispas = [];
  const poner = n => { for (const c in img) img[c].classList.toggle('on', c === n); };
  const pose = p => { if (S.pose !== p) { S.pose = p; S.poseT = now(); } };
  function cam(x, y, z, d = 1.6, ya = false) { S.ya = ya; S.ca = { ...S.cam }; S.cb = { x, y, z }; S.c0 = now(); S.cd = d; }
  const plano = (n, d, ya) => cam(...PL[n], d, ya); // ya: arranca en plena marcha y solo frena al llegar
  const suave = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (u * 6 - 15) + 10);
  const estalla = (x, y, n = 46) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 150; chispas.push({ x: x / 2, y: y / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t: now(), d: .9 + Math.random() * .9, r: 1.2 + Math.random() * 3.2 }); } };

  /* ---------- dibujo ---------- */
  const cx = $e('#eb-motas').getContext('2d'), motas = [...Array(46)].map(() => ({ x: Math.random() * 800, y: Math.random() * 450, r: .6 + Math.random() * 1.7, v: 3 + Math.random() * 7, f: Math.random() * 6 }));
  function capa(q, d) { const c = S.cam, z = 1 + (c.z - 1) * d, x = 800 + (c.x - 800) * d, y = 450 + (c.y - 450) * d; let tx = 800 - x * z, ty = 450 - y * z; tx = Math.min(0, Math.max(1600 - 1600 * z, tx)); ty = Math.min(0, Math.max(900 - 900 * z, ty)); $e(q).style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')'; return { x: tx, y: ty, z }; }
  const llamaD = h => `M0 0C-15 -8 -17 -28 0 ${-62 * h}C17 -28 15 -8 0 0Z`;
  let raf = 0, vtUlt = T.vt, pUlt = performance.now(), antes = T.vt;
  function cuadro() {
    if (!activa.vivo) return; raf = requestAnimationFrame(cuadro);
    root.classList.toggle('eb-quieto', !!C.pausa); // la pausa de la app congela también las animaciones de las teclas
    if (C.pausa || T.congelado) return;
    const p = performance.now(); if (T.vt !== vtUlt) { vtUlt = T.vt; pUlt = p; }
    const t = T.vt + Math.min(.016, (p - pUlt) / 1000) * T.vel, rt = t, dt = Math.min(.05 * T.vel, Math.max(0, t - antes)); antes = t;
    const uc = Math.min(1, Math.max(0, (t - S.c0) / S.cd)), u = S.ya ? Math.sin(uc * Math.PI / 2) : suave(uc); for (const c of 'xyz') S.cam[c] = S.ca[c] + (S.cb[c] - S.ca[c]) * u;
    let bam = 0, lad = 0; S.paso.forEach((q, i) => { const f = (t - q) / .62; if (f > 0 && f < 1) { bam = Math.sin(f * Math.PI) * 5; lad = (i % 2 ? 1 : -1) * Math.sin(f * Math.PI) * 4; } });
    const der = Math.sin(rt * .31) * 1.2 + lad; S.cam.x += der; S.cam.y += bam; S.cf = capa('#eb-cF', .86); capa('#eb-cP', 1); S.cam.x -= der; S.cam.y -= bam;
    S.calma += (S.calmaB - S.calma) * Math.min(1, dt * 1.1); S.resp += (S.respB - S.resp) * Math.min(1, dt * 1.5); $e('#eb-calma').style.opacity = S.calma;
    $e('#eb-nb').style.opacity = $e('#eb-fb').style.opacity = Math.min(1, Math.max(0, (S.cam.z - 1.04) / .5));
    /* la luz nace en la tecla y despierta el cuarto */
    const w = t - S.on0, luz = $e('#eb-luz'), aro = $e('#eb-aro'); let lz = S.luz;
    if (w < 4) {
      const R = 2300 * suave(w / 2.6) + w * 30; lz = suave((w - .45) / 1.5); const c = S.cf, mx = (S.ox - c.x) / c.z, my = (800 - c.y) / c.z, m = `radial-gradient(circle at ${mx}px ${my}px,#000 ${Math.max(0, R / c.z - 240)}px,transparent ${R / c.z + 1}px)`; luz.style.display = 'block'; luz.style.maskImage = luz.style.webkitMaskImage = m;
      aro.style.opacity = Math.max(0, 1 - w / 2.1) * .9; aro.style.transform = `translate(${S.ox}px,800px) scale(${R / 90 + .01})`; const v = suave((w - 1) / 2.2); $e('#eb-cI').style.transform = `scaleX(${1 - v})`; $e('#eb-cD').style.transform = `scaleX(${1 - v})`; if (w > 3.6) S.luz = 1;
    } else { aro.style.opacity = 0; luz.style.display = S.luz ? 'block' : 'none'; luz.style.maskImage = luz.style.webkitMaskImage = 'none'; $e('#eb-cI').style.transform = $e('#eb-cD').style.transform = 'scaleX(0)'; }
    B.style.filter = lz > .995 ? 'none' : `brightness(${.6 + .4 * lz}) saturate(${.7 + .3 * lz}) hue-rotate(${-10 * (1 - lz)}deg)`;
    $e('#eb-sombra').style.opacity = 1 - lz; $e('#eb-vin').style.opacity = lz; $e('#eb-rayos').style.opacity = lz * (.8 + Math.sin(rt * .5) * .2);
    /* Bach: quieto; respira y pestañea */
    if (rt > ojB[1]) { ojB = [rt + 2.4 + Math.random() * 3, 0]; ojB[1] = ojB[0] + .14; }
    let n; if (S.habla && t < S.habla.t0 + dur(S.habla.k)) { const a = (niv[S.habla.k] || [])[Math.max(0, Math.floor((t - S.habla.t0) / .05))] || 0; n = a > .5 ? 'abierta' : a > .16 ? 'media' : 'cerrada'; } else { S.habla = null; n = S.pose || 'cerrada'; }
    if (/^(cerrada|media|abierta)$/.test(n) && rt > ojB[0]) n += '-ojos-cerrados'; poner(n); if (n !== S.ret && /^(cerrada|media|abierta)/.test(n)) { S.ret = n; $e('#eb-cart i').style.backgroundImage = 'url(' + EB_DIR + 'b-' + n + '.webp)'; }
    const pt = t - S.poseT, ap = pt >= 0 && pt < .3 && !['perfil', 'trescuartos'].includes(S.pose) ? Math.sin(pt / .3 * Math.PI) * .016 : 0, hab = S.habla ? Math.sin(t * 5.2) * .3 : 0;
    B.style.transform = `rotate(${Math.sin(rt * .8) * .35 + hab}deg) scale(${1 + ap * .6 + S.resp * .012},${1 + Math.sin(rt * 1.7) * .006 - ap + S.resp * .02})`;
    /* el niño del medallón, la vela y la burbuja */
    const esp = S.espA + (S.espB - S.espA) * suave((t - S.esp0) / .9); S.pies += ((S.pieT ? 1 : 0) - S.pies) * Math.min(1, dt * (S.pieT ? 5 : 3.2)); S.llama += (S.llamaB - S.llama) * Math.min(1, dt * 2.6);
    let q = 'e' + Math.round(esp * 4); if (esp > .98 && S.pies > .08) q = ['p0', 'p1', 'e4', 'p3', 'p4'][Math.max(0, Math.min(4, Math.round(2 + Math.sin(rt * 6.4) * S.pies * 2.4)))];
    for (const c in ni) ni[c].classList.toggle('on', c === q);
    const fz = Math.exp(-Math.max(0, t - S.fl) * 1.6) * (t >= S.fl ? 1 : 0), tem = S.pies * (Math.sin(rt * 17) * 9 + Math.sin(rt * 29) * 6) + Math.sin(rt * 2.3) * 1.4, h = .55 + S.llama * .85 + fz * .5 + S.pies * Math.sin(rt * 23) * .12;
    $e('#eb-fuego').setAttribute('transform', `rotate(${tem})`); $e('#eb-fA').setAttribute('d', llamaD(h)); $e('#eb-fB').setAttribute('d', llamaD(h * .55)); $e('#eb-halo').setAttribute('r', 46 + S.llama * 44 + fz * 60);
    const b = S.bur, be = $e('#eb-burb');
    if (!b) be.style.opacity = 0; else { const g = b.d ? suave((t - b.t) / b.d) : 1; let x = b.x + (b.x1 - b.x) * g; const y = b.y + (b.y1 - b.y) * g, z = b.z + (b.z1 - b.z) * g; if (b.sube) x += Math.sin(g * 7) * 26; be.style.opacity = Math.max(0, Math.min(1, (t - b.n) / .5)) * (b.fin ? Math.max(0, Math.min(1, (b.fin - t) / .45)) : 1); be.style.transform = `translate(${x}px,${y + Math.sin(rt * 2.2) * 4}px) scale(${z * (1 + Math.sin(rt * 3) * .02 + fz * .12)})`; be.style.filter = `brightness(${1 + g * (b.sube ? .6 : 0) + fz * .35})`; }
    cx.clearRect(0, 0, 800, 450); for (const m of motas) { m.y -= m.v / 60; m.x += Math.sin(rt * .5 + m.f) * .12; if (m.y < -5) { m.y = 455; m.x = Math.random() * 800; } cx.globalAlpha = (.12 + .88 * lz) * (.22 + .3 * (.5 + .5 * Math.sin(rt + m.f))); cx.fillStyle = '#fff0c0'; cx.beginPath(); cx.arc(m.x, m.y, m.r, 0, 7); cx.fill(); }
    chispas = chispas.filter(c => t - c.t < c.d); for (const c of chispas) { const g = t - c.t, e = 1 - g / c.d; cx.globalAlpha = Math.max(0, Math.min(1, e)); cx.fillStyle = c.r > 3.2 ? '#fff' : c.r > 2.2 ? '#5b8cf5' : '#f0a915'; cx.beginPath(); cx.arc(c.x + c.vx * g * (1 - g * .25), c.y + c.vy * g + 34 * g * g, Math.max(0, c.r * (.5 + e * .7)), 0, 7); cx.fill(); }
  }

  /* ---------- teclado de la escena (DO4–DO6): sus toques entran por el motor, igual que el piano MIDI y el teclado del computador ---------- */
  const kb = $e('#eb-kb'), tec = {};
  { const bl = []; for (let n = 60; n <= 84; n++) if (!esNegra(n)) bl.push(n); const w = 100 / bl.length; bl.forEach((n, i) => { const e = el('div', 'eb-bl', kb); e.style.left = i * w + '%'; e.style.width = w + '%'; tec[n] = e; if ([0, 2, 5, 7, 9].includes(n % 12) && n < 84) { const g = el('div', 'eb-ng', kb); g.style.left = (i + 1) * w - w * .3 + '%'; g.style.width = w * .6 + '%'; tec[n + 1] = g; } }); }
  const abajo = new Set();
  for (const n in tec) {
    const e = tec[n];
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) { } abajo.add(+n); Entrada._nota(+n, 90, true, performance.now(), 'pantalla'); });
    for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(x, () => { if (abajo.delete(+n)) Entrada._nota(+n, 0, false, performance.now(), 'pantalla'); });
  }
  let oye = null;
  Esc.libre = e => { if (tec[e.n]) tec[e.n].classList.add('abajo'); if (oye) oye(e.n, e); };
  const fz = e => e.fuente === 'midi' || e.fuente === 'simulado' ? e.fuerza : null; // para el registro: la pantalla y el computador no miden fuerza
  EscenaBienvenida.suelta = n => { if (tec[n]) tec[n].classList.remove('abajo'); };

  /* ---------- piezas de pantalla ---------- */
  const tecl = v => { $e('#eb-teclado').classList.toggle('on', v); $e('#eb-cart').classList.toggle('bajo', !v); };
  async function dice(id, extra = .25) {
    if (['escucha', 'espalda'].includes(S.pose) || S.asi) pose(null); S.asi = 0; S.habla = { k: id, t0: now() + .05 }; const s = son(id, 'voz', S.habla.t0, VOL[id] || 1);
    $e('#eb-cart span').textContent = L[id]; $e('#eb-cart').classList.add('on'); lg('frase', { id, quien: 'bach' }); (C.frases = C.frases || []).push(id);
    await M.espera(listo => { const x = T.en(.05 + dur(id) + extra, listo); Voz.actual = { a: null, id, salta: () => { T.cancelar(x); try { s && s.stop(); } catch (e) { } S.habla = null; listo(); } }; }); // «Saltar frase» del modo padres
    Voz.actual = null; $e('#eb-cart').classList.remove('on');
  }
  const vista = v => { for (const q of ['N', 'M']) $e('#eb-v' + q).classList.toggle('on', q === v); };
  const espalda = (v, ya) => { S.espA = ya ? v : S.espB; S.espB = v; S.esp0 = ya ? -9 : now(); };
  const medallon = on => $e('#eb-med').classList.toggle('on', on);
  const banquito = v => $e('#eb-bq').classList.toggle('on', v);
  const calma = m => { if (!S.luz && S.on0 < 0) S.luz = 1; tecl(false); S.calmaB = 1; plano(m.plano, 3); }; // si el editor cambió el orden, el cuarto ya está despierto
  const MX = 409, MY = 323; // centro del medallón en la escena
  const mano = () => [129 + EB_HUECO[quien][0], 43 + EB_HUECO[quien][1]];

  /* espera una tecla, la que sea: no hay error ni tope (la pausa de siempre a los tres minutos) */
  async function tecla(m, alTocar) {
    let n = null; kb.classList.add('cual');
    Object.assign(C.arr, { paso: 'escena ' + m.id, serial: (C.arr.serial || 0) + 1, modo: 'espera', esperando: [67], pulsos: null, idx: 0, diag: true, fuerza: null, control: null, sostSeg: 0 });
    const F = Registro.abrir({ ej: dat.ref + '-' + m.id, tipo: 'libre', hab: 'primer-sonido', guia: 'voz' });
    oye = (x, ev) => { if (n !== null) return; F.nota(null, x, { fuerza: fz(ev) }); n = x; kb.classList.remove('cual', 'mas'); oye = null; C.arr.idx = 1; alTocar(x); };
    Quieto.poner([[180, 3]]);
    try {
      let a = 0; while (n === null) { await cuando(() => n !== null, m.aviso_seg); if (n === null) { kb.classList.add('mas'); if (a++ % 2 === 0) pose('escucha'); else await dice(m.voz_aviso); } }
      F.cerrar('completo');
    } finally { F.cerrar('cortado'); }
    Quieto.parar(); oye = null; C.arr.esperando = []; C.arr.modo = null; kb.classList.remove('cual', 'mas');
  }

  /* ---------- la escena, momento por momento ---------- */
  const MOM = {
    async amanece(m) { // el niño entra de puntillas: cámara y pasos van juntos
      S.luz = 0; S.on0 = -99; tecl(false); S.asi = 0; S.pose = 'espalda'; const p = PL[m.plano_inicio]; S.cam = { x: p[0], y: p[1], z: p[2] };
      plano(m.plano, m.entrada_seg, true); ambEntra(); const t = now(); son('pasos', 'voz', t, 1, .4); S.paso = m.pasos.map(x => t + x - .4); await dorm(m.entrada_seg - .4);
      /* se detiene. Silencio. Bach lo sintió llegar */
      await dorm(m.silencio_seg); pose('perfil'); await dorm(.5); pose('trescuartos'); await dorm(.24); pose(null); await dorm(.4); plano(m.plano_habla, 4.6); await dice(de(m.voz_hola), .4); await dice(m.voz, .45);
    },
    async su_sonido(m) {
      S.luz = 0; S.on0 = -99; if (!amb) ambEntra(); plano(m.plano, 2.2); await dorm(.5); tecl(true); await dice(m.voz, .1);
      await tecla(m, n => {
        const e = tec[n]; S.ox = e ? 40 + 8 + (e.offsetLeft + e.offsetWidth / 2) : 800; S.on0 = now(); ambSale(3.5); S.asi = 1; pose('cerrada-ojos-cerrados'); plano(m.plano_luz, 2.6);
        const x = ((n % 12) + 6) % 12 - 6; programa(now() + .9, () => padEntra(2 ** ((x > 5 ? x - 12 : x) / 12), 3.5));
      });
      cierraEj({ tag: dat.titulo + ' · ' + m.nombre, modo: 'libre', total: 1, aciertos: 1, fallos: 0, ok: true, intentos: 1, demos: 0 });
      await dorm(1); tecl(false); await dorm(2.4); plano(m.plano_despues, 3); await dorm(.6); await dice(m.voz_despues, .9);
    },
    async relajarse(m) {
      if (!S.luz && S.on0 < 0) S.luz = 1;
      tecl(false); S.calmaB = 1; plano(m.plano_antes, 1.6); await dorm(.9); plano(m.plano, 9); await dice(m.voz, .35); await dice(m.voz_sigue, .5);
      /* la burbuja respira con él: crece al tomar aire y se achica al soltarlo */
      const t0 = now(), r = m.respira_seg; S.bur = { x: MX, y: MY, x1: MX, y1: MY, z: .4, z1: 1.3, t: t0, n: t0, d: 1.4 }; await dice(m.voz_respira, .15); S.asi = 1; pose('cerrada-ojos-cerrados');
      for (let i = 0; i < m.respiraciones; i++) {
        let t = now(); son('respira-in', 'fx', 0, 1.1); S.respB = 1; S.bur = { ...S.bur, z: S.bur.z1, z1: 3.3, t, d: r }; await dorm(r + .1);
        t = now(); son('respira-out', 'fx', 0, 1); S.respB = 0; S.bur = { ...S.bur, z: 3.3, z1: 1.3, t, d: r }; await dorm(r + .1);
      }
      /* y se vuelve el medallón */
      banquito(false); espalda(0, true); S.llama = S.llamaB = 0; S.pieT = 0; S.pies = 0; vista('N'); const t = now(); S.bur = { ...S.bur, z: 1.3, z1: 4.5, t, d: .9, fin: t + 1.15 }; await dorm(.55); medallon(true); pose(null); await dorm(.6); S.bur = null;
    },
    async espalda(m) { calma(m); vista('N'); medallon(true); espalda(0, true); S.llamaB = 0; await dorm(.5); programa(now() + .45, () => { espalda(1); S.llamaB = 1; S.fl = now() + .5; }); await dice(m.voz, 1.1); },
    async pies(m) { calma(m); banquito(false); espalda(1, true); S.llamaB = 1; vista('N'); medallon(true); S.pieT = 1; await dorm(1.1); banquito(true); await dorm(.45); programa(now() + .5, () => { S.pieT = 0; S.fl = now() + .3; }); await dice(m.voz, 1.1); },
    async mano(m) { calma(m); banquito(true); espalda(1, true); S.pieT = 0; S.llamaB = 1; medallon(true); vista('M'); await dorm(.5); const [x, y] = mano(); programa(now() + 1.7, () => { const n = now(); S.bur = { x, y, x1: x, y1: y, z: .15, z1: 1, t: n, n, d: .8 }; }); await dice(m.voz, .9); },
    async listos(m) {
      calma(m); banquito(true); espalda(1, true); S.pieT = 0; S.llamaB = 1; medallon(true); const [x, y] = mano(), n = now(); S.bur = { x, y, x1: 722, y1: 120, z: 1, z1: 1.5, t: n, n: 0, d: 2.2, sube: 1 };
      await dorm(.35); vista('N'); await dorm(1.85); S.bur = null; estalla(722, 120, 50); S.calmaB = 0; await dorm(.35); await dice(m.voz, .5); medallon(false); plano(m.plano_despues, 2.4); tecl(true); padSale(2.5); await dorm(2.2);
    },
  };

  /* ---------- correr y recoger ---------- */
  try {
    await cargar();
    S.pose = 'espalda'; poner('espalda'); { const p = PL[dat.momentos[0].plano_inicio]; if (p) S.cam = S.ca = S.cb = { x: p[0], y: p[1], z: p[2] }; S.cam = { ...S.cam }; }
    cuadro(); root.classList.add('eb-ver');
    for (const m of dat.momentos) {
      if (!MOM[m.id]) throw new Error('escena bienvenida: momento desconocido ' + m.id);
      lg('escena', { momento: m.id }); await MOM[m.id](m);
    }
    k.conoce.cuaderno = true; G.guardar(); // ya conoció a Bach: las clases que aún usan mBienvenida no le repiten el comienzo del cuaderno
    root.classList.remove('eb-ver'); await dorm(.6);
  } finally {
    // salida (terminó, «saltar momento», reiniciar o terminar la clase): ni temporizadores, ni sonido, ni DOM
    activa.vivo = false; cancelAnimationFrame(raf); removeEventListener('resize', medir); corta(); oye = null; Esc.libre = null; EscenaBienvenida.suelta = null; Quieto.parar(); Voz.actual = null; C.arr.esperando = []; C.arr.modo = null;
    abajo.forEach(n => Entrada._nota(n, 0, false, performance.now(), 'pantalla')); abajo.clear();
    for (const s of fuentes) { try { s.stop(); } catch (e) { } } fuentes.clear(); pad = amb = null; if (fin) { try { fin.disconnect(); } catch (e) { } }
    root.remove();
  }
}

const EscenaBienvenida = { suelta: null };
Entrada.on(ev => { if (!ev.on && EscenaBienvenida.suelta) EscenaBienvenida.suelta(ev.nota); });
ESCENAS.bienvenida = escenaBienvenida;
