'use strict';
// =====================================================================
//  ESCENA JUGABLE «EL CIERRE» (1.1.10): a la luz de una vela Bach repasa el cuaderno del niño, le pone su sello, el último DO cierra el
//  cuaderno, Bach se despide, Tic se duerme y la vela se apaga con un soplo. Es la escena aprobada (charlas/escena-1-1-10/index.html)
//  dentro del motor: momento de clase de tipo «escena» con ref «cierre». Lo editable (momentos, voces, tiempos, planos y textos de las
//  páginas) viene en los datos de la clase.
//  Hace lo que hacía el cierre anterior para el motor: apaga la vela (registro «vela-apagada» y C.clase.velaApagada), anota el último
//  DO con cierraEj y, al volver, el motor da la clase por hecha y guarda progreso e historial (flujo.js). No espera ninguna tecla.
//  Del motor usa: el reloj virtual T (pausa, velocidad de pruebas), M (cancelar), las notas por Entrada → Esc.libre (el sonido de la
//  tecla del niño lo pone el motor), Quieto y C.arr (niño simulado). Se monta bajo #ci (lienzo de 1600×900) y al salir no deja nada.
//  Imágenes y sonidos: web/clase/escenas/cierre/ (los copia build-clase.js).
// =====================================================================
const EK_DIR = 'escenas/cierre/';
const EK_SONIDOS = ['p60', 'pad', 'bostezo']; // propios de la escena (clase/escenas/cierre/)
const EK_SFX = ['pagina']; // efectos que ya están en clase/sfx/

async function escenaCierre(dat) {
  const L = dat.lineas, PL = dat.planos, VOL = dat.volumen || {}, TM = dat.tiempos, PG = dat.paginas;
  const activa = { vivo: true };
  /* ---------- montaje ---------- */
  ES({ fondo: 'sala-velas', tira: 7, kb: false, bach: null }); V.vela(false);
  const root = el('div', '', V.E); root.id = 'ci';
  const IM = (n, c) => '<img' + (c ? ' class="' + c + '"' : '') + ' src="' + EK_DIR + n + '.webp" alt="">';
  root.innerHTML = '<div id="ci-esc">' +
    '<div class="ci-capa" id="ci-cF"><div id="ci-fondo"></div></div>' +
    '<div class="ci-capa" id="ci-cP"><div class="ci-som" style="left:740px;top:774px;width:330px;height:50px"></div><div class="ci-pj" id="ci-bach" style="left:532px;top:104px;width:746px;height:717px"></div></div>' +
    '<div id="ci-calor"></div><div id="ci-tic"></div><canvas id="ci-motas" width="800" height="450" style="width:1600px;height:900px"></canvas>' +
    '<div id="ci-oscuro"></div><div id="ci-noche"></div>' +
    '<svg id="ci-vela" viewBox="0 0 200 480"><defs><radialGradient id="ci-hl"><stop offset="0" stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient><linearGradient id="ci-ce" x1="0" x2="1"><stop offset="0" stop-color="#d9b98a"/><stop offset=".45" stop-color="#fff3d6"/><stop offset="1" stop-color="#c39a62"/></linearGradient><linearGradient id="ci-or" x1="0" x2="1"><stop offset="0" stop-color="#8a5a12"/><stop offset=".45" stop-color="#f2c964"/><stop offset="1" stop-color="#8a5a12"/></linearGradient></defs><g id="ci-fuego"><circle cx="100" cy="84" r="98" fill="url(#ci-hl)"/><g id="ci-llama"><path d="M100 28C122 64 126 84 122 98C117 120 83 120 78 98C74 84 82 62 100 28Z" fill="#ffb02e"/><path d="M100 62C112 84 113 94 109 103C105 113 95 113 91 103C87 94 90 82 100 62Z" fill="#fff4c4"/></g></g><path id="ci-humo" d="M100 112C84 84 118 62 100 34C86 10 114 -12 100 -44" fill="none" stroke="#cfd0e4" stroke-width="7" stroke-linecap="round" opacity="0"/><path d="M100 106V128" stroke="#3b2412" stroke-width="4" stroke-linecap="round"/><path d="M76 128Q100 118 124 128V360H76Z" fill="url(#ci-ce)" stroke="#6b4a22" stroke-width="3"/><path d="M118 130c10 4 8 26 4 44c-3 8-9 4-8-4z" fill="#fff3d6"/><path d="M60 358H140L130 384H70ZM88 384H112L108 430H92ZM40 430H160L172 452H28Z" fill="url(#ci-or)" stroke="#5a3a0c" stroke-width="3" stroke-linejoin="round"/></svg>' +
    '<div id="ci-libro"><div id="ci-cam">' + IM('mesa', 'ci-t') + '<div id="ci-abre">' + IM('abierto', 'ci-t') + '<svg id="ci-pS" viewBox="800 0 592 900" style="left:800px;top:0;width:592px;height:900px"></svg></div>' +
    '<div class="ci-leaf" id="ci-h2"><div class="ci-fr">' + IM('libro') + '<svg id="ci-p3" viewBox="800 0 592 900"></svg></div><div class="ci-rv">' + IM('libro') + '<svg id="ci-p4" viewBox="208 0 592 900"></svg></div></div>' +
    '<div class="ci-leaf" id="ci-h1"><div class="ci-fr">' + IM('libro') + '<svg id="ci-p1" viewBox="800 0 592 900"></svg></div><div class="ci-rv">' + IM('libro') + '<svg id="ci-p2" viewBox="208 0 592 900"></svg></div></div>' +
    '<div id="ci-gira"><div class="ci-fr">' + IM('abierto') + '<svg id="ci-p5" viewBox="163 0 637 900"></svg></div><div class="ci-rv">' + IM('cerrado') + '</div></div>' +
    '<div id="ci-cer">' + IM('cerrado', 'ci-t') + '</div></div><div id="ci-penumbra"></div><div id="ci-brillo"></div></div>' +
    '<div id="ci-cart"><i></i><span></span></div><div id="ci-teclado"><div id="ci-kb"></div></div></div>';
  const $e = q => root.querySelector(q);
  function medir() { const z = Math.min(1280 / 1600, V.H / 900); $e('#ci-esc').style.transform = 'scale(' + z + ') translate(-50%,-50%)'; }
  medir(); addEventListener('resize', medir);

  /* ---------- audio: el mismo contexto de la app (así la pausa lo congela) y todo el tiempo sale del reloj virtual ---------- */
  A.iniciar();
  const ac = A.listo ? KitSonido.contexto() : null, bus = {}, buf = {}, niv = {}, fuentes = new Set(); let fin = null;
  if (ac) { fin = ac.createDynamicsCompressor(); fin.connect(ac.destination); for (const [n, g] of [['voz', 1], ['piano', .85], ['fx', .45]]) { bus[n] = ac.createGain(); bus[n].gain.value = g; bus[n].connect(fin); } }
  const now = () => T.vt;
  const aud = vt => A.deVirtual(vt || T.vt); // instante virtual → reloj de audio
  const dur = id => buf[id] ? buf[id].duration : (Voz.dur[id] || 3);
  async function cargar() {
    const claves = [...new Set([...EK_SONIDOS, ...EK_SFX, ...Object.keys(L)])];
    const sonidos = !ac ? [] : claves.map(async c => {
      try { const r = await fetch(EK_DIR + c + '.mp3'); if (!r.ok) return; const b = await r.arrayBuffer(); buf[c] = await new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }); } catch (e) { console.warn('escena: sonido ' + c, e); }
    });
    const fotos = [...root.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(() => { }) : Promise.resolve());
    await M.espera(listo => { Promise.all(sonidos.concat(fotos)).then(() => listo()); });
    for (const c of Object.keys(L)) { if (!buf[c]) continue; const d = buf[c].getChannelData(0), p = Math.floor(buf[c].sampleRate * .05), a = []; let mx = 0; for (let i = 0; i < d.length; i += p) { let s = 0; for (let j = i; j < Math.min(d.length, i + p); j++) s += d[j] * d[j]; const r = Math.sqrt(s / p); a.push(r); mx = Math.max(mx, r); } niv[c] = a.map(x => x / (mx || 1)); }
  }
  function son(c, b, at, vol = 1, rate = 1) { if (!ac || !buf[c]) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[c]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(bus[b]); s.start(aud(at)); fuentes.add(s); s.onended = () => fuentes.delete(s); s.g = g; return s; }
  /* el golpe suave del sello y de la tapa, y el soplo que apaga la vela (hechos al vuelo, como en la escena aprobada) */
  function golpe(at, f, f2, d, v) { if (!ac) return; const t = aud(at), o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(bus.fx); o.start(t); o.stop(t + d + .02); fuentes.add(o); o.onended = () => fuentes.delete(o); }
  let ruido = null;
  function soplo(at, d, v, f0, f1) { if (!ac) return; if (!ruido) { ruido = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const x = ruido.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const t = aud(at), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .3); g.gain.linearRampToValueAtTime(0, t + d); s.connect(f); f.connect(g); g.connect(bus.fx); s.start(t); s.stop(t + d + .02); fuentes.add(s); s.onended = () => fuentes.delete(s); }
  /* el pad de noche (charlas/pads, «vela»), muy suave */
  let pad = null;
  function padEntra(v = .045) { if (pad || !ac || !buf.pad) return; const t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter(), s = ac.createBufferSource(); s.buffer = buf.pad; s.loop = true; s.loopStart = .2; s.loopEnd = 21.2; f.type = 'lowpass'; f.frequency.value = 2400; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 3.5); s.connect(f); f.connect(g); g.connect(bus.voz); s.start(t, .3); fuentes.add(s); s.onended = () => fuentes.delete(s); pad = { g, s }; }
  function padSale(d = 2) { if (!pad) return; const p = pad, t = ac.currentTime; pad = null; const v = p.g.gain.value; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(v, t); p.g.gain.setTargetAtTime(0, t, d / 4); p.s.stop(t + d + .1); }

  /* ---------- esperas cancelables (M.cancelar las corta) ---------- */
  const dorm = s => dormir(s);
  const cuando = async (f, tope = 1e9) => { const tf = T.vt + tope; while (!f() && T.vt < tf) await dormir(.05); };
  let prog = [];
  const programa = (at, f) => prog.push(T.en(Math.max(0, at - T.vt), f));
  const corta = () => { prog.forEach(T.cancelar); prog = []; };
  // animaciones del navegador: siguen la velocidad del reloj y se detienen con la pausa
  const anim = (q, kf, d, op) => { const a = $e(q).animate(kf, Object.assign({ fill: 'forwards', easing: 'ease-in-out', duration: d * 1000 }, op)); a.playbackRate = T.vel; if (C.pausa) a.pause(); return a; };
  const pon = (q, k, v) => anim(q, [{ [k]: v }, { [k]: v }], .01);
  const fija = (q, p) => Object.assign($e(q).style, p);

  /* ---------- Bach y Tic ---------- */
  const caras = ['cerrada', 'media', 'abierta'].flatMap(b => [b, b + '-ojos-cerrados']);
  const poneImgs = (q, pre) => { const o = {}; caras.forEach(n => { const i = new Image(); i.src = EK_DIR + pre + '-' + n + '.webp'; i.alt = ''; $e(q).appendChild(i); o[n] = i; }); return o; };
  const imB = poneImgs('#ci-bach', 'b'), imT = poneImgs('#ci-tic', 't');
  // Tic: vuela, se mece y al final se duerme
  const K = { x: 1330, y: 360, z: .8, de: null, a: null, t: 0, d: 1, fija: null, duerme: false, oj: [2, 2.12], m: null };
  const volar = (x, y, z, d) => { if (d) { K.de = { x: K.x, y: K.y, z: K.z }; K.a = { x, y, z }; K.t = T.vt; K.d = d; } else Object.assign(K, { x, y, z, de: null }); };
  const S = { habla: null, n: null, oj: [4.2, 4.34], libro: false };

  /* ---------- cámara ---------- */
  let CAM = null, viaje = null;
  const cam = (n, d = 0) => { const p = PL[n], a = { x: p[0], y: p[1], z: p[2] }; if (!d || !CAM) { CAM = a; viaje = null; } else viaje = { de: { ...CAM }, a, t: T.vt, d }; };
  const suave = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (u * 6 - 15) + 10);

  /* ---------- dibujo ---------- */
  const cx = $e('#ci-motas').getContext('2d'), motas = [...Array(46)].map(() => ({ x: Math.random() * 800, y: Math.random() * 450, r: .6 + Math.random() * 1.7, v: 3 + Math.random() * 7, f: Math.random() * 6 }));
  function capa(q, d) { const c = CAM, z = 1 + (c.z - 1) * d, x = 800 + (c.x - 800) * d, y = 450 + (c.y - 450) * d; let tx = 800 - x * z, ty = 450 - y * z; tx = Math.min(0, Math.max(1600 - 1600 * z, tx)); ty = Math.min(0, Math.max(900 - 900 * z, ty)); $e(q).style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')'; }
  let raf = 0, vtUlt = T.vt, pUlt = performance.now(), detenidas = [];
  function cuadro() {
    if (!activa.vivo) return; raf = requestAnimationFrame(cuadro);
    root.classList.toggle('ci-quieto', !!C.pausa); // la pausa de la app congela también la llama, las teclas y las páginas
    if (C.pausa && !detenidas.length) detenidas = root.getAnimations({ subtree: true }).filter(a => a.playState === 'running').map(a => { a.pause(); return a; });
    else if (!C.pausa && detenidas.length) { detenidas.forEach(a => { try { a.play(); } catch (e) { } }); detenidas = []; }
    if (C.pausa || T.congelado) return;
    const p = performance.now(); if (T.vt !== vtUlt) { vtUlt = T.vt; pUlt = p; }
    const t = T.vt + Math.min(.016, (p - pUlt) / 1000) * T.vel, rt = t;
    if (viaje) { const u = suave((t - viaje.t) / viaje.d); for (const k of ['x', 'y', 'z']) CAM[k] = viaje.de[k] + (viaje.a[k] - viaje.de[k]) * u; if (u >= 1) viaje = null; }
    capa('#ci-cF', .86); capa('#ci-cP', 1);
    if (S.habla && t >= S.habla.t0 + dur(S.habla.k)) S.habla = null;
    if (rt > S.oj[1]) { const z = rt + 2.4 + Math.random() * 3; S.oj = [z, z + .14]; }
    let n = 'cerrada'; if (S.habla) { const a = (niv[S.habla.k] || [])[Math.max(0, Math.floor((t - S.habla.t0) / .05))] || 0; n = a > .5 ? 'abierta' : a > .16 ? 'media' : 'cerrada'; }
    if (rt > S.oj[0]) n += '-ojos-cerrados'; if (n !== S.n) { S.n = n; for (const k in imB) imB[k].classList.toggle('on', k === n); $e('#ci-cart i').style.backgroundImage = 'url(' + EK_DIR + 'b-' + n + '.webp)'; }
    for (const k in imB) imB[k].style.transform = 'scale(1,' + (1 + Math.sin(rt * 1.7 + 1) * .004) + ')';
    if (K.de) { const u = suave((t - K.t) / K.d), A0 = K.de, Z = K.a; K.x = A0.x + (Z.x - A0.x) * u; K.y = A0.y + (Z.y - A0.y) * u - Math.sin(u * Math.PI) * 60; K.z = A0.z + (Z.z - A0.z) * u; if (u >= 1) { K.x = Z.x; K.y = Z.y; K.de = null; } }
    if (rt > K.oj[1]) { const z = rt + 1.8 + Math.random() * 3; K.oj = [z, z + .12]; }
    let m = K.fija || 'cerrada'; if (!K.fija && rt > K.oj[0]) m += '-ojos-cerrados';
    if (m !== K.m) { K.m = m; for (const k in imT) imT[k].classList.toggle('on', k === m); }
    const pen = K.duerme ? 14 + Math.sin(rt * .9) * 1.5 : Math.sin(rt * 1.3) * 2.5;
    $e('#ci-tic').style.transform = 'translate(' + (K.x - 146) + 'px,' + (K.y - 140 + Math.sin(rt * 2.1) * 6) + 'px) scale(' + K.z + ') rotate(' + pen + 'deg)';
    cx.clearRect(0, 0, 800, 450); for (const o of motas) { o.y -= o.v / 60; o.x += Math.sin(rt * .5 + o.f) * .12; if (o.y < -5) { o.y = 455; o.x = Math.random() * 800; } cx.globalAlpha = .22 + .3 * (.5 + .5 * Math.sin(rt + o.f)); cx.fillStyle = '#fff0c0'; cx.beginPath(); cx.arc(o.x, o.y, o.r, 0, 7); cx.fill(); }
  }

  /* ---------- teclado de la escena (DO4–DO5): sus toques entran por el motor, igual que el piano MIDI y el del computador ---------- */
  const kb = $e('#ci-kb'), tec = {};
  { const bl = []; for (let n = 60; n <= 72; n++) if (!esNegra(n)) bl.push(n); const w = 100 / bl.length; bl.forEach((n, i) => { const e = el('div', 'ci-bl', kb); e.style.left = i * w + '%'; e.style.width = w + '%'; tec[n] = e; if ([0, 2, 5, 7, 9].includes(n % 12) && n < 72) { const g = el('div', 'ci-ng', kb); g.style.left = (i + 1) * w - w * .3 + '%'; g.style.width = w * .6 + '%'; tec[n + 1] = g; } }); }
  const abajo = new Set();
  for (const n in tec) {
    const e = tec[n];
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) { } abajo.add(+n); Entrada._nota(+n, 90, true, performance.now(), 'pantalla'); });
    for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(x, () => { if (abajo.delete(+n)) Entrada._nota(+n, 0, false, performance.now(), 'pantalla'); });
  }
  let oye = null; const viv = new Set(); // teclas que el niño tiene oprimidas
  Esc.libre = e => { viv.add(e.n); if (tec[e.n]) tec[e.n].classList.add('abajo'); if (oye) oye(e.n, e); };
  EscenaCierre.suelta = n => { if (!viv.delete(n)) return; if (tec[n]) tec[n].classList.remove('abajo'); };
  const brilla = n => { for (const k in tec) { tec[k].classList.toggle('pide', +k === n); tec[k].classList.remove('fuerte'); } };
  const nada = () => { C.arr.esperando = []; C.arr.modo = null; };

  /* ---------- piezas de pantalla ---------- */
  const tecl = v => { $e('#ci-teclado').classList.toggle('on', v); $e('#ci-cart').classList.toggle('bajo', !v); };
  const turno = q => $e('#ci-teclado').classList.toggle('tuyo', q === 'nino');
  async function dice(id, extra = .25) {
    S.habla = { k: id, t0: now() + .05 }; const s = son(id, 'voz', S.habla.t0, VOL[id] || 1);
    $e('#ci-cart span').textContent = L[id]; $e('#ci-cart').classList.add('on'); lg('frase', { id, quien: 'bach' }); (C.frases = C.frases || []).push(id);
    let mia = null;
    await M.espera(listo => { const x = T.en(.05 + dur(id) + extra, listo); Voz.actual = mia = { a: null, id, salta: () => { T.cancelar(x); try { s && s.stop(); } catch (e) { } S.habla = null; listo(); } }; }); // «Saltar frase» del modo padres
    if (Voz.actual === mia) Voz.actual = null; $e('#ci-cart').classList.remove('on');
  }
  const gira = (q, d) => { son('pagina', 'fx', 0, 1.2); anim(q, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }], d); programa(now() + d / 2, () => { $e(q).style.zIndex = ++zi; }); };
  let zi = 5;

  /* ---------- las páginas de hoy ---------- */
  const F = 'font-family="Andika,\'Trebuchet MS\',sans-serif" font-weight="700" text-anchor="middle"',G='font-family="Georgia,\'Times New Roman\',serif" font-style="italic" font-weight="700" text-anchor="middle"',IZ=532,DE=1077;
  const ORLA=(x,y)=>`<g transform="translate(${x} ${y})" fill="none" stroke="#c9971a" stroke-width="3" stroke-linecap="round"><path d="M-120 0C-80 -14 -50 14 -16 0M120 0C80 -14 50 14 16 0"/><path d="M0 -9L9 0L0 9L-9 0Z" fill="#a3283c" stroke="none"/></g>`;
  const estrella=(x,y,R)=>{let p='';for(let i=0;i<10;i++){const g=-Math.PI/2+i*Math.PI/5,q=i%2?R*.45:R;p+=`${(x+Math.cos(g)*q).toFixed(1)},${(y+Math.sin(g)*q).toFixed(1)} `}return `<polygon points="${p}" fill="#ffcf45" stroke="#a86f08" stroke-width="${R/17+2}" stroke-linejoin="round"/>`};
  function paginas(){
    $e('#ci-p1').innerHTML=`<text x="${DE}" y="272" ${G} font-size="34" fill="#1d3a8a">${PG.de}</text>${ORLA(DE,306)}<text x="${DE}" y="418" ${G} font-size="104" fill="#2c1a0c">${NOMBRES[S_()]}</text>${ORLA(DE,480)}`;
    $e('#ci-p2').innerHTML=`<ellipse cx="${IZ-14}" cy="372" rx="58" ry="41" transform="rotate(-20 ${IZ-14} 372)" fill="#1b1626"/><line x1="${IZ+39}" x2="${IZ+39}" y1="356" y2="184" stroke="#1b1626" stroke-width="12" stroke-linecap="round"/><text x="${IZ}" y="492" ${F} font-size="56" fill="#3b2412">${PG.figura}</text>${ORLA(IZ,540)}`;
    let h='';const L=[966,1077,1188];L.forEach(x=>h+=`<rect x="${x-55}" y="190" width="110" height="270" rx="10" fill="#fffdf3" stroke="#3b2412" stroke-width="5"/>`);for(const x of [1021.5,1132.5])h+=`<rect x="${x-33}" y="188" width="66" height="158" rx="7" fill="#1b1626"/>`;
    L.forEach((x,i)=>h+=`<circle cx="${x}" cy="404" r="43" fill="${['#ff5a5a','#ff9a3c','#ffd046'][i]}" stroke="#3b2412" stroke-width="4"/><text x="${x}" y="418" ${F} font-size="38" fill="#1b1626">${PG.notas[i]}</text>`);$e('#ci-p3').innerHTML=h+ORLA(DE,540);
    $e('#ci-p4').innerHTML=$e('#ci-p5').innerHTML=estrella(IZ,318,112)+estrella(IZ-138,226,26)+estrella(IZ+142,236,32)+estrella(IZ+128,420,20)+`<text x="${IZ}" y="512" ${G} font-size="60" fill="#2c1a0c">${PG.cancion}</text>${ORLA(IZ,556)}`;
    /* el lacre con las iniciales de Bach */
    let b='';for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,R=118+7*Math.sin(a*5+.6)+5*Math.sin(a*3+2);b+=`${i?'L':'M'}${(Math.cos(a)*R).toFixed(1)} ${(Math.sin(a)*R).toFixed(1)}`}
    $e('#ci-pS').innerHTML=`<defs><radialGradient id="ci-la" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#c9475a"/><stop offset=".5" stop-color="#8e2230"/><stop offset="1" stop-color="#5e121e"/></radialGradient></defs>${ORLA(DE,206)}${ORLA(DE,590)}<g transform="translate(${DE} 398)"><g id="ci-sello" opacity="0"><path d="${b}Z" transform="translate(-5 9)" fill="#4a1a10" opacity=".35"/><path d="${b}Z" fill="url(#ci-la)" stroke="#4a0e18" stroke-width="4" stroke-linejoin="round"/><circle r="84" fill="#7c1c2a" stroke="#5a101c" stroke-width="5"/><circle r="84" fill="none" stroke="#d8687a" stroke-width="2" opacity=".6" transform="translate(1.5 2.5)"/><g font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="66" text-anchor="middle" letter-spacing="-3"><text x="-1" y="25" fill="#4a0e18">${PG.sello}</text><text x="-3" y="22" fill="#e08a96">${PG.sello}</text></g><path d="M-86 -52C-66 -84 -34 -100 0 -102" fill="none" stroke="#ffd9de" stroke-width="9" stroke-linecap="round" opacity=".5"/></g></g>`}
  function abreEn(n) { // páginas ya pasadas
    for (const [q, k] of [['#ci-h1', 1], ['#ci-h2', 2]]) { pon(q, 'transform', n >= k ? 'rotateY(-180deg)' : 'rotateY(0deg)'); $e(q).style.zIndex = n >= k ? 2 + k : 5 - k; } zi = 5;
  }

  /* ---------- la escena, momento por momento ---------- */
  const LUGAR = 'translate(236px,388px) scale(.7)', CENTRO = 'translate(700px,330px) scale(1)';
  const MOM = {
    async vela(m) {
      pon('#ci-noche', 'opacity', 1); pon('#ci-vela', 'transform', CENTRO); padEntra(); await dorm(.9);
      anim('#ci-noche', [{ opacity: 1 }, { opacity: 0 }], 3); anim('#ci-vela', [{ transform: CENTRO }, { transform: LUGAR }], 3); cam(m.plano, m.camara_seg); await dorm(3.3); await dice(m.voz, .35);
    },
    async paginas(m) {
      padEntra(); abreEn(0); anim('#ci-cam', [{ transform: 'scale(1.1)' }, { transform: 'scale(1)' }], 12, { easing: 'ease-out' }); anim('#ci-libro', [{ opacity: 0 }, { opacity: 1 }], 1.2); pon('#ci-brillo', 'opacity', .42); S.libro = true; await dorm(2.7);
      gira('#ci-h1', 1.4); await dorm(3.6); gira('#ci-h2', 1.4); await dorm(3);
      anim('#ci-sello', [{ opacity: 0, transform: 'translateY(-60px) scale(1.7)' }, { opacity: 1, transform: 'none' }], .5, { easing: 'cubic-bezier(.5,0,.9,.5)' }); const g = now() + .48; golpe(g, 150, 62, .22, .7); soplo(g, .12, .3, 500, 240); await dorm(1); await dice(m.voz, .4);
    },
    // el último DO cierra el cuaderno; si no lo toca, se cierra igual (sin sonido de premio)
    async ultimo_do(m) {
      padEntra(); if (!S.libro) { abreEn(2); pon('#ci-libro', 'opacity', 1); pon('#ci-sello', 'opacity', 1); pon('#ci-brillo', 'opacity', .42); S.libro = true; await dorm(.5); }
      let ok = false, fallos = 0, v; const reg_ = Registro.abrir({ ej: dat.ref + '-' + m.id, tipo: 'melodia', hab: 'nota-do', guia: 'tecla' });
      try {
      oye = (n, e) => { reg_.nota('cualquier:DO', n, { luz: !!tec[n] && tec[n].classList.contains('pide'), fuerza: e.fuente === 'midi' || e.fuente === 'simulado' ? e.fuerza : null }); if (n % 12 === 0) { ok = true; oye = null; nada(); } else fallos++; };
      tecl(true); await dorm(.5); turno('nino'); brilla(60);
      Object.assign(C.arr, { paso: 'escena ultimo_do', serial: (C.arr.serial || 0) + 1, modo: 'espera', esperando: [60], pulsos: null, idx: 0, diag: false, fuerza: null, control: null, sostSeg: 0 });
      const t0 = now() + dur(m.voz) + .3; v = dice(m.voz, .1).catch(e => { if (e !== CANCELA) console.error(e); });
      await cuando(() => ok, t0 + TM.ayuda_seg - now()); if (!ok) { tec[60].classList.add('fuerte'); await cuando(() => ok, TM.cierra_solo_seg); }
      if (!ok) reg_.omitida('cualquier:DO');
      reg_.cerrar('completo');
      } finally { reg_.cerrar('cortado'); }
      oye = null; nada(); brilla(-1); turno(null);
      cierraEj({ tag: dat.titulo + ' · ' + m.nombre, modo: 'espera', total: 1, aciertos: ok ? 1 : 0, fallos, ok, intentos: 1, demos: 0 });
      /* el DO se queda sonando, se lleva el brillo y cierra el cuaderno */
      if (ok) { if (Mus.aMidi()) Salida.nota(60, 50, aud(now()), 3); else { const s = son('p60', 'piano', now(), .5); if (s) { s.g.gain.setTargetAtTime(0, aud(now() + 3), .6); s.stop(aud(now() + 3) + 3); } } }
      anim('#ci-brillo', [{ opacity: .42, transform: 'scale(1)' }, { opacity: ok ? 1 : .42, transform: 'scale(.92)', offset: .14 }, { opacity: 0, transform: 'scale(.12)' }], 3.4, { easing: 'ease-out' });
      await dorm(.7); tecl(false); await dorm(.35);
      fija('#ci-h1', { visibility: 'hidden' }); fija('#ci-h2', { visibility: 'hidden' }); fija('#ci-abre', { clipPath: 'inset(0 0 0 50%)' }); fija('#ci-gira', { visibility: 'visible' });
      anim('#ci-gira', [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(180deg)' }], 1.7, { easing: 'cubic-bezier(.45,0,.4,1)' }); son('pagina', 'fx', now() + .1, .8, .8); golpe(now() + 1.62, 120, 55, .2, .45); soplo(now() + 1.6, .14, .2, 380, 200); await dorm(1.72);
      fija('#ci-gira', { visibility: 'hidden' }); fija('#ci-abre', { visibility: 'hidden' }); fija('#ci-cer', { visibility: 'visible' });
      anim('#ci-cer', [{ transform: 'translate(192.9px,2.7px) scale(1.1519,1.0188)' }, { transform: 'translate(0px,0px) scale(1,1)' }], 1.1); anim('#ci-penumbra', [{ filter: 'brightness(1)' }, { filter: 'brightness(.62)' }], 1.6); await dorm(1.7); await v;
    },
    // despedida, Tic bosteza y se duerme, y un soplo apaga la vela (sin esperar ninguna tecla)
    async hasta_pronto(m) {
      padEntra(); volar(1330, 360, .8); cam(m.plano); if (S.libro) { anim('#ci-libro', [{ opacity: 1 }, { opacity: 0 }], 1.3); S.libro = false; await dorm(1.5); } else await dorm(.6); cam(m.plano_despues, m.camara_seg);
      await dice(m.voz_hola[S_()], .25); await dice(m.voz, .4);
      son('bostezo', 'voz', 0, 1); K.fija = 'media-ojos-cerrados'; await dorm(.45); K.fija = 'abierta-ojos-cerrados'; await dorm(1.7); K.fija = 'media-ojos-cerrados'; await dorm(.5); K.fija = 'cerrada-ojos-cerrados'; K.duerme = true; volar(1330, 420, .8, 1.8); await dorm(1.7);
      soplo(now(), .75, .55, 900, 420); await dorm(.42); $e('#ci-llama').style.animation = 'none'; anim('#ci-llama', [{ transform: 'none' }, { transform: 'skewX(-28deg) scale(.7,.5)' }], .22); anim('#ci-fuego', [{ opacity: 1 }, { opacity: 0 }], .26); anim('#ci-calor', [{ opacity: 1 }, { opacity: 0 }], .4); anim('#ci-oscuro', [{ opacity: 0 }, { opacity: .62 }], .5);
      anim('#ci-humo', [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: .6, offset: .25 }, { opacity: 0, transform: 'translateY(-46px)' }], 3); await dorm(1.7); anim('#ci-oscuro', [{ opacity: .62 }, { opacity: 1 }], 2); anim('#ci-vela', [{ opacity: 1 }, { opacity: 0 }], 2); padSale(3); await dorm(2.8);
      /* lo que el motor esperaba del cierre: la vela apagada */
      lg('vela-apagada', {});
      if (C.clase.idx >= LECCIONES[C.clase.tipo].momentos.length - 1) { C.clase.velaApagada = true; V.oscuro(true); } // si es el último momento, la clase termina a oscuras
    },
  };

  /* ---------- correr y recoger ---------- */
  try {
    await cargar();
    paginas(); tecl(false);
    const m0 = dat.momentos[0]; cam(m0.plano_antes || m0.plano || 'dos'); if (m0.id === 'vela') { fija('#ci-noche', { opacity: 1 }); fija('#ci-vela', { transform: CENTRO }); } cuadro(); root.classList.add('ci-ver');
    for (const m of dat.momentos) {
      if (!MOM[m.id]) throw new Error('escena cierre: momento desconocido ' + m.id);
      lg('escena', { momento: m.id }); $e('#ci-cart').classList.remove('on'); $e('#ci-cart').classList.toggle('lib', m.id === 'paginas' || m.id === 'ultimo_do'); brilla(-1); turno(null); if (m.plano_antes) cam(m.plano_antes); await MOM[m.id](m);
    }
  } finally {
    // salida (terminó, «saltar momento», reiniciar o terminar la clase): ni temporizadores, ni sonido, ni DOM
    activa.vivo = false; cancelAnimationFrame(raf); removeEventListener('resize', medir); corta(); oye = null; Esc.libre = null; EscenaCierre.suelta = null; Quieto.parar(); Voz.actual = null; nada();
    abajo.forEach(n => Entrada._nota(n, 0, false, performance.now(), 'pantalla')); abajo.clear(); viv.clear(); pad = null;
    for (const s of fuentes) { try { s.stop(); } catch (e) { } } fuentes.clear(); if (fin) { try { fin.disconnect(); } catch (e) { } }
    root.getAnimations({ subtree: true }).forEach(a => a.cancel()); root.remove();
  }
}

const EscenaCierre = { suelta: null };
Entrada.on(ev => { if (!ev.on && EscenaCierre.suelta) EscenaCierre.suelta(ev.nota); });
ESCENAS.cierre = escenaCierre;
