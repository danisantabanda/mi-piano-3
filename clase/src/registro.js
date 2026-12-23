// Registro de notas tocadas y logradas · formato único v1 (equipo/estudios/registro-de-notas.md).
// Una fila por intento de ejercicio: notas [p, pedida, tocada, ms, desfase, res, luz, dur, fuerza].
// No depende de nada del motor salvo para el contexto (Registro.ctx): las escenas sueltas pueden copiar este archivo tal cual.
const Registro = (() => {
  const LLAVE = 'mi-piano-registro-v1', DIAS_90 = 90 * 864e5;
  const abiertas = new Set();
  const reloj = () => (typeof T !== 'undefined' ? T.vt * 1000 : performance.now());
  const hoy = () => (typeof Dia !== 'undefined' ? Dia.hoy() : new Date().toISOString().slice(0, 10));
  const azar = () => Math.random().toString(36).slice(2, 6);
  const vacio = () => ({ v: 1, disp: azar(), filas: [], resumen: {} });
  const leer = () => { try { const d = JSON.parse(localStorage.getItem(LLAVE)); if (d && d.v === 1) return d; } catch (e) { } return vacio(); };
  const escribir = d => { try { localStorage.setItem(LLAVE, JSON.stringify(d)); } catch (e) { } };
  const NOMBRES = ['DO', 'DO#', 'RE', 'RE#', 'MI', 'FA', 'FA#', 'SOL', 'SOL#', 'LA', 'LA#', 'SI'];

  // ¿la tocada cumple lo pedido? (MIDI, o «cualquier:DO», «zona:grave», «grupo:2»…; las de duración y fuerza las decide quien pide, con op.ok)
  function casa(p, n) {
    if (typeof p === 'number') return p === n;
    const [k, v] = String(p).split(':');
    if (k === 'cualquier') return NOMBRES[n % 12] === v;
    if (k === 'zona') return v === 'grave' ? n < 60 : n >= 72;
    if (k === 'grupo') return v === '2' ? [1, 3].includes(n % 12) : [6, 8, 10].includes(n % 12);
    return false;
  }

  // ¿quién, en qué clase y en qué escena? null = no se registra (demo, papá en modo prueba o recorrido)
  function ctx() {
    if (typeof C === 'undefined' || !C.clase) return {};
    if (C.clase.prueba || (typeof G !== 'undefined' && (G.demo || G.efimero))) return null;
    const L = typeof LECCIONES !== 'undefined' && LECCIONES[C.clase.tipo], id = L && L.datos ? L.datos.id : C.clase.tipo;
    const m = /^u(\d+)-[lp](\d+)$/.exec(id || '');
    return { nino: C.clase.nino, clase: id, escena: (m ? +m[1] + '.' + +m[2] : id) + '.' + ((C.clase.idx || 0) + 1) };
  }

  function guardarFila(f) {
    if (!f.notas.length && !f.aporreos) return;
    const d = leer(), i = d.filas.findIndex(x => x.id === f.id);
    if (i >= 0) d.filas[i] = f; else d.filas.push(f);
    compactar(d); escribir(d);
  }

  const MUDA = { nota() { }, suelta() { }, omitida() { }, silencio() { }, ayuda() { }, aporreo() { }, cerrar() { } };

  function abrir(op) {
    const c = ctx(); if (!c) return MUDA;
    const t = Date.now(), t0 = reloj(), disp = leer().disp;
    const fila = Object.assign({ id: disp + '-' + t + '-' + azar(), nino: null, clase: null, escena: null, ej: '', tipo: 'melodia', hab: '', fecha: hoy(), t, intento: 1, guia: 'tecla', ayuda: 0, aporreos: 0, fin: 'cortado', notas: [], lograda: null, criterio: null }, c);
    for (const k of ['nino', 'clase', 'escena', 'ej', 'tipo', 'hab', 'guia', 'intento']) if (op && op[k] != null) fila[k] = op[k];
    let p = 0, pend = null, hueco = null; // pend: el último pedido sigue sin resolverse (se falló)
    const pedido = pedida => { if (!(pend != null && pend === String(pedida))) p++; return p; };
    const cierraHueco = () => { if (hueco) { if (!hueco.sono) fila.notas.push([hueco.p, 'silencio', null, hueco.ms, null, 'ok', 0, null, null]); hueco = null; } };
    const h = {
      fila,
      nota(pedida, tocada, o) {
        o = o || {}; const ms = Math.round(reloj() - t0), fz = o.fuerza != null ? o.fuerza : null, luz = o.luz ? 1 : 0, des = o.desfase != null ? Math.round(o.desfase) : null;
        if (hueco) { if (!hueco.sono) { fila.notas.push([hueco.p, 'silencio', tocada, ms, null, 'mal', 0, null, fz]); hueco.sono = true; } return; }
        if (pedida == null) { fila.notas.push([++p, null, tocada, ms, des, 'extra', luz, null, fz]); pend = null; return; }
        const bien = o.ok != null ? o.ok : casa(pedida, tocada);
        fila.notas.push([pedido(pedida), pedida, tocada, ms, des, bien ? 'ok' : 'mal', luz, null, fz]);
        pend = bien || o.avanza ? null : String(pedida); // avanza: la app sigue aunque haya fallado → lo siguiente es un pedido nuevo
      },
      suelta(tocada) {
        for (let i = fila.notas.length - 1; i >= 0; i--) { const n = fila.notas[i]; if (n[2] === tocada && n[7] == null) { n[7] = Math.max(0, Math.round(reloj() - t0 - n[3])); if (!abiertas.has(h)) guardarFila(fila); return; } }
      },
      omitida(pedida) { cierraHueco(); fila.notas.push([pedido(pedida), pedida, null, Math.round(reloj() - t0), null, 'omitida', 0, null, null]); pend = null; },
      silencio() { cierraHueco(); hueco = { p: ++p, ms: Math.round(reloj() - t0), sono: false }; pend = null; },
      ayuda(n) { fila.ayuda = Math.max(fila.ayuda, n); },
      aporreo() { fila.aporreos++; },
      cerrar(fin) { if (!abiertas.has(h)) return; cierraHueco(); fila.fin = fin || 'completo'; abiertas.delete(h); guardarFila(fila); Registro.ultima = h; },
    };
    abiertas.add(h);
    return h;
  }

  // la tecla que se suelta completa su duración (también en la fila recién cerrada)
  function suelta(n) { for (const h of abiertas) h.suelta(n); if (Registro.ultima) Registro.ultima.suelta(n); }
  function guardarAbiertas() { for (const h of abiertas) guardarFila(h.fila); }
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) guardarAbiertas(); });

  // ---------- lo que se calcula (criterio prog-1: solo las «solas» prueban una nota) ----------
  const SOLAS = ['voz', 'casita', 'partitura'];
  const columna = (f, n) => n[6] || f.guia === 'tecla' ? 'conLuz' : f.guia === 'eco' ? 'eco' : SOLAS.includes(f.guia) ? 'solas' : 'conLuz';
  const nuevaDia = () => ({ tocadas: 0, solas: 0, solasOk: 0, eco: 0, ecoOk: 0, conLuz: 0, ayudadas: 0, frio: null });

  // qué nota prueba un pedido: la MIDI, o «cualquier:DO» (cuenta como DO, 60). Lo demás («cualquier», zonas, grupos) no prueba ninguna
  const prueba = p => typeof p === 'number' ? p : /^cualquier:/.test(p) && NOMBRES.includes(p.slice(10)) ? 60 + NOMBRES.indexOf(p.slice(10)) : null;

  // suma las filas por niño, nota y día: { "david|60|2026-12-23": {…} }
  function porDia(filas) {
    const R = {}, vistos = new Set();
    for (const f of filas.slice().sort((a, b) => a.t - b.t)) {
      if (f.fin === 'saltado') continue;
      for (const n of f.notas) {
        const [p, pedida, tocada, , , res, luz] = n, probada = pedida == null ? null : prueba(pedida), nota = probada != null ? probada : tocada;
        if (nota == null) continue;
        const k = f.nino + '|' + nota + '|' + f.fecha, d = R[k] || (R[k] = nuevaDia());
        if (tocada != null) { d.tocadas++; if (f.ayuda > 0) d.ayudadas++; }
        const primero = !vistos.has(f.id + '|' + p); vistos.add(f.id + '|' + p);
        if (probada == null || res === 'omitida') continue;
        const col = columna(f, n);
        if (col === 'conLuz') { d.conLuz++; if (d.frio == null) d.frio = 'visto'; continue; } // ya la vio con luz: hoy no hay pedido en frío
        if (!primero || f.intento > 1 || f.ayuda > 0) continue;
        if (col === 'eco') { d.eco++; if (res === 'ok') d.ecoOk++; if (d.frio == null) d.frio = 'visto'; }
        else { d.solas++; if (res === 'ok') d.solasOk++; if (d.frio == null) d.frio = res === 'ok' && !luz ? 'ok' : 'mal'; }
      }
    }
    return R;
  }

  // filas de más de 90 días → resumen["nino|clase|disp"] por nota y día
  function compactar(d) {
    const limite = Date.now() - DIAS_90, viejas = d.filas.filter(f => f.t < limite);
    if (!viejas.length) return;
    for (const f of viejas) {
      const llave = f.nino + '|' + f.clase + '|' + d.disp, r = d.resumen[llave] || (d.resumen[llave] = {});
      for (const [k, v] of Object.entries(porDia([f]))) { const [, nota, fecha] = k.split('|'); sumaDia(r, nota + '|' + fecha, v); }
    }
    d.filas = d.filas.filter(f => f.t >= limite);
  }
  function sumaDia(r, k, v) {
    const a = r[k]; if (!a) { r[k] = Object.assign({}, v); return; }
    for (const c in v) if (c !== 'frio') a[c] += v[c];
    if (a.frio == null) a.frio = v.frio;
  }

  function dias(d, nino) {
    const R = {};
    for (const [k, v] of Object.entries(porDia(d.filas.filter(f => f.nino === nino)))) { const [, nota, fecha] = k.split('|'); sumaDia(R, nota + '|' + fecha, v); }
    for (const [llave, r] of Object.entries(d.resumen)) if (llave.split('|')[0] === nino) for (const [k, v] of Object.entries(r)) sumaDia(R, k, v);
    return R;
  }

  // lograda un día: ≥4 pedidos solos y ≥80 %. Dominada: lograda 2 días distintos y el segundo acierta en frío.
  function perfil(nino) {
    const R = dias(leer(), nino), porNota = {}, conocidas = [], flojas = [];
    for (const k of Object.keys(R).sort((a, b) => (a.split('|')[1] < b.split('|')[1] ? -1 : 1))) {
      const [nota, fecha] = k.split('|'), v = R[k];
      const x = porNota[nota] || (porNota[nota] = { tocadas: 0, solas: 0, solasOk: 0, eco: 0, conLuz: 0, ultima: null, diasLograda: 0, frio: null, dominada: false, enFrioMal: 0 });
      for (const c of ['tocadas', 'solas', 'solasOk', 'eco', 'conLuz']) x[c] += v[c];
      x.ultima = fecha; if (v.frio === 'ok' || v.frio === 'mal') x.frio = v.frio;
      if (v.solas >= 4 && v.solasOk >= .8 * v.solas) { x.diasLograda++; if (x.diasLograda >= 2 && v.frio === 'ok') x.dominada = true; }
      if (x.dominada) { x.enFrioMal = v.frio === 'mal' ? x.enFrioMal + 1 : v.frio === 'ok' ? 0 : x.enFrioMal; if (x.enFrioMal >= 2) { x.dominada = false; x.diasLograda = 0; } }
      x.ult = { solas: v.solas, ok: v.solasOk };
    }
    for (const [nota, x] of Object.entries(porNota)) {
      if (x.dominada) conocidas.push(+nota);
      else if (x.ult && x.ult.solas && x.ult.ok < .8 * x.ult.solas) flojas.push([x.ult.ok / x.ult.solas, +nota]);
    }
    return { porNota, conocidas, aReforzar: flojas.sort((a, b) => a[0] - b[0]).slice(0, 2).map(f => f[1]) };
  }

  // «Para avanzar» (progresion-musical.md §2.5 y §3): el criterio va en los datos de la clase (para_avanzar);
  // {ej:[…], aciertos:N} = la mejor de esas vueltas tiene ≥N notas acertadas (res ok, con o sin luz; aporrear no basta) · {ejercicios:N} = tocó algo en ≥N ejercicios. Sin criterio, basta terminarla.
  function cumple(nino, clase, crit) {
    if (!crit) return true;
    const filas = leer().filas.filter(f => f.nino === nino && f.clase === clase && f.fin !== 'saltado');
    const tocadas = f => f.notas.filter(n => n[2] != null).length;
    if (crit.aciertos) return filas.some(f => (!crit.ej || crit.ej.includes(f.ej)) && f.notas.filter(n => n[5] === 'ok').length >= crit.aciertos);
    if (crit.ejercicios) return new Set(filas.filter(tocadas).map(f => f.ej)).size >= crit.ejercicios;
    return true;
  }
  // cumple el criterio, o ya la terminó en 3 días distintos (la primera y 2 repeticiones; dos veces el mismo día cuentan una)
  const puedeAvanzar = (nino, clase, crit, fechas) => new Set(fechas || []).size >= 3 || cumple(nino, clase, crit);

  // «Esta semana»: los últimos 7 días, por niño
  function semana(nino) {
    const R = dias(leer(), nino), desde = new Date(Date.parse(hoy()) - 6 * 864e5).toISOString().slice(0, 10);
    const s = { tocadas: 0, solas: 0, solasOk: 0, ayudadas: 0, nuevas: [], aReforzar: perfil(nino).aReforzar }, antes = new Set(), ahora = new Set();
    for (const [k, v] of Object.entries(R)) {
      const [nota, fecha] = k.split('|');
      if (fecha < desde) { if (v.solasOk) antes.add(+nota); continue; }
      s.tocadas += v.tocadas; s.solas += v.solas; s.solasOk += v.solasOk; s.ayudadas += v.ayudadas; if (v.solasOk) ahora.add(+nota);
    }
    s.nuevas = [...ahora].filter(n => !antes.has(n)).sort((a, b) => a - b);
    return s;
  }

  // Guardar copia / Unir copia: unir = filas por id y resúmenes por llave; repetir no duplica
  const copia = () => leer();
  function unir(otra) {
    if (!otra || otra.v !== 1 || !Array.isArray(otra.filas)) throw new Error('no es una copia del registro');
    const d = leer(), hay = new Set(d.filas.map(f => f.id)); let nuevas = 0;
    for (const f of otra.filas) if (f && f.id && Array.isArray(f.notas) && !hay.has(f.id)) { d.filas.push(f); hay.add(f.id); nuevas++; }
    for (const [k, r] of Object.entries(otra.resumen || {})) if (!d.resumen[k]) d.resumen[k] = r;
    escribir(d); return nuevas;
  }

  return { LLAVE, abrir, suelta, guardarAbiertas, perfil, puedeAvanzar, semana, copia, unir, casa, leer, ultima: null };
})();
if (typeof module !== 'undefined') module.exports = Registro;
