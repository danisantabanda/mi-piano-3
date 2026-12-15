// ---------- La fábrica de clases: una clase = un archivo de datos (clase/datos/*.json) ----------
// build-clase.js mete los JSON en window.DATOS_CLASES; aquí cada «momento» del JSON se compila a una función
// que reutiliza las piezas del motor (bach, ej, clave, ES, guiaVista, mMozart, mCierre…). Tipos de momento:
//   bienvenida · pasos (voz, demo, ej, sost, brazos, tic, aviso, pausa) · guia · duo · cierre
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
      if (dur >= seg(x.b) * .75) hecho = true; else { R.fallos++; intentos++; V.aviso('Un poquito más largo: cuenta dos tics con Tic'); await bach('b-gen-040'); V.kb.pista([x.n], true); }
    }
    if (hecho) { R.aciertos++; V.kb.pista([]); await dormir(.35); } else { await dormir(.4); }
    R.intentos += 1;
  }
  C.arr.sostSeg = 0; Quieto.parar(); V.kb.pista([]); V.aviso(null); R.ok = R.aciertos >= Math.ceil(N * .75);
  (reg().medido = reg().medido || []).push({ tag: R.tag, modo: R.modo, ok: R.ok, aciertos: R.aciertos, total: R.total, intentos: R.intentos, fallos: R.fallos, demos: 0 });
  lg('ej', R);
  return R;
}

const Fabrica = {
  DATOS: {},
  // convierte las notas de un paso: 64 | 'MI' | { n, b }
  nota(x) { return typeof x === 'number' ? { n: x, b: 1 } : { n: x.n, b: x.b || 1 }; },
  async paso(p, D) {
    if (p.escena) ES(p.escena);
    if (p.voz) { if (p.pausaAntes) await dormir(p.pausaAntes); if (p.texto) V.aviso(p.texto); await bach(p.voz); }
    if (p.tic) { try { V.tic(p.tic.pose, p.tic.x, p.tic.y, p.tic.esc); } catch (e) { } }
    if (p.moz) await moz(p.moz);
    if (p.brazos) await dormir(p.brazos); // gesto con el cuerpo: Bach lo pide con voz y se espera sin medir
    if (p.demo) await clave(p.demo.notas, { bpm: p.demo.bpm || 60, tic: !!p.demo.tic, paso: p.demo.paso });
    if (p.demoLargo) { const b = 60 / p.demoLargo; T.enAudio(T.vt + .15, at => A.clave(60, at, 2 * b * .95, .85)); T.en(.15, () => V.kb.pista([60], true)); await dormir(2 * b + .5); V.kb.pista([]); }
    if (p.hojaHtml === 'figuras') V.hoja('<div style="width:300px;height:230px;margin:10px auto;display:flex;gap:46px;justify-content:center;align-items:flex-end"><div style="text-align:center"><svg viewBox="0 0 60 80" style="height:130px"><ellipse cx="22" cy="62" rx="16" ry="11" fill="#1b1626" transform="rotate(-20 22 62)"/><line x1="37" y1="58" x2="37" y2="8" stroke="#1b1626" stroke-width="4"/></svg><div style="font:700 30px Andika,sans-serif">tan</div></div><div style="text-align:center"><svg viewBox="0 0 60 80" style="height:130px"><ellipse cx="22" cy="62" rx="16" ry="11" fill="#fffdf3" stroke="#1b1626" stroke-width="4" transform="rotate(-20 22 62)"/><line x1="37" y1="58" x2="37" y2="8" stroke="#1b1626" stroke-width="4"/></svg><div style="font:700 30px Andika,sans-serif">taaan</div></div></div>', { w: 360, h: 270, top: 110, left: '28%' });
    if (p.sost) { const reps = p.reps || 1; let r; for (let k = 0; k < reps; k++) { r = await ejSost({ tag: p.sost.tag + (reps > 1 ? ' ' + (k + 1) : ''), bpm: p.sost.bpm, notas: p.sost.notas.map(Fabrica.nota), espMax: p.sost.espMax }); } return r; }
    if (p.ej) {
      const reps = p.reps || 1; let r;
      for (let k = 0; k < reps; k++) { r = await ej(Object.assign({ diag: false }, p.ej, { tag: p.ej.tag + (reps > 1 ? ' ' + (k + 1) : '') })); if (p.demoCada && k < reps - 1) await clave(p.ej.notas.map(x => typeof x === 'number' ? x : x[0]), { bpm: p.ej.bpm || 66 }); }
      return r;
    }
    if (p.pausa) await dormir(p.pausa);
    if (p.quitaHoja) V.hoja(null);
    if (p.aviso === null) V.aviso(null);
  },
  async duoAntes(m) { for (const p of (m.antes || [])) await Fabrica.paso(p, m); },
  async pasos(m, D) { for (const p of m.pasos) { const r = await Fabrica.paso(p, D); if (r && r.ok === false && p.siFalla) await Fabrica.paso(p.siFalla, D); } },
  momento(m, D) {
    if (m.tipo === 'bienvenida') return mBienvenida;
    if (m.tipo === 'pasos') return async () => { if (m.escena) ES(m.escena); await Fabrica.pasos(m, D); };
    if (m.tipo === 'guia') return async () => {
      const n = S_(), id = Hojas.idDe(n, C.clase.tipo), t0 = T.vt; if (C.manos) C.manos.ult = null; ES({ fondo: 'rincon-dia', tira: 4, kb: false, bach: ['escribe', 'm', 'der'] });
      await bach(m.voces[0]); for (let i = 0; i < m.voces.length - 1; i++) { guiaVista(id, i); await decirBloque(m.voces[i + 1]); await esperaHoja(); }
      reg().lapiz = (reg().lapiz || 0) + (T.vt - t0); guiaQuita(); V.hoja(null);
    };
    if (m.tipo === 'duo') return async () => { C.cierreDatos = null; C.duoDatos = m; C.clase.atajo = true; try { await mMozart(); } finally { C.duoDatos = null; } };
    if (m.tipo === 'cierre') return async () => { C.cierreDatos = m; await mCierre(); };
    throw new Error('tipo de momento desconocido: ' + m.tipo);
  },
  leccion(D) { return { nombre: D.nombre, l1like: true, datos: D, momentos: D.momentos.map(m => [m.nombre, Fabrica.momento(m, D)]) }; },
  registrar() { Object.keys(window.DATOS_CLASES || {}).forEach(id => { const D = window.DATOS_CLASES[id]; Fabrica.DATOS[D.tipo] = D; LECCIONES[D.tipo] = Fabrica.leccion(D); }); },
};
Fabrica.registrar();
