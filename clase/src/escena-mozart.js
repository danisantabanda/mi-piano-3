'use strict';
// =====================================================================
//  ESCENA JUGABLE «EL DÚO CON MOZART» (1.1.8): detrás de la puerta suena su tema; Mozart sale, saluda y empieza cada frase de
//  Estrellita, y el niño toca el final siguiendo la luz azul. La izquierda de Mozart va detrás de cada nota del niño: si él espera, la
//  música espera. Al final entra Bach. Es la escena aprobada (charlas/escena-1-1-8/index.html) dentro del motor: momento de clase de tipo
//  «escena» con ref «mozart». Lo editable (momentos, frases del dúo, voces, tiempos, planos de cámara) viene en los datos de la clase; la
//  música sale de la partitura transcrita (MUSICA.k265, Mozart K. 265), una octava abajo.
//  Del motor usa: el reloj virtual T (pausa, velocidad de pruebas), M (cancelar), las notas por Entrada → Esc.libre (el sonido de la
//  tecla del niño lo pone el motor), Quieto, cierraEj y C.arr (niño simulado). Se monta bajo #em (lienzo de 1600×900) y al salir no deja
//  nada. Imágenes y sonidos: web/clase/escenas/mozart/ (los copia build-clase.js).
// =====================================================================
const EM_DIR = 'escenas/mozart/';
const EM_SONIDOS = ['p36', 'p39', 'p42', 'p45', 'p48', 'p51', 'p54', 'p57', 'p60', 'p63', 'p66', 'p69', 'risa']; // propios de la escena (clase/escenas/mozart/)
const EM_SFX = []; // no usa efectos de clase/sfx/

async function escenaMozart(dat) {
  const L = dat.lineas, PL = dat.planos, VOL = dat.volumen || {}, TM = dat.tiempos, FRASES = dat.frases;
  // cada nota: [tecla, tiempo en que entra, cuánto dura]; 1 = negra
  const plano1 = mano => { let q = 0; const o = []; mano.forEach(c => c.forEach(([n, d]) => { o.push([n + dat.octava, q, d]); q += d; })); return o; };
  const DER = plano1(MUSICA.k265.rh), IZQ = plano1(MUSICA.k265.lh);
  const activa = { vivo: true };
  /* ---------- montaje ---------- */
  ES({ fondo: 'estudio-dia', tira: 2, kb: false, bach: null });
  const root = el('div', '', V.E); root.id = 'em';
  root.innerHTML = '<div id="em-esc">' +
    '<div class="em-capa" id="em-cF"><img class="em-bg" src="' + EM_DIR + 'sala-blur.webp" alt=""></div>' +
    '<div class="em-capa" id="em-cP"><div class="em-som" id="em-sb" style="left:480px;top:758px;width:300px;height:46px;opacity:0"></div><div class="em-som" style="left:975px;top:762px;width:230px;height:38px"></div>' +
    '<div class="em-pj" id="em-bach" style="left:257px;top:88px;width:746px;height:717px;transform:translateX(-900px)"></div><div class="em-pj" id="em-moz" style="left:779px;top:205px;width:622px;height:597px"></div></div>' +
    '<div id="em-vin"></div><canvas id="em-motas" width="800" height="450" style="width:1600px;height:900px"></canvas>' +
    '<div id="em-puerta"><div id="em-pz"><img src="' + EM_DIR + 'puerta.webp" alt=""><div id="em-vano"><img id="em-asoma" src="' + EM_DIR + 'm-rie.webp" alt=""></div></div></div>' +
    '<div id="em-cart"><i></i><span></span></div><div id="em-teclado"><div id="em-kb"></div></div></div>';
  const $e = q => root.querySelector(q);
  function medir() { const z = Math.min(1280 / 1600, V.H / 900); $e('#em-esc').style.transform = 'scale(' + z + ') translate(-50%,-50%)'; }
  medir(); addEventListener('resize', medir);

  /* ---------- audio: el mismo contexto de la app (así la pausa lo congela) y todo el tiempo sale del reloj virtual ---------- */
  A.iniciar();
  const ac = A.listo ? KitSonido.contexto() : null, bus = {}, buf = {}, niv = {}, fuentes = new Set(); let fin = null;
  if (ac) { fin = ac.createDynamicsCompressor(); fin.connect(ac.destination); for (const [n, g] of [['voz', 1], ['piano', .85]]) { bus[n] = ac.createGain(); bus[n].gain.value = g; bus[n].connect(fin); } }
  const now = () => T.vt;
  const aud = vt => A.deVirtual(vt || T.vt); // instante virtual → reloj de audio
  const dur = id => buf[id] ? buf[id].duration : (Voz.dur[id] || 3);
  async function cargar() {
    const claves = [...new Set([...EM_SONIDOS, ...Object.keys(L)])];
    const sonidos = !ac ? [] : claves.map(async c => {
      try { const r = await fetch(EM_DIR + c + '.mp3'); if (!r.ok) return; const b = await r.arrayBuffer(); buf[c] = await new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }); } catch (e) { console.warn('escena: sonido ' + c, e); }
    });
    const fotos = [...root.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(() => { }) : Promise.resolve());
    await M.espera(listo => { Promise.all(sonidos.concat(fotos)).then(() => listo()); });
    for (const c of Object.keys(L)) { if (!buf[c]) continue; const d = buf[c].getChannelData(0), p = Math.floor(buf[c].sampleRate * .05), a = []; let mx = 0; for (let i = 0; i < d.length; i += p) { let s = 0; for (let j = i; j < Math.min(d.length, i + p); j++) s += d[j] * d[j]; const r = Math.sqrt(s / p); a.push(r); mx = Math.max(mx, r); } niv[c] = a.map(x => x / (mx || 1)); }
  }
  function son(c, b, at, vol = 1, rate = 1) { if (!ac || !buf[c]) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[c]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(bus[b]); s.start(aud(at)); fuentes.add(s); s.onended = () => fuentes.delete(s); s.g = g; return s; }

  /* ---------- esperas cancelables (M.cancelar las corta) ---------- */
  const hasta = t => dormir(Math.max(0, t - T.vt));
  const dorm = s => dormir(s);
  const cuando = async (f, tope = 1e9) => { const tf = T.vt + tope; while (!f() && T.vt < tf) await dormir(.05); };
  let prog = []; // lo programado: f recibe el instante virtual en que debe sonar
  const programa = (at, f) => prog.push(T.en(Math.max(0, at - T.vt - .07 * T.vel), () => f(Math.max(at, T.vt))));
  const luego = (s, f) => prog.push(T.en(s, f));
  const corta = () => { prog.forEach(T.cancelar); prog = []; };
  // animaciones del navegador: siguen la velocidad del reloj y se detienen con la pausa
  const anim = (q, kf, d, op) => { const a = $e(q).animate(kf, Object.assign({ fill: 'forwards', easing: 'ease-in-out', duration: d * 1000 }, op)); a.playbackRate = T.vel; if (C.pausa) a.pause(); return a; };

  /* ---------- personajes: Mozart (m) y Bach (b), que entra al final ---------- */
  const GENTE = { m: { el: $e('#em-moz'), img: {}, oj: [3, 3.14] }, b: { el: $e('#em-bach'), img: {}, oj: [4.2, 4.34] } };
  for (const q in GENTE) ['cerrada', 'media', 'abierta'].flatMap(b => [b, b + '-ojos-cerrados']).forEach(n => { const i = new Image(); i.src = EM_DIR + q + '-' + n + '.webp'; i.alt = ''; GENTE[q].el.appendChild(i); GENTE[q].img[n] = i; });
  const S = { habla: null, cara: 'm', ret: null };
  const cara = () => { const u = 'url(' + EM_DIR + S.cara + '-' + (GENTE[S.cara].n || 'cerrada') + '.webp)'; if (u !== S.ret) { S.ret = u; $e('#em-cart i').style.backgroundImage = u; } };

  /* ---------- cámara: saludo, piano (quieto mientras se toca) y salida ---------- */
  let CAM = null, viaje = null;
  const cam = (n, d = 0) => { const p = PL[n], a = { x: p[0], y: p[1], z: p[2] }; if (!d || !CAM) { CAM = a; viaje = null; } else viaje = { de: { ...CAM }, a, t: T.vt, d }; };
  const suave = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (u * 6 - 15) + 10);

  /* ---------- dibujo ---------- */
  const cx = $e('#em-motas').getContext('2d'), motas = [...Array(46)].map(() => ({ x: Math.random() * 800, y: Math.random() * 450, r: .6 + Math.random() * 1.7, v: 3 + Math.random() * 7, f: Math.random() * 6 }));
  function capa(q, d) { const c = CAM, z = 1 + (c.z - 1) * d, x = 800 + (c.x - 800) * d, y = 450 + (c.y - 450) * d; let tx = 800 - x * z, ty = 450 - y * z; tx = Math.min(0, Math.max(1600 - 1600 * z, tx)); ty = Math.min(0, Math.max(900 - 900 * z, ty)); $e(q).style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')'; }
  let raf = 0, vtUlt = T.vt, pUlt = performance.now(), detenidas = [];
  function cuadro() {
    if (!activa.vivo) return; raf = requestAnimationFrame(cuadro);
    root.classList.toggle('em-quieto', !!C.pausa); // la pausa de la app congela también las animaciones de las teclas, la puerta y la entrada de Bach
    if (C.pausa && !detenidas.length) detenidas = root.getAnimations({ subtree: true }).filter(a => a.playState === 'running').map(a => { a.pause(); return a; });
    else if (!C.pausa && detenidas.length) { detenidas.forEach(a => { try { a.play(); } catch (e) { } }); detenidas = []; }
    if (C.pausa || T.congelado) return;
    const p = performance.now(); if (T.vt !== vtUlt) { vtUlt = T.vt; pUlt = p; }
    const t = T.vt + Math.min(.016, (p - pUlt) / 1000) * T.vel, rt = t;
    if (viaje) { const u = suave((t - viaje.t) / viaje.d); for (const k of ['x', 'y', 'z']) CAM[k] = viaje.de[k] + (viaje.a[k] - viaje.de[k]) * u; if (u >= 1) viaje = null; }
    capa('#em-cF', .86); capa('#em-cP', 1);
    if (S.habla && t >= S.habla.t0 + dur(S.habla.k)) S.habla = null;
    for (const q in GENTE) {
      const g = GENTE[q]; if (rt > g.oj[1]) { const z = rt + 2.4 + Math.random() * 3; g.oj = [z, z + .14]; }
      let n = 'cerrada'; if (S.habla && S.habla.q === q) { const a = (niv[S.habla.k] || [])[Math.max(0, Math.floor((t - S.habla.t0) / .05))] || 0; n = a > .5 ? 'abierta' : a > .16 ? 'media' : 'cerrada'; }
      if (rt > g.oj[0]) n += '-ojos-cerrados'; if (n !== g.n) { g.n = n; for (const k in g.img) g.img[k].classList.toggle('on', k === n); }
      for (const k in g.img) g.img[k].style.transform = 'scale(1,' + (1 + Math.sin(rt * 1.7 + (q === 'b' ? 1 : 0)) * .004) + ')';
    }
    cara();
    cx.clearRect(0, 0, 800, 450); for (const m of motas) { m.y -= m.v / 60; m.x += Math.sin(rt * .5 + m.f) * .12; if (m.y < -5) { m.y = 455; m.x = Math.random() * 800; } cx.globalAlpha = .22 + .3 * (.5 + .5 * Math.sin(rt + m.f)); cx.fillStyle = '#fff0c0'; cx.beginPath(); cx.arc(m.x, m.y, m.r, 0, 7); cx.fill(); }
  }

  /* ---------- teclado de la escena (DO4–DO5, grande): sus toques entran por el motor, igual que el piano MIDI y el del computador ---------- */
  const kb = $e('#em-kb'), tec = {};
  { const bl = []; for (let n = 60; n <= 72; n++) if (!esNegra(n)) bl.push(n); const w = 100 / bl.length; bl.forEach((n, i) => { const e = el('div', 'em-bl', kb); e.style.left = i * w + '%'; e.style.width = w + '%'; tec[n] = e; if ([0, 2, 5, 7, 9].includes(n % 12) && n < 72) { const g = el('div', 'em-ng', kb); g.style.left = (i + 1) * w - w * .3 + '%'; g.style.width = w * .6 + '%'; tec[n + 1] = g; } }); }
  const abajo = new Set();
  for (const n in tec) {
    const e = tec[n];
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) { } abajo.add(+n); Entrada._nota(+n, 90, true, performance.now(), 'pantalla'); });
    for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(x, () => { if (abajo.delete(+n)) Entrada._nota(+n, 0, false, performance.now(), 'pantalla'); });
  }
  let oye = null; const viv = new Set(); // teclas que el niño tiene oprimidas
  Esc.libre = e => { viv.add(e.n); if (tec[e.n]) tec[e.n].classList.add('abajo'); if (oye) oye(e.n, e.tv, e); };
  EscenaMozart.suelta = n => { if (!viv.delete(n)) return; if (tec[n]) tec[n].classList.remove('abajo'); };
  const brilla = n => { for (const k in tec) { tec[k].classList.toggle('pide', +k === n); tec[k].classList.remove('fuerte'); } };
  // lo que se espera del niño (el simulado de las pruebas lee C.arr)
  function pide(paso, esperando) { Object.assign(C.arr, { paso: 'escena ' + paso, serial: (C.arr.serial || 0) + 1, modo: 'espera', esperando, pulsos: null, idx: 0, diag: false, fuerza: null, control: null, sostSeg: 0 }); }
  const nada = () => { C.arr.esperando = []; C.arr.modo = null; };
  /* una nota de Mozart: suena en el reloj de audio (o en el piano del niño si papá eligió «Mi piano») */
  const ZP = [36, 39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69];
  function piano(n, at, d, v, cae = .14) {
    if (Mus.aMidi()) { Salida.nota(n, Math.round(v * 100), aud(at), d); return; }
    const z = ZP.reduce((a, b) => Math.abs(b - n) < Math.abs(a - n) ? b : a), s = son('p' + z, 'piano', at, v, 2 ** ((n - z) / 12)); if (s) { s.g.gain.setTargetAtTime(0, aud(at + d), cae); s.stop(aud(at + d) + .9); }
  }
  // la derecha que toca Mozart: la tecla se enciende con ella
  function mozart(n, at, d, v) {
    programa(at, t => { piano(n, t, d, v); if (tec[n]) tec[n].classList.add('abajo'); });
    programa(at + d - .07, () => { if (tec[n] && !viv.has(n)) tec[n].classList.remove('abajo'); });
  }
  /* la izquierda de Mozart: suena, pero no mueve las teclas del niño */
  const grave = (n, at, d, v) => programa(at, t => piano(n, t, d * .96, v, .12));

  /* ---------- piezas de pantalla ---------- */
  const tecl = v => { $e('#em-teclado').classList.toggle('on', v); $e('#em-cart').classList.toggle('bajo', !v); };
  async function dice(id, extra = .25, q = 'm') {
    S.cara = q; S.habla = { k: id, q, t0: now() + .05 }; cara(); const s = son(id, 'voz', S.habla.t0, VOL[id] || 1);
    $e('#em-cart span').textContent = L[id]; $e('#em-cart').classList.add('on'); lg('frase', { id, quien: q === 'b' ? 'bach' : 'mozart' }); (C.frases = C.frases || []).push(id);
    await M.espera(listo => { const x = T.en(.05 + dur(id) + extra, listo); Voz.actual = { a: null, id, salta: () => { T.cancelar(x); try { s && s.stop(); } catch (e) { } S.habla = null; listo(); } }; }); // «Saltar frase» del modo padres
    Voz.actual = null; $e('#em-cart').classList.remove('on');
  }
  const turno = q => { const k = $e('#em-teclado').classList; k.toggle('mio', q === 'mozart'); k.toggle('tuyo', q === 'nino'); };

  /* ---------- el dúo: Mozart empieza cada frase y el niño toca el final; juntos hacen el tema entero ---------- */
  function empieza(t, q0, q1, b) { for (const [n, q, d] of DER) if (q >= q0 && q < q1) mozart(n, t + (q - q0) * b, d * b * .94, .7); for (const [n, q, d] of IZQ) if (q >= q0 && q < q1) grave(n, t + (q - q0) * b, d * b, .4); return t + (q1 - q0) * b; }
  // cada frase: [empieza Mozart, entra el niño, termina], en negras
  const delNino = ([, q1, q2]) => DER.filter(x => x[1] >= q1 && x[1] < q2);
  async function duo(m) {
    let b = TM.paso_seg, t = now() + .2, limpias = 0, fallos = 0, mal = false, total = 0;
    for (const f of FRASES) {
      const [q0, q1] = f;
      turno('mozart'); const finM = empieza(t, q0, q1, b); await hasta(finM - .12);
      const Mn = delNino(f); let i = 0, ant = null, ult = now(), avisos = 0; total += Mn.length;
      turno('nino'); brilla(Mn[0][0]); pide(m.id, Mn.map(x => x[0]));
      Quieto.poner([[180, 3]]); // tres minutos sin tocar: la pausa de siempre
      /* registro de notas: una fila por frase del niño */
      const reg_ = Registro.abrir({ ej: dat.ref + '-' + m.id + '-' + (FRASES.indexOf(f) + 1), tipo: 'duo', hab: 'estrellita', guia: 'tecla' });
      try {
      /* la izquierda de Mozart va detrás de cada nota del niño: si él espera, la música espera */
      oye = (n, ta, e) => {
        ult = ta; if (i >= Mn.length) return; reg_.nota(Mn[i][0], n, { luz: !!tec[n] && tec[n].classList.contains('pide'), fuerza: e.fuente === 'midi' || e.fuente === 'simulado' ? e.fuerza : null }); if (n !== Mn[i][0]) { fallos++; mal = true; return; }
        const [, q, d] = Mn[i]; if (ant && q - ant.q > .7) { const x = (ta - ant.t) / (q - ant.q); if (x < 1.6) b = Math.max(.42, Math.min(.95, b * .6 + x * .4)); } ant = { t: ta, q };
        const sig = i + 1 < Mn.length ? Mn[i + 1][1] : q + d; for (const [n2, p, l] of IZQ) if (p >= q && p < sig) grave(n2, ta + (p - q) * b, l * b, .42);
        if (!mal) limpias++; mal = false; i++; C.arr.idx = i; brilla(-1);
        if (i < Mn.length) { const k = i, mia = oye; luego(q % 1 ? .06 : .13, () => { if (i === k && oye === mia) brilla(Mn[k][0]); }); } else { t = ta + d * b; oye = null; }
      };
      while (i < Mn.length) {
        await cuando(() => i >= Mn.length, .25); const z = now() - ult;
        if (z > TM.brilla_fuerte_seg && i < Mn.length && tec[Mn[i][0]].classList.contains('pide')) tec[Mn[i][0]].classList.add('fuerte');
        if (i < Mn.length && z > TM.aviso_seg + avisos * TM.repite_seg && avisos < 2) { avisos++; await dice(m.voz_aviso, 0); }
      }
      reg_.cerrar('completo');
      } finally { reg_.cerrar('cortado'); }
      nada(); Quieto.parar(); brilla(-1); b = Math.max(.5, Math.min(.8, b));
    }
    await hasta(t); await cuando(() => !viv.size, 2); turno(null);
    // queda anotado en el registro de la clase, como los demás ejercicios: «aciertos» = notas sin ninguna tecla equivocada antes
    cierraEj({ tag: dat.titulo + ' · ' + m.nombre, modo: 'espera', total, aciertos: limpias, fallos, ok: true, intentos: 1, demos: 0 });
    S.toco = true;
  }

  /* ---------- la escena, momento por momento ---------- */
  const MOM = {
    // lo que tocaba Mozart antes de vernos: su tema, alegre y sin correr, con su risa y él asomándose
    async puerta(m) {
      $e('#em-puerta').classList.add('on'); tecl(false); anim('#em-pz', [{ transform: 'scale(1.28)' }, { transform: 'scale(1.8)' }], 6.2);
      const p = TM.puerta_paso_seg, t = now() + .15;
      for (const [n, q, d] of [...DER, ...IZQ]) if (q < m.negras) piano(n, t + q * p, d * p * 1.1, n < 60 ? .3 : .55, .1);
      await hasta(t + (m.negras - 1) * p + .45); { const ri = son('risa', 'voz', now() + .05, .8); if (ri) { ri.g.gain.setTargetAtTime(0, aud(now() + 2.2), .12); ri.stop(aud(now() + 3)); } } /* la risa termina antes de «¡Hola!» */
      anim('#em-asoma', [{ opacity: 1, transform: 'translateX(270px)' }, { opacity: 1, transform: 'translateX(-14px)', offset: .8 }, { opacity: 1, transform: 'none' }], .9); await dorm(1.9);
    },
    async mozart(m) {
      tecl(false); $e('#em-puerta').classList.remove('on'); await dorm(.9); cam(m.plano, m.camara_seg);
      await dice(m.voz_hola[S_()], .12); await dice(m.voz_soy, .45); await dice(m.voz_sabes, .3);
    },
    async duo(m) { cam(m.plano, m.camara_seg); tecl(true); await dorm(.7); await dice(m.voz, .25); await duo(m); await dorm(.5); },
    // el único gesto de premio, al final y sin teclas: Mozart lo dice (solo si el niño tocó) y entra Bach
    async tres(m) {
      tecl(false); cam(m.plano, m.camara_seg); await dorm(.5); if (S.toco) await dice(m.voz_bien, 0);
      anim('#em-bach', [{ transform: 'translateX(-900px)' }, { transform: 'none' }], 1.7, { easing: 'cubic-bezier(.25,.6,.3,1)' }); anim('#em-sb', [{ opacity: 0 }, { opacity: 1 }], .5, { delay: 1200 }); await dorm(1.6); await dice(m.voz_tres, 1.4, 'b');
    },
  };
  // cada momento empieza con la pantalla limpia (por si el editor cambia el orden)
  const limpia = () => { $e('#em-puerta').classList.remove('on'); $e('#em-cart').classList.remove('on'); brilla(-1); turno(null); };

  /* ---------- correr y recoger ---------- */
  try {
    await cargar();
    const m0 = dat.momentos[0]; cam(m0.plano_antes || m0.plano); if (m0.id === 'puerta') $e('#em-puerta').classList.add('on'); cuadro(); root.classList.add('em-ver');
    for (const m of dat.momentos) {
      if (!MOM[m.id]) throw new Error('escena mozart: momento desconocido ' + m.id);
      lg('escena', { momento: m.id }); if (m.id !== 'puerta') limpia(); if (m.plano_antes) cam(m.plano_antes); else if (!m.camara_seg) cam(m.plano); await MOM[m.id](m);
    }
    root.classList.remove('em-ver'); await dorm(.6);
  } finally {
    // salida (terminó, «saltar momento», reiniciar o terminar la clase): ni temporizadores, ni sonido, ni DOM
    activa.vivo = false; cancelAnimationFrame(raf); removeEventListener('resize', medir); corta(); oye = null; Esc.libre = null; EscenaMozart.suelta = null; Quieto.parar(); Voz.actual = null; nada();
    abajo.forEach(n => Entrada._nota(n, 0, false, performance.now(), 'pantalla')); abajo.clear(); viv.clear();
    for (const s of fuentes) { try { s.stop(); } catch (e) { } } fuentes.clear(); if (fin) { try { fin.disconnect(); } catch (e) { } }
    root.getAnimations({ subtree: true }).forEach(a => a.cancel()); root.remove();
  }
}

const EscenaMozart = { suelta: null };
Entrada.on(ev => { if (!ev.on && EscenaMozart.suelta) EscenaMozart.suelta(ev.nota); });
ESCENAS.mozart = escenaMozart;
