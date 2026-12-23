'use strict';
// =====================================================================
//  ESCENA JUGABLE «EL LIBRO DE FRIEDEMANN» (1.1.3): Bach recuerda el cuaderno de su hijo; cada tecla del niño escribe una letra de su
//  nombre en un cuaderno nuevo; al final la pluma dibuja una estrella cuya luz abre Estrellita. Es la escena aprobada
//  (charlas/escena-1-1-3/index.html) dentro del motor: momento de clase de tipo «escena» con ref «libro». Lo editable (orden de los
//  momentos, frases y su volumen, cuánto espera la pluma antes de escribir sola) viene en los datos de la clase.
//  Del motor usa: el reloj virtual T (pausa, velocidad de pruebas; las animaciones van atadas a él), M (cancelar), las notas por
//  Entrada → Esc.libre (el sonido de la tecla del niño lo pone el motor), cierraEj y C.arr (niño simulado). Se monta bajo #el
//  (lienzo de 1600×900) y al salir no deja nada. Imágenes y sonidos: web/clase/escenas/libro/ (los copia build-clase.js).
// =====================================================================
const EL_DIR = 'escenas/libro/';
const EL_SONIDOS = ['p54', 'p57', 'p60', 'p63', 'p66', 'p69', 'p72', 'p75', 'pad']; // propios de la escena (clase/escenas/libro/)
const EL_SFX = ['pluma', 'pagina']; // efectos que ya están en clase/sfx/ (build-clase.js los reúne en la carpeta de la escena)

async function escenaLibro(dat) {
  const L = dat.lineas, VOL = dat.volumen || {}, quien = S_(), N = NOMBRES[quien];
  const activa = { vivo: true };
  /* ---------- montaje ---------- */
  ES({ fondo: 'estudio-dia', tira: 1, kb: false, bach: null });
  const root = el('div', '', V.E); root.id = 'el';
  const foto = (n, c = '') => '<img src="' + EL_DIR + n + '.webp" alt=""' + (c ? ' class="' + c + '"' : '') + '>';
  root.innerHTML = '<div id="el-esc">' +
    ['2-primer-plano', '3-friedemann', '4-pluma', '5-cuaderno-nuevo'].map((f, i) => '<div class="el-pl" id="el-p' + (i + 2) + '">' + foto(f) + '</div>').join('') +
    '<div id="el-libro"><div id="el-cam">' + foto('libro', 'el-bk') + '<svg id="el-sE" width="1600" height="900"></svg><div id="el-leaf"><div class="el-fr">' + foto('libro') + '<svg id="el-sN" width="592" height="900"></svg></div><div class="el-rv">' + foto('libro') + '</div></div><img id="el-pluma" src="' + EL_DIR + 'pluma.webp" alt=""></div></div>' +
    '<div id="el-luz"></div><canvas id="el-motas" width="800" height="450" style="width:1600px;height:900px"></canvas><div id="el-negro"></div>' +
    '<div id="el-cart"><span></span></div><div id="el-teclado"><div id="el-kb"></div></div></div>';
  const $e = q => root.querySelector(q);
  function medir() { const z = Math.min(1280 / 1600, V.H / 900); $e('#el-esc').style.transform = 'scale(' + z + ') translate(-50%,-50%)'; }
  medir(); addEventListener('resize', medir);

  /* ---------- audio: el mismo contexto de la app (así la pausa lo congela) y todo el tiempo sale del reloj virtual ---------- */
  A.iniciar();
  const ac = A.listo ? KitSonido.contexto() : null, bus = {}, buf = {}, fuentes = new Set(); let fin = null;
  if (ac) { fin = ac.createDynamicsCompressor(); fin.connect(ac.destination); for (const [n, g] of [['voz', 1], ['piano', .85], ['fx', .45]]) { bus[n] = ac.createGain(); bus[n].gain.value = g; bus[n].connect(fin); } }
  const now = () => T.vt;
  const aud = vt => A.deVirtual(vt || T.vt); // instante virtual → reloj de audio
  const dur = id => buf[id] ? buf[id].duration : (Voz.dur[id] || 3);
  async function cargar() {
    const claves = [...new Set([...EL_SONIDOS, ...EL_SFX, ...Object.keys(L)])];
    const sonidos = !ac ? [] : claves.map(async c => {
      try { const r = await fetch(EL_DIR + c + '.mp3'); if (!r.ok) return; const b = await r.arrayBuffer(); buf[c] = await new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }); } catch (e) { console.warn('escena: sonido ' + c, e); }
    });
    const fotos = [...root.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(() => { }) : Promise.resolve());
    await M.espera(listo => { Promise.all(sonidos.concat(fotos)).then(() => listo()); });
  }
  function son(c, b, at, vol = 1, rate = 1, desde = 0) { if (!ac || !buf[c]) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[c]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(bus[b]); s.start(aud(at), desde); fuentes.add(s); s.onended = () => fuentes.delete(s); s.g = g; return s; }
  /* el colchón de la bienvenida: se abre suave y sigue sonando hacia la escena siguiente */
  let pad = null;
  function padEntra(v = .2) { padSale(.05); if (!ac || !buf.pad) return; const t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter(), s = ac.createBufferSource(); s.buffer = buf.pad; s.loop = true; s.loopStart = .2; s.loopEnd = 14.2; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(9000, t + 2.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 1.8); s.connect(f); f.connect(g); g.connect(bus.voz); s.start(t, .2); fuentes.add(s); s.onended = () => fuentes.delete(s); pad = { g, s }; }
  function padSale(d = 2) { if (!pad) return; const p = pad, t = ac.currentTime; pad = null; const v = p.g.gain.value; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(v, t); p.g.gain.setTargetAtTime(0, t, d / 4); p.s.stop(t + d + .1); }

  /* ---------- esperas cancelables (M.cancelar las corta) ---------- */
  const dorm = s => dormir(s);
  const cuando = async (f, tope = 1e9) => { const tf = T.vt + tope; while (!f() && T.vt < tf) await dormir(.05); };
  let prog = []; // lo programado: f recibe el instante virtual en que debe sonar
  const programa = (at, f) => prog.push(T.en(Math.max(0, at - T.vt - .07 * T.vel), () => f(Math.max(at, T.vt))));
  const corta = () => { prog.forEach(T.cancelar); prog = []; };

  /* ---------- animaciones: quedan detenidas y el dibujo las lleva con el reloj virtual (así obedecen la pausa y la velocidad) ---------- */
  let anims = [];
  function anim(q, k, o) { const e = typeof q === 'string' ? $e(q) : q, a = e.animate(k, { fill: 'forwards', easing: 'ease-in-out', ...o, duration: o.d * 1000 }); a.pause(); a.currentTime = 0; anims.push({ a, t0: now(), fin: o.d * 1000 + (o.delay || 0) }); return a; }
  const lleva = t => { anims = anims.filter(x => { const ms = (t - x.t0) * 1000; x.a.currentTime = Math.max(0, Math.min(x.fin, ms)); return ms < x.fin; }); };

  /* ---------- dibujo ---------- */
  const cx = $e('#el-motas').getContext('2d'), motas = [...Array(46)].map(() => ({ x: Math.random() * 800, y: Math.random() * 450, r: .6 + Math.random() * 1.7, v: 3 + Math.random() * 7, f: Math.random() * 6 }));
  let raf = 0, vtUlt = T.vt, pUlt = performance.now();
  function cuadro() {
    if (!activa.vivo) return; raf = requestAnimationFrame(cuadro);
    root.classList.toggle('el-quieto', !!C.pausa); // la pausa de la app congela también las animaciones de las teclas
    if (C.pausa || T.congelado) return;
    const p = performance.now(); if (T.vt !== vtUlt) { vtUlt = T.vt; pUlt = p; }
    const t = T.vt + Math.min(.016, (p - pUlt) / 1000) * T.vel;
    lleva(t);
    cx.clearRect(0, 0, 800, 450); for (const m of motas) { m.y -= m.v / 60; m.x += Math.sin(t * .5 + m.f) * .12; if (m.y < -5) { m.y = 455; m.x = Math.random() * 800; } cx.globalAlpha = .22 + .3 * (.5 + .5 * Math.sin(t + m.f)); cx.fillStyle = '#fff0c0'; cx.beginPath(); cx.arc(m.x, m.y, m.r, 0, 7); cx.fill(); }
  }

  /* ---------- teclado de la escena (DO4–DO5): sus toques entran por el motor, igual que el piano MIDI y el del computador ---------- */
  const kb = $e('#el-kb'), tec = {};
  { const bl = []; for (let n = 60; n <= 72; n++) if (!esNegra(n)) bl.push(n); const w = 100 / bl.length; bl.forEach((n, i) => { const e = el('div', 'el-bl', kb); e.style.left = i * w + '%'; e.style.width = w + '%'; tec[n] = e; if ([0, 2, 5, 7, 9].includes(n % 12) && n < 72) { const g = el('div', 'el-ng', kb); g.style.left = (i + 1) * w - w * .3 + '%'; g.style.width = w * .6 + '%'; tec[n + 1] = g; } }); }
  const abajo = new Set();
  for (const n in tec) {
    const e = tec[n];
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) { } abajo.add(+n); Entrada._nota(+n, 90, true, performance.now(), 'pantalla'); });
    for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(x, () => { if (abajo.delete(+n)) Entrada._nota(+n, 0, false, performance.now(), 'pantalla'); });
  }
  let oye = null; const viv = new Set(); // teclas que el niño tiene oprimidas
  Esc.libre = e => { viv.add(e.n); if (tec[e.n]) tec[e.n].classList.add('abajo'); if (oye) oye(e.n, e); };
  const fz = e => e.fuente === 'midi' || e.fuente === 'simulado' ? e.fuerza : null; // para el registro: la pantalla y el computador no miden fuerza
  EscenaLibro.suelta = n => { if (viv.delete(n) && tec[n]) tec[n].classList.remove('abajo'); };
  const nada = () => { C.arr.esperando = []; C.arr.modo = null; };

  /* ---------- piezas de pantalla ---------- */
  const tecl = v => $e('#el-teclado').classList.toggle('on', v);
  const turno = q => $e('#el-teclado').classList.toggle('tuyo', q === 'nino');
  async function dice(id, extra = .25) {
    const t0 = now() + .05, s = son(id, 'voz', t0, VOL[id] || 1);
    $e('#el-cart span').textContent = L[id]; $e('#el-cart').classList.add('on'); lg('frase', { id, quien: 'bach' }); (C.frases = C.frases || []).push(id);
    await M.espera(listo => { const x = T.en(.05 + dur(id) + extra, listo); Voz.actual = { a: null, id, salta: () => { T.cancelar(x); try { s && s.stop(); } catch (e) { } listo(); } }; }); // «Saltar frase» del modo padres
    Voz.actual = null; $e('#el-cart').classList.remove('on');
  }
  /* los planos fijos: cada uno entra fundiendo sobre el anterior y se acerca despacio */
  let zi = 1;
  const ponZ = q => { $e(q).style.zIndex = ++zi; };
  function plano(n, z, seg, funde = .6) { const e = $e('#el-p' + n); e.style.zIndex = ++zi; anim(e, [{ opacity: 0 }, { opacity: 1 }], { d: funde }); anim(e.firstChild, [{ transform: 'scale(1)' }, { transform: 'scale(' + z + ')' }], { d: seg, easing: 'ease-out' }); }

  /* ---------- el cuaderno nuevo: cada tecla escribe una letra ---------- */
  const CX = 274, BASE = 400, ANCHO = 290; let TAM = 110; // centro de la página derecha dentro de la hoja, renglón y tamaño del nombre
  let letras = [];
  const LETRA = 'font-family="Georgia,\'Times New Roman\',serif" font-style="italic" font-weight="700"';
  const ORLA = (x, y) => `<g transform="translate(${x} ${y})" fill="none" stroke="#c9971a" stroke-width="3" stroke-linecap="round"><path d="M-120 0C-80 -14 -50 14 -16 0M120 0C80 -14 50 14 16 0"/><path d="M0 -9L9 0L0 9L-9 0Z" fill="#a3283c" stroke="none"/></g>`;
  function pagina() {
    const sv = $e('#el-sN'); TAM = 110;
    sv.innerHTML = `<defs><radialGradient id="el-gA"><stop offset="0" stop-color="#ffd24a" stop-opacity=".9"/><stop offset="1" stop-color="#ffd24a" stop-opacity="0"/></radialGradient></defs><ellipse id="el-aura" cx="${CX}" cy="${BASE - 34}" rx="205" ry="120" fill="url(#el-gA)" opacity="0"/><text x="${CX}" y="252" text-anchor="middle" ${LETRA} font-size="34" fill="#1d3a8a">Cuaderno de</text>${ORLA(CX, 286)}<text id="el-mide" ${LETRA} font-size="${TAM}" visibility="hidden">${N}</text>`;
    const m = $e('#el-mide'); TAM = Math.min(110, 110 * ANCHO / m.getComputedTextLength()); m.setAttribute('font-size', TAM); const w = m.getComputedTextLength(), x0 = CX - w / 2; letras = [];
    [...N].forEach((c, i) => { const x = x0 + m.getStartPositionOfChar(i).x, a = m.getSubStringLength(i, 1); letras.push({ x, a }); sv.insertAdjacentHTML('beforeend', `<clipPath id="el-k${i}"><rect x="${x - 24}" y="${BASE - 150}" width="0" height="210"/></clipPath><g clip-path="url(#el-k${i})"><text class="el-le" x="${x}" y="${BASE}" ${LETRA} font-size="${TAM}" fill="#2c1a0c">${c}</text></g>`); });
    sv.insertAdjacentHTML('beforeend', `<g id="el-orF" opacity="0">${ORLA(CX, BASE + 58)}</g>`);
  }
  /* la pluma: punta en (x,y) de la hoja */
  let pun = [620, 120];
  function pluma(pasos, d, op = 1) { const Tr = ([x, y]) => `translate(${800 + x - 3}px,${y - 226}px)`, k = [pun, ...pasos]; pun = k[k.length - 1]; anim('#el-pluma', k.map(p => ({ transform: Tr(p) })), { d, easing: 'linear' }); $e('#el-pluma').style.opacity = op; }
  function letra(i) {
    const { x, a } = letras[i], R = $e('#el-k' + i + ' rect'), d = .5, s = son('pluma', 'fx', 0, .75, 1.25, .1 + (i % 3) * .35); if (s) s.stop(ac.currentTime + .62);
    const p = []; for (let j = 0; j <= 10; j++) p.push([x + a * j / 10, BASE - (j % 2 ? 6 : 46 + 13 * Math.sin(j))]); pluma(p, d);
    anim(R, [{ width: '0px' }, { width: a + 44 + 'px' }], { d, easing: 'linear' });
  }
  /* el niño escribe su nombre: una letra por tecla (cualquiera); si no toca, la pluma escribe una sola */
  async function nombre(m) {
    const n = N.length; let i = 0, tuyas = 0, ult = now(), libre = 0;
    const pide = () => Object.assign(C.arr, { paso: 'escena ' + m.id, modo: 'espera', esperando: Array(n).fill(60), pulsos: null, idx: i, diag: true, fuerza: null, control: null, sostSeg: 0 });
    C.arr.serial = (C.arr.serial || 0) + 1; turno('nino'); kb.classList.add('cual'); pide();
    const otra = () => { if (i >= n) return; ult = now(); letra(i++); C.arr.idx = i; if (i >= n) { kb.classList.remove('cual'); oye = null; } };
    const F = Registro.abrir({ ej: dat.ref + '-' + m.id, tipo: 'libre', hab: 'nombre', guia: 'voz' });
    oye = (x, ev) => { F.nota(null, x, { fuerza: fz(ev) }); if (now() < libre) return; libre = now() + .16; tuyas++; otra(); };
    try {
      while (i < n) { await cuando(() => i >= n, .2); if (i < n && now() - ult > m.solo_seg) otra(); }
      F.cerrar('completo');
    } finally { F.cerrar('cortado'); }
    oye = null; nada(); await dorm(.75); await cuando(() => !viv.size, 1.5); turno(null);
    cierraEj({ tag: dat.titulo + ' · ' + m.nombre, modo: 'libre', total: n, aciertos: tuyas, fallos: 0, ok: tuyas > 0, intentos: 1, demos: 0 }); // queda anotado como los demás ejercicios
  }

  /* ---------- la escena, momento por momento ---------- */
  const CERCA = 'translate(-865px,-160px) scale(1.55)', ENTERO = 'translate(0px,0px) scale(1)';
  function abreLibro() { pagina(); ponZ('#el-libro'); $e('#el-libro').style.opacity = 1; $e('#el-leaf').style.transform = 'rotateY(0deg)'; }
  let sigue = false; // si el editor cambia el orden, cada momento arma lo que necesita
  const MOM = {
    async recuerdo(m) {
      const k = m['voz_' + quien], d = dur(k); padEntra();
      plano(2, 1.12, 4.2, .01); await dorm(3.4);
      /* entra desde negro, con vela */
      ponZ('#el-negro'); anim('#el-negro', [{ opacity: 0 }, { opacity: 1 }], { d: .5 }); padSale(1.6); await dorm(.55); plano(3, 1.08, 1.8 + d * .4 + .6, .01); ponZ('#el-negro'); anim('#el-negro', [{ opacity: 1 }, { opacity: 0 }], { d: 2.6, easing: 'ease-in' });
      const t = now() + .1;
      for (const [n, a, l] of [[38, 0, 7], [45, .9, 6.5], [53, 2, 5.5], [52, 3.2, 4.5], [81, 1.6, 3], [76, 4, 3]]) programa(t + a, at => {
        const v = n > 70 ? .1 : .17;
        if (Mus.aMidi()) Salida.nota(n, Math.round(v * 250), aud(at), l);
        else { const z = [54, 57, 60, 63, 66, 69, 72, 75].reduce((x, y) => Math.abs(y - n) < Math.abs(x - n) ? y : x), s = son('p' + z, 'piano', at, v, 2 ** ((n - z) / 12)); if (s) { s.g.gain.setTargetAtTime(0, aud(at + l), .4); s.stop(aud(at + l + 2)); } }
      });
      await dorm(1.8); const v = now(); programa(v + d * .4, () => { plano(4, 1.06, d * .3 + .6); son('pluma', 'fx', 0, 1); }); programa(v + d * .68, () => plano(5, 1.05, d * .32 + 1.6));
      await dice(k, .5);
    },
    async nombre(m) {
      if (!sigue) plano(5, 1.05, .1, .01);
      abreLibro(); padEntra(.13); son('pagina', 'fx', 0, 1.4);
      anim('#el-libro', [{ opacity: 0 }, { opacity: 1 }], { d: .9 }); anim('#el-cam', [{ transform: 'translate(-190px,-60px) scale(1.12)' }, { transform: CERCA }], { d: 2.6 });
      await dorm(1.1); pun = [640, 60]; pluma([[letras[0].x - 18, BASE - 30]], 1.1); tecl(true); await dorm(.7); $e('#el-cart').classList.add('arriba'); await dice(m.voz, .05); await nombre(m);
      /* las letras brillan juntas y Bach lo lee */
      const z = letras[letras.length - 1];
      pluma([[z.x + z.a + 40, BASE - 40], [640, 60]], .9); tecl(false); $e('#el-cart').classList.remove('arriba'); programa(now() + .85, () => { $e('#el-pluma').style.opacity = 0; });
      anim('#el-orF', [{ opacity: 0 }, { opacity: 1 }], { d: .8 }); anim('#el-aura', [{ opacity: 0 }, { opacity: 1, offset: .35 }, { opacity: .55 }], { d: 2.4 });
      root.querySelectorAll('.el-le').forEach((e, i) => anim(e, [{ fill: '#2c1a0c' }, { fill: '#c07a08', offset: .35 }, { fill: '#2c1a0c' }], { d: 2.2, delay: i * 110 }));
      await dorm(.95); await dice(m['nombre_' + quien], 1.3);
    },
    async estrella() {
      if (!sigue) { abreLibro(); $e('#el-pluma').style.opacity = 0; root.querySelectorAll('#el-sN clipPath rect').forEach(e => e.setAttribute('width', 400)); anim('#el-orF', [{ opacity: 1 }, { opacity: 1 }], { d: .01 }); anim('#el-cam', [{ transform: CERCA }, { transform: CERCA }], { d: .01 }); padEntra(.12); await dorm(.5); }
      const P = [], c = [1074, 385]; for (let i = 0; i < 10; i++) { const g = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? 62 : 138; P.push([c[0] + Math.cos(g) * R, c[1] + Math.sin(g) * R]); }
      const pts = P.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
      $e('#el-sE').innerHTML = `<circle id="el-hal" cx="${c[0]}" cy="${c[1]}" r="235" fill="url(#el-gA)" opacity="0"/><polygon id="el-est" points="${pts}" fill="#ffcf45" fill-opacity="0" stroke="#a86f08" stroke-width="9" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>`;
      anim('#el-cam', [{ transform: CERCA }, { transform: ENTERO }], { d: 1.3 }); await dorm(.8); son('pagina', 'fx', 0, 1.7);
      anim('#el-leaf', [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }], { d: 1.5 }); await dorm(1.35);
      anim('#el-cam', [{ transform: ENTERO }, { transform: CERCA }], { d: 2.4 }); son('pluma', 'fx', now() + .35, .7); await dorm(.35);
      $e('#el-pluma').style.opacity = 1; pun = [P[0][0] - 800, P[0][1]]; pluma([...P.slice(1), P[0]].map(p => [p[0] - 800, p[1]]), 1.5); anim('#el-est', [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { d: 1.5, easing: 'linear' }); await dorm(1.55);
      pluma([[640, 60]], .6); programa(now() + .55, () => { $e('#el-pluma').style.opacity = 0; }); anim('#el-est', [{ fillOpacity: 0 }, { fillOpacity: 1 }], { d: .7 }); anim('#el-hal', [{ opacity: 0 }, { opacity: 1 }], { d: 1 }); await dorm(1.1);
      /* la estrella se acerca y su luz abre lo que sigue */
      anim('#el-cam', [{ transform: CERCA }, { transform: 'translate(-1992px,-674px) scale(2.6)' }], { d: 2.2, easing: 'cubic-bezier(.5,0,.8,.6)' }); ponZ('#el-luz'); anim('#el-luz', [{ opacity: 0 }, { opacity: 1 }], { d: 2.2, easing: 'ease-in' }); padSale(2.6); await dorm(2.3);
    },
  };

  /* ---------- correr y recoger ---------- */
  try {
    await cargar();
    cuadro(); root.classList.add('el-ver');
    for (const m of dat.momentos) {
      if (!MOM[m.id]) throw new Error('escena libro: momento desconocido ' + m.id);
      lg('escena', { momento: m.id }); await MOM[m.id](m); sigue = true;
    }
    root.classList.remove('el-ver'); await dorm(.6);
  } finally {
    // salida (terminó, «saltar momento», reiniciar o terminar la clase): ni temporizadores, ni sonido, ni DOM
    activa.vivo = false; cancelAnimationFrame(raf); removeEventListener('resize', medir); corta(); oye = null; Esc.libre = null; EscenaLibro.suelta = null; Voz.actual = null; nada();
    anims.forEach(x => x.a.cancel()); anims = [];
    abajo.forEach(n => Entrada._nota(n, 0, false, performance.now(), 'pantalla')); abajo.clear(); viv.clear();
    for (const s of fuentes) { try { s.stop(); } catch (e) { } } fuentes.clear(); pad = null; if (fin) { try { fin.disconnect(); } catch (e) { } }
    root.remove();
  }
}

const EscenaLibro = { suelta: null };
Entrada.on(ev => { if (!ev.on && EscenaLibro.suelta) EscenaLibro.suelta(ev.nota); });
ESCENAS.libro = escenaLibro;
