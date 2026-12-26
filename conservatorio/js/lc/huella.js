/* Lectura continua · huella: para no repetir ejercicios ni presentar casi-copias.
   huella(ej) = { exacta: texto corto (iguales = mismo ejercicio), contorno, ritmo }. Se puede guardar y comparar con parecido(). */
(function (raiz) {
  if (typeof module !== 'undefined' && module.exports) require('./nucleo.js');
  const lc = raiz.CONS.lc;
  function resumen(s) { // dos FNV de 32 bits
    let a = 2166136261, b = 5381; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = (Math.imul(b, 33) ^ c) >>> 0; }
    return (a >>> 0).toString(36) + b.toString(36);
  }
  function huella(ej) {
    const manos = ej.voces.map((v, iv) => ({ iv, mano: v.mano, l: [] })), notas = lc.notasDe(ej);
    notas.forEach(n => { const l = manos[n.voz].l, u = l[l.length - 1], d = lc.leerNota(n.nota).dia; if (u && u.q === n.q) u.dia = n.mano === 'i' ? Math.min(u.dia, d) : Math.max(u.dia, d); else l.push({ q: n.q, d: n.d, dia: d }); });
    const lineas = manos.filter(m => m.l.length);
    return {
      exacta: resumen(ej.compas.join('/') + ';' + ej.armadura + ';' + notas.map(n => n.mano + n.q + ':' + n.d + n.nota).join(' ')),
      contorno: lineas.map(m => m.mano + ':' + m.l.slice(1).map((x, i) => x.dia - m.l[i].dia).join(',')).join('|'),
      ritmo: ej.compas.join('/') + '=' + lineas.map(m => m.mano + ':' + m.l.map((x, i) => x.d + (m.l[i + 1] && m.l[i + 1].q > x.q + x.d ? 's' : '')).join(',')).join('|')
    };
  }
  function semejanza(a, b) { // 1 - distancia de edición relativa
    const n = a.length, m = b.length; if (!n && !m) return 1; if (!n || !m) return 0;
    let fila = Array.from({ length: m + 1 }, (_, j) => j);
    for (let i = 1; i <= n; i++) { const s = [i]; for (let j = 1; j <= m; j++) s[j] = Math.min(fila[j] + 1, s[j - 1] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); fila = s; }
    return 1 - fila[m] / Math.max(n, m);
  }
  const partes = s => s.split('|').map(x => x.slice(x.indexOf(':') + 1).split(',').filter(Boolean));
  function lineasParecidas(a, b) {
    const x = partes(a), y = partes(b), peso = l => l.length + 1; let t = 0, s = 0;
    for (let i = 0; i < Math.max(x.length, y.length); i++) { const p = x[i] || [], q = y[i] || [], w = Math.max(peso(p), peso(q)); t += w; s += w * semejanza(p, q); }
    return s / t;
  }
  /* acepta ejercicios o huellas. Una transposición da > .9; a partir de .85 conviene tratarlo como casi-copia */
  function parecido(a, b) {
    const x = a.voces ? huella(a) : a, y = b.voces ? huella(b) : b;
    if (x.exacta === y.exacta) return 1;
    const [ca, ra] = x.ritmo.split('='), [cb, rb] = y.ritmo.split('=');
    return Math.min(.99, .65 * lineasParecidas(x.contorno, y.contorno) + .35 * lineasParecidas(ra, rb) * (ca === cb ? 1 : .7));
  }
  Object.assign(lc, { huella, parecido });
  if (typeof module !== 'undefined' && module.exports) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
