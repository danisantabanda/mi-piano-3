// ---------- La fábrica de clases: una clase = un archivo de datos (clase/datos/*.json) ----------
// build-clase.js mete los JSON en window.DATOS_CLASES; aquí cada «momento» del JSON se compila a una función
// que reutiliza las piezas del motor (bach, ej, clave, ES, guiaVista, mMozart, mCierre…). Tipos de momento:
//   bienvenida · pasos (voz, demo, ej, sost, brazos, tic, aviso, pausa) · guia · duo · cierre · escena (jugable, con «ref»: clase/src/escena-<ref>.js)
// Regla de la casa: ninguna instrucción al niño queda solo en texto (todo paso con voz lleva un id de voz).

// Control del tiempo que una tecla se mantiene pulsada (para «sostén», la blanca)
const Sost = {
  on: {}, ult: {}, esperando: {},
  alOn(n) { Sost.on[n] = T.vt; Sost.ult[n] = null; },
  alOff(n) { if (Sost.on[n] != null) { Sost.ult[n] = T.vt - Sost.on[n]; delete Sost.on[n]; } const w = Sost.esperando[n]; if (w) { delete Sost.esperando[n]; w(); } },
  // espera a que el niño suelte la tecla n (o hasta max segundos); devuelve cuánto la mantuvo
  mantener(n, max) {
    return new Promise(res => { const t0 = Sost.on[n] != null ? Sost.on[n] : T.vt, fin = () => { T.cancelar(x); res(Math.max(0, (Sost.ult[n] != null ? Sost.ult[n] : T.vt - t0))); }; const x = T.en(max, () => { delete Sost.esperando[n]; res(T.vt - t0); }, true); if (Sost.on[n] == null && Sost.ult[n] != null) { T.cancelar(x); res(Sost.ult[n]); return; } Sost.esperando[n] = fin; });
  },
};

// Serie con sonidos largos: notas = [{ n: 64, b: 1 }, { n: 62, b: 1 }, { n: 60, b: 2 }]; b > 1 pide mantener la tecla ≥ 75 % de b pulsos
async function ejSost(c) {
  const bpm = c.bpm || 66, seg = b => b * 60 / bpm, N = c.notas.length, R = { tag: c.tag || '', modo: 'sost', total: N, aciertos: 0, fallos: 0, ok: false, intentos: 0, demos: 0 };
  C.arr.paso = c.tag; C.arr.serial = (C.arr.serial || 0) + 1; C.arr.modo = 'espera'; C.arr.diag = false; C.arr.fuerza = null; C.arr.esperando = c.notas.map(x => x.n); C.arr.idx = 0; Quieto.poner([[20, 1], [60, 2], [180, 3]]); Esc.cola.length = 0; // lo tocado mientras Bach hablaba no cuenta
  for (let i = 0; i < N; i++) {
    const x = c.notas[i], largo = (x.b || 1) > 1; C.arr.idx = i; C.arr.sostSeg = largo ? seg(x.b) * .75 : 0; V.kb.pista([x.n], true); let hecho = false, intentos = 0;
    while (!hecho && intentos < 4) {
      const ev = await Esc.sig(c.espMax || 8);
      if (!ev) { intentos += .5; if (intentos >= 1) { V.kb.pista([x.n], true); } continue; }
      if (ev.n !== x.n) { R.fallos++; V.kb.mal(ev.n); await dormir(.4); V.kb.pista([x.n], true); intentos++; continue; }
      if (!largo) { hecho = true; break; }
      const dur = await Sost.mantener(x.n, seg(x.b) * 1.8);
      if (dur >= seg(x.b) * .75) hecho = true; else { R.fallos++; intentos++; V.aviso('Otra vez, con calma. Tú puedes.'); await bach('b-gen-040'); V.kb.pista([x.n], true); }
    }
    if (hecho) { R.aciertos++; V.kb.pista([]); await dormir(.35); } else { await dormir(.4); }
    R.intentos += 1;
  }
  C.arr.sostSeg = 0; Quieto.parar(); V.kb.pista([]); V.aviso(null); R.ok = R.aciertos >= Math.ceil(N * .75);
  (reg().medido = reg().medido || []).push({ tag: R.tag, modo: R.modo, ok: R.ok, aciertos: R.aciertos, total: R.total, intentos: R.intentos, fallos: R.fallos, demos: 0 });
  lg('ej', R);
  return R;
}

// ---------- Pulso con Tic (Preludios de David): vale cualquier tecla; «a tiempo» = dentro de ±tol del pulso ----------
const ZON = { g: [48, 50, 52], m: [60, 62, 64], a: [72, 74, 76] }, zonaDe = n => n < 57 ? 'g' : n < 69 ? 'm' : 'a';
function cierraEj(R) { (reg().medido = reg().medido || []).push({ tag: R.tag, modo: R.modo, ok: R.ok, aciertos: R.aciertos, total: R.total, intentos: R.intentos, fallos: R.fallos, demos: 0 }); lg('ej', R); return R; }
// ticks: cuántos tics; zonas: ['g'|'m'|'a' por tic] (la zona brilla y solo vale ahí); esconde: tics audibles (después Tic se esconde y el niño sigue solo); min: fracción de aciertos
async function ejPulso(c) {
  const bpm = c.bpm || 60, b = 60 / bpm, N = c.ticks || 8, tol = (c.tol || .27) * b, vis = c.esconde == null ? N : c.esconde, Z = c.zonas || null, E = [], hit = new Array(N).fill(false);
  const R = { tag: c.tag || '', modo: 'pulso', total: N, aciertos: 0, fallos: 0, ok: false, intentos: 1, demos: 0 };
  C.arr.paso = c.tag; C.arr.serial = (C.arr.serial || 0) + 1; C.arr.diag = true; C.arr.fuerza = null; C.arr.idx = 0; Esc.cola.length = 0; Quieto.poner([[20, 1], [60, 2], [180, 3]]);
  const t0 = T.vt + (c.entrada || 1), fin = () => { };
  for (let j = 0; j < N; j++) { E.push(t0 + j * b); if (j < vis) { const q = j; T.enAudio(E[j], at => A.tic(q % 4 === 0, at)); } if (Z) { const q = j; T.en(E[j] - T.vt - .6 * b, () => V.kb.pista(ZON[Z[q]], false)); } }
  if (c.silaba) { V.marcas(N); V.palabras(new Array(N).fill(c.silaba)); } // una sílaba por tic («tan»); se enciende la que se toca a tiempo
  V.pulso.t0 = t0; V.pulso.b = b; V.pulso.act = true; if (vis < N) T.en(Math.max(0, E[vis] - T.vt - .05), () => { V.pulso.act = false; });
  C.arr.pulsos = E.slice(); C.arr.modo = 'tempo'; C.arr.tempoB = b; C.arr.esperando = E.map((_, j) => Z ? ZON[Z[j]][1] : (c.nota || 60));
  const finT = E[N - 1] + Math.max(tol, .45 * b);
  for (;;) {
    const resto = finT - T.vt; if (resto <= 0) break; const ev = await Esc.sig(resto); if (!ev) break;
    let j = -1, mejor = 1e9; for (let k = 0; k < N; k++) { if (hit[k]) continue; const d = Math.abs(ev.t - E[k]); if (d < mejor) { mejor = d; j = k; } }
    if (j < 0 || mejor > tol) { R.fallos++; continue; }
    if (Z && zonaDe(ev.n) !== Z[j]) { R.fallos++; V.kb.mal(ev.n); continue; }
    hit[j] = true; R.aciertos++; C.arr.idx = j + 1; if (c.silaba) V.marca(j, 'ok'); if (!Z) V.kb.pista([]);
  }
  if (c.silaba) { await dormir(.6); V.palabras(null); V.palMarcas = null; }
  V.pulso.act = false; V.kb.pista([]); Quieto.parar(); R.ok = R.aciertos >= Math.ceil(N * (c.min || .6));
  return cierraEj(R);
}
// el niño manda: toca n notas a su velocidad y, si son parejas (±35 % del intervalo típico), Tic toca con él a ese pulso
async function ejLleva(c) {
  const N = c.notas || 4, ts = [], R = { tag: c.tag || '', modo: 'lleva', total: N - 1, aciertos: 0, fallos: 0, ok: false, intentos: 1, demos: 0 }; let vacios = 0;
  C.arr.paso = c.tag; C.arr.serial = (C.arr.serial || 0) + 1; C.arr.modo = 'espera'; C.arr.diag = true; C.arr.fuerza = null; C.arr.esperando = new Array(N).fill(60); C.arr.idx = 0; Esc.cola.length = 0; Quieto.poner([[20, 1], [60, 2], [180, 3]]);
  while (ts.length < N && vacios < 2) { const ev = await Esc.sig(c.espMax || 10); if (!ev) { vacios++; continue; } ts.push(ev.t); C.arr.idx = ts.length; }
  Quieto.parar(); if (ts.length >= 2) { const iv = ts.slice(1).map((t, i) => t - ts[i]), med = iv.slice().sort((x, y) => x - y)[iv.length >> 1]; R.aciertos = iv.filter(d => Math.abs(d - med) <= .35 * med).length; R.total = iv.length; R.ok = ts.length >= N && R.aciertos >= Math.ceil(iv.length * .66);
    if (R.ok) { const g = Math.min(1.6, Math.max(.4, med)), t0 = T.vt + .3; for (let j = 0; j < 4; j++) { const q = j; T.enAudio(t0 + j * g, at => A.tic(q === 0, at)); } V.pulso.t0 = t0; V.pulso.b = g; V.pulso.act = true; await dormir(4 * g + .3); V.pulso.act = false; } }
  return cierraEj(R);
}
// «sigue tocando suave»: cuenta notas libres en un tiempo; no se corrige (solo se registra)
async function ejLibre(c) {
  const n = c.n || 6, R = { tag: c.tag || '', modo: 'libre', total: n, aciertos: 0, fallos: 0, ok: false, intentos: 1, demos: 0 }, fin = T.vt + (c.seg || 10);
  C.arr.paso = c.tag; C.arr.serial = (C.arr.serial || 0) + 1; C.arr.modo = 'espera'; C.arr.diag = true; C.arr.fuerza = null; C.arr.esperando = new Array(n).fill(60); C.arr.idx = 0; Esc.cola.length = 0;
  while (T.vt < fin && R.aciertos < n) { const ev = await Esc.sig(fin - T.vt); if (!ev) break; R.aciertos++; C.arr.idx = R.aciertos; }
  R.ok = R.aciertos >= Math.min(n, 2); return cierraEj(R); /* «libre» no se corrige: basta con que toque */
}
// Bach toca la Invención 1 (la grabación de la portada, BWV 772) durante seg segundos
async function invencionSuena(seg) {
  const a = Portada.audio(); try { a.currentTime = 0; } catch (e) { } Portada.vol(.7, .2); try { const pr = a.play(); if (pr && pr.catch) pr.catch(() => { }); } catch (e) { }
  T.en(seg, () => { Portada.vol(0, .8); setTimeout(() => { if (!A772.vivo) { try { a.pause(); } catch (e) { } } }, 1200); }, true);
}

// ---------- El silencio (lección 3): «p» en las notas = un tic de puño cerrado, sin teclas ----------
// Con Tic: primero cuenta «entrada» tics; luego cada tic pide su nota (±tol) o un silencio (ninguna tecla desde 0,15 s antes del tic
// hasta 0,6 del pulso después: así no se castiga al que adelanta un poco la nota que sigue). El puño se ve en pantalla en cada silencio.
const SVGS = {
  puno: '<svg viewBox="0 0 120 120"><path d="M30 58C30 40 38 30 52 30h32c12 0 16 10 16 22v28c0 18-12 28-30 28H56c-16 0-26-10-26-24z" fill="#f4d3ae" stroke="#3b2412" stroke-width="4" stroke-linejoin="round"/><g fill="#f4d3ae" stroke="#3b2412" stroke-width="4"><rect x="36" y="22" width="18" height="30" rx="9"/><rect x="52" y="18" width="18" height="34" rx="9"/><rect x="68" y="20" width="18" height="32" rx="9"/><rect x="84" y="26" width="16" height="28" rx="8"/></g><path d="M40 52c-6 8-8 18 0 24 10 6 26 0 34-6" fill="#f4d3ae" stroke="#3b2412" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  silencio: '<svg viewBox="0 0 40 90"><path d="M14 6l14 18c-6 6-10 12-2 22l4 6c-6-3-16-2-14 8 1 6 6 12 10 16-12-4-20-12-16-22 3-8 10-9 14-8L10 28c6-6 8-12 4-22z" fill="#1b1626"/></svg>',
};
const Puno = {
  e: null,
  ver(on) { if (!Puno.e) { const e = Puno.e = el('div', 'puno', V.E, SVGS.puno); Object.assign(e.style, { position: 'absolute', width: '128px', height: '128px', left: 'calc(50% - 64px)', zIndex: 40, opacity: 0, transition: 'opacity .12s, transform .12s', pointerEvents: 'none', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,.35))' }); } Puno.e.style.top = (V.kbTop() - 150) + 'px'; Puno.e.style.opacity = on ? 1 : 0; Puno.e.style.transform = on ? 'scale(1)' : 'scale(.85)'; },
  mal() { if (!Puno.e) return; Puno.e.style.transform = 'scale(1.18) rotate(-6deg)'; setTimeout(() => { if (Puno.e) Puno.e.style.transform = ''; }, 260); },
};
async function ejSilencio(c) {
  const bpm = c.bpm || 60, b = 60 / bpm, pat = c.notas.map(x => x === 'p' ? null : x), N = pat.length, tol = (c.tol || .3) * b, ent = c.entrada == null ? 4 : c.entrada, E = [], hit = new Array(N).fill(false), malSil = new Array(N).fill(false);
  const R = { tag: c.tag || '', modo: 'silencio', total: N, aciertos: 0, fallos: 0, ok: false, intentos: 1, demos: 0 };
  C.arr.paso = c.tag; C.arr.serial = (C.arr.serial || 0) + 1; C.arr.diag = false; C.arr.fuerza = null; C.arr.idx = 0; Esc.cola.length = 0; Quieto.poner([[20, 1], [60, 2], [180, 3]]);
  const t0 = T.vt + .8 + ent * b;
  for (let j = 0; j < ent; j++) { const q = j; T.enAudio(T.vt + .8 + j * b, at => A.tic(q === 0, at)); }
  for (let j = 0; j < N; j++) { E.push(t0 + j * b); const q = j; T.enAudio(E[j], at => A.tic(q % 4 === 0, at)); T.en(Math.max(0, E[j] - T.vt - .55 * b), () => { if (pat[q] == null) { V.kb.pista([]); Puno.ver(true); } else { Puno.ver(false); V.kb.pista([pat[q]], true); } }); }
  T.en(Math.max(0, E[N - 1] - T.vt + .7 * b), () => Puno.ver(false));
  V.pulso.t0 = T.vt + .8; V.pulso.b = b; V.pulso.act = true;
  C.arr.pulsos = E.slice(); C.arr.modo = 'tempo'; C.arr.tempoB = b; C.arr.esperando = pat.slice();
  const finT = E[N - 1] + Math.max(tol, .6 * b);
  for (;;) {
    const resto = finT - T.vt; if (resto <= 0) break; const ev = await Esc.sig(resto); if (!ev) break;
    const s = E.findIndex((e, k) => pat[k] == null && ev.t >= e - .15 && ev.t <= e + .6 * b);
    if (s >= 0) { if (!malSil[s]) { malSil[s] = true; R.fallos++; } Puno.mal(); continue; } // una tecla en el silencio: error de silencio, no aporreo
    let j = -1, mejor = 1e9; for (let k = 0; k < N; k++) { if (hit[k] || pat[k] == null) continue; const d = Math.abs(ev.t - E[k]); if (d < mejor) { mejor = d; j = k; } }
    if (j < 0 || mejor > tol) { R.fallos++; continue; }
    if (ev.n !== pat[j]) { R.fallos++; V.kb.mal(ev.n); continue; }
    hit[j] = true; R.aciertos++; C.arr.idx = j + 1;
  }
  for (let k = 0; k < N; k++) if (pat[k] == null && !malSil[k]) R.aciertos++; // un silencio bien guardado cuenta como acierto
  V.pulso.act = false; V.kb.pista([]); Puno.ver(false); Quieto.parar(); R.ok = R.aciertos >= Math.ceil(N * (c.min || .8));
  return cierraEj(R);
}

// «buscar»: el niño encuentra todas las teclas de una nota (o de una lista) en el piano; la primera vez que toca cada una se dora. Aporrear tiene la salida amable de siempre.
// c = { notas: [..] | 'todos_los_do' (do re mi fa sol la si), seg: 25 }. Devuelve { aciertos, total, ok }.
const PC_NOTA = { do: 0, re: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11 };
function teclasBuscadas(notas) {
  if (Array.isArray(notas)) return notas.slice();
  const m = /^todos_los_(do|re|mi|fa|sol|la|si)$/.exec(notas || ''); if (!m) throw new Error('buscar: notas desconocidas ' + notas);
  const r = []; for (let n = G.d.calib.lo; n <= G.d.calib.hi; n++) if (n % 12 === PC_NOTA[m[1]] && !Ctl.esControl(n)) r.push(n); return r;
}
async function ejBuscar(c) {
  const lista = teclasBuscadas(c.notas), hallados = new Set(); C.arr.esperando = lista.slice(); C.arr.paso = c.tag || 'buscar'; C.arr.modo = 'diag-do'; C.arr.diag = true; C.arr.idx = 0; C.arr.serial = (C.arr.serial || 0) + 1;
  const fin = T.vt + (c.seg || 25); Quieto.parar();
  while (T.vt < fin && hallados.size < lista.length) { const ev = await Esc.sig(fin - T.vt); if (!ev) break; if (aporreando(ev)) { await aporreo(); continue; } if (lista.includes(ev.n) && !hallados.has(ev.n)) { hallados.add(ev.n); V.kb.dorar(ev.n); C.arr.idx = hallados.size; } }
  return { aciertos: hallados.size, total: lista.length, ok: hallados.size >= lista.length };
}

const Fabrica = {
  DATOS: {},
  // convierte las notas de un paso: 64 | 'MI' | { n, b }
  nota(x) { return typeof x === 'number' ? { n: x, b: 1 } : { n: x.n, b: x.b || 1 }; },
  // estado visual del paso (clase/datos: «estado»): lo que hoy se escribe a mano en cada momento de lecciones.js. null limpia lo que el estado ponía.
  estado(e) {
    if (!e) return;
    if (e.bach) V.bach(...e.bach); if (e.marcaDO !== undefined) V.kb.marcaDO(e.marcaDO); if (e.limpiarTodo) V.kb.limpiar(); if ('dedos' in e) V.kb.dedos(e.dedos); if (e.limpiar) V.kb.limpiar(e.limpiar); if ('palabras' in e) V.palabras(e.palabras);
    if (e.teclado) V.kb.mostrar(true, e.teclado.calibrado ? { grande: !!e.teclado.grande, lo: G.d.calib.lo, hi: G.d.calib.hi } : e.teclado);
    if ('partitura' in e) { const q = e.partitura; if (!q) V.partitura(null); else { V.partitura(q.datos, q.caja); if (q.dorado) { Part.dor = new Set(q.dorado); Part.dibujar(); } } }
  },
  // ¿este paso se hace? `para` (por niño) y `si_tiempo.salta_despues_de_min` (reloj de piano); devuelve 'si' | 'salta' | 'corta'
  decide(p) {
    if (p.para && !p.para.includes(S_())) return 'salta';
    const t = p.si_tiempo; if (!t) return 'si';
    if (t.corta_despues_de_min != null && pianoT() >= t.corta_despues_de_min * 60) return 'corta';
    if (!t.nunca_salta && t.salta_despues_de_min != null && pianoT() >= t.salta_despues_de_min * 60) { if (t.registro) lg(t.registro, { paso: p.ej && p.ej.tag || '' }); return 'salta'; }
    return 'si';
  },
  // elogio según el resultado del paso, una sola vez por indicador (hoy `bachDijo`)
  async elogio(p, r, D) {
    const e = p.elogio_si; if (!e || !r) return;
    const cumple = e.cuando === 'falla' ? r.ok === false : e.cuando === 'ok_sin_fuerza_mala' ? r.ok && !r.fuerzaMala : !!r.ok;
    Fabrica.dicho = Fabrica.dicho || {}; if (!cumple || (e.una_vez && Fabrica.dicho[e.una_vez])) return;
    if (e.una_vez) Fabrica.dicho[e.una_vez] = true; await bach(e.voz);
  },
  async paso(p, D) {
    if (p.estado !== undefined) Fabrica.estado(p.estado);
    if (p.escena) ES(p.escena);
    if (p.voz) { if (p.pausaAntes) await dormir(p.pausaAntes); if (p.texto) V.aviso(p.texto); await bach(p.voz, p.quedar === false ? { quedar: false } : undefined); }
    if (p.invencion) invencionSuena(p.invencion);
    if (p.tic === null) V.tic(null);
    if (p.pluma) A.pluma();
    if ('escribe_figura' in p) { V.escribeFigura(p.escribe_figura); if (p.escribe_figura) { A.pluma(); await dormir(2.1); } } // 'negra' se escribe sola; null la quita
    if (p.camara) V.plano(p.camara); // 'general' | 'primer' | 'dos' | 'hoja' | {plano,x,y,z,seg}
    if (p.sfx) Sfx.juega(p.sfx.nombre, p.sfx.vol); // sonidos de clase/sfx/ (los de la lista SFX_IDS de build-clase.js)
    // «pad» ('entra' | 'sale'): hueco del colchón que llegará de ECOSET; hoy la escena suena sin él
    if (p.tic_vuela) { const t = p.tic_vuela, sg = t.seg || 1.4; try { V.tic('vuela', t.x, t.y, t.esc); } catch (e) { } await dormir(sg); try { V.tic('posado', t.x, t.y, t.esc); } catch (e) { } }
    if (p.buscar) return ejBuscar(p.buscar);
    if (p.tic) { try { V.tic(p.tic.pose, p.tic.x, p.tic.y, p.tic.esc); } catch (e) { } }
    if (p.moz) await moz(p.moz);
    if (p.brazos) await dormir(p.brazos); // gesto con el cuerpo: Bach lo pide con voz y se espera sin medir
    if (p.demo) await clave(p.demo.notas, { bpm: p.demo.bpm || 60, tic: !!p.demo.tic, paso: p.demo.paso });
    if (p.demoLargo) { const b = 60 / p.demoLargo; T.enAudio(T.vt + .15, at => A.clave(60, at, 2 * b * .95, .85)); T.en(.15, () => V.kb.pista([60], true)); await dormir(2 * b + .5); V.kb.pista([]); }
    if (p.hojaHtml === 'mano123') V.hoja('<div style="width:240px;height:230px;margin:10px auto">' + SVG.manoHoja([1, 2, 3]) + '</div>', { w: 300, h: 270, top: 110, left: '32%' });
    if (p.hojaHtml === 'silencio') V.hoja('<div style="width:320px;height:230px;margin:10px auto;display:flex;gap:56px;justify-content:center;align-items:flex-end"><div style="text-align:center"><svg viewBox="0 0 60 80" style="height:130px"><ellipse cx="22" cy="62" rx="16" ry="11" fill="#1b1626" transform="rotate(-20 22 62)"/><line x1="37" y1="58" x2="37" y2="8" stroke="#1b1626" stroke-width="4"/></svg><div style="font:700 30px Andika,sans-serif">tan</div></div><div style="text-align:center"><div style="height:130px;display:flex;align-items:center;justify-content:center"><div style="height:110px;width:50px">' + SVGS.silencio + '</div></div><div style="font:700 30px Andika,sans-serif">silencio</div></div></div>', { w: 380, h: 270, top: 110, left: '28%' });
    if (p.hojaHtml === 'salmo') V.hoja('<div style="width:440px;margin:18px auto;text-align:center;font:italic 600 34px/1.3 \'Cormorant Garamond\',serif;color:#3b2412">«Estad quietos, y conoced que yo soy Dios.»<div style="margin-top:14px;font:700 24px Andika,sans-serif;color:#8a1414">Salmo 46:10</div></div>', { w: 500, h: 250, top: 120, left: '26%' });
    if (p.hojaHtml === 'figuras') V.hoja('<div style="width:300px;height:230px;margin:10px auto;display:flex;gap:46px;justify-content:center;align-items:flex-end"><div style="text-align:center"><svg viewBox="0 0 60 80" style="height:130px"><ellipse cx="22" cy="62" rx="16" ry="11" fill="#1b1626" transform="rotate(-20 22 62)"/><line x1="37" y1="58" x2="37" y2="8" stroke="#1b1626" stroke-width="4"/></svg><div style="font:700 30px Andika,sans-serif">tan</div></div><div style="text-align:center"><svg viewBox="0 0 60 80" style="height:130px"><ellipse cx="22" cy="62" rx="16" ry="11" fill="#fffdf3" stroke="#1b1626" stroke-width="4" transform="rotate(-20 22 62)"/><line x1="37" y1="58" x2="37" y2="8" stroke="#1b1626" stroke-width="4"/></svg><div style="font:700 30px Andika,sans-serif">taaan</div></div></div>', { w: 360, h: 270, top: 110, left: '28%' });
    if (p.sost) { const reps = p.reps || 1; let r; for (let k = 0; k < reps; k++) { r = await ejSost({ tag: p.sost.tag + (reps > 1 ? ' ' + (k + 1) : ''), bpm: p.sost.bpm, notas: p.sost.notas.map(Fabrica.nota), espMax: p.sost.espMax }); } return r; }
    if (p.ej) {
      const reps = p.reps || 1; let r;
      for (let k = 0; k < reps; k++) { r = await ej(Object.assign({ diag: false }, p.ej, { tag: p.ej.tag + (reps > 1 ? ' ' + (k + 1) : '') })); if (p.demoCada && k < reps - 1) await clave(p.ej.notas.map(x => typeof x === 'number' ? x : x[0]), { bpm: p.ej.bpm || 66 }); }
      return r;
    }
    if (p.pulso) { const reps = p.reps || 1; let r; for (let k = 0; k < reps; k++) { r = await ejPulso(Object.assign({}, p.pulso, { tag: p.pulso.tag + (reps > 1 ? ' ' + (k + 1) : ''), min: (p.pulso.minRep && p.pulso.minRep[k]) || p.pulso.min, bpm: (p.pulso.bpmRep && p.pulso.bpmRep[k]) || p.pulso.bpm, esconde: (p.pulso.escondeRep && p.pulso.escondeRep[k] != null) ? p.pulso.escondeRep[k] : p.pulso.esconde })); await dormir(p.pausaRep || .6); } if (p.pausa) await dormir(p.pausa); return r; }
    if (p.sil) { const reps = p.reps || 1; let r; for (let k = 0; k < reps; k++) { r = await ejSilencio(Object.assign({}, p.sil, { tag: p.sil.tag + (reps > 1 ? ' ' + (k + 1) : ''), bpm: (p.sil.bpmRep && p.sil.bpmRep[k]) || p.sil.bpm })); await dormir(p.pausaRep || .5); } return r; }
    if (p.puno != null) Puno.ver(!!p.puno);
    if (p.lleva) { const reps = p.reps || 1; let r; for (let k = 0; k < reps; k++) r = await ejLleva(Object.assign({}, p.lleva, { tag: p.lleva.tag + (reps > 1 ? ' ' + (k + 1) : '') })); return r; }
    if (p.libre) await ejLibre(p.libre);
    if (p.pausa) await dormir(p.pausa);
    if (p.quitaHoja) V.hoja(null);
    if (p.aviso === null) V.aviso(null);
  },
  async duoAntes(m) { for (const p of (m.antes || [])) await Fabrica.paso(p, m); },
  // lo que un paso deja anotado: «anota» (en el reto del niño), «cuenta» (aciertos acumulados) y «atajo» (saltar repeticiones más tarde)
  anota(p, r, R, cuentas) {
    if (!r) return;
    if (p.anota) { const v = p.anota.formato === '{ok}' ? !!r.ok : p.anota.formato.replace('{a}', r.aciertos).replace('{t}', r.total); const partes = p.anota.en.split('.'); if (partes.length > 1) { R[partes[0]] = R[partes[0]] || {}; R[partes[0]][partes[1]] = v; } else R[partes[0]] = v; }
    if (p.cuenta) { const k = cuentas[p.cuenta] = cuentas[p.cuenta] || [0, 0]; k[1]++; if (r.aciertos === r.total) k[0]++; }
    if (p.atajo === true) C.clase.atajo = !!r.ok; else if (p.atajo === 'todos') cuentas.atajo = cuentas.atajo === false ? false : !!r.ok;
  },
  async pasos(m, D) {
    Fabrica.dicho = {}; const R = m.reto ? (G.d.ninos[S_()].reto = { fecha: Dia.hoy() }) : {}, cuentas = {};
    for (const p of m.pasos) {
      const d = Fabrica.decide(p); if (d === 'corta') break; if (d === 'salta') continue;
      const r = await Fabrica.paso(p, D); if (r && r.ok === false && p.siFalla) await Fabrica.paso(p.siFalla, D);
      Fabrica.anota(p, r, R, cuentas); await Fabrica.elogio(p, r, D);
      if (p.si_ok && r && r.ok && !r.fuerzaMala) for (const q of p.si_ok) await Fabrica.paso(q, D); // celebración solo si salió todo
    }
    Object.keys(cuentas).forEach(k => { if (k === 'atajo') C.clase.atajo = cuentas.atajo; else R[k] = cuentas[k][0] + ' de ' + cuentas[k][1]; });
  },
  momento(m, D) {
    if (m.tipo === 'legado') { // andamio de la migración: llama al momento escrito en código (lecciones.js) hasta que se reescriba como datos
      const LEG = { mBienvenida, mRepaso, mLoNuevo, mVecinas, mEstrellita, mGuia, mPractica, mMozart, mCierre };
      if (!LEG[m.fn]) throw new Error('momento legado desconocido: ' + m.fn); return LEG[m.fn];
    }
    if (m.tipo === 'bienvenida') return mBienvenida;
    if (m.tipo === 'escena') { if (!ESCENAS[m.ref]) throw new Error('escena desconocida: ' + m.ref); return Object.assign(() => ESCENAS[m.ref](Object.assign({ titulo: m.nombre }, m)), { sinArpaDespues: !!m.sin_arpa_despues }); }
    if (m.tipo === 'pasos') return async () => { if (m.escena) ES(m.escena); await Fabrica.pasos(m, D); V.escribeFigura(null); };
    if (m.tipo === 'guia') return async () => {
      const n = S_(), id = Hojas.idDe(n, C.clase.tipo), t0 = T.vt; if (C.manos) C.manos.ult = null; ES({ fondo: 'rincon-dia', tira: 4, kb: false, bach: ['escribe', 'm', 'der'] });
      const vs = Array.isArray(m.voces) ? m.voces : (m.voces[n] || m.voces.sarah); /* cada niño puede tener sus voces de la hoja (sus bloques son otros) */ await bach(vs[0]); for (let i = 0; i < vs.length - 1; i++) { guiaVista(id, i); await decirBloque(vs[i + 1]); await esperaHoja(); }
      reg().lapiz = (reg().lapiz || 0) + (T.vt - t0); guiaQuita(); V.hoja(null); for (const q of (m.despues || [])) await Fabrica.paso(q, D); // pasos tras la hoja (L1: los dedos 1-2-3)
    };
    if (m.tipo === 'duo') return async () => { C.cierreDatos = null; C.duoDatos = m; C.clase.atajo = true; try { await mMozart(); } finally { C.duoDatos = null; } };
    if (m.tipo === 'cierre') return async () => { C.cierreDatos = m; await mCierre(); };
    throw new Error('tipo de momento desconocido: ' + m.tipo);
  },
  leccion(D) { return { nombre: D.nombre, l1like: true, datos: D, momentos: D.momentos.map(m => [m.nombre, Fabrica.momento(m, D)]) }; },
  registrar() { Object.keys(window.DATOS_CLASES || {}).forEach(id => { const D = window.DATOS_CLASES[id]; Fabrica.DATOS[D.tipo] = D; LECCIONES[D.tipo] = Fabrica.leccion(D); }); },
};
Fabrica.registrar();
