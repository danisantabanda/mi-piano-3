/* Lectura continua · ritmo: compases rítmicos por nivel. Un patrón es { p: [duraciones; negativas = silencio], lig: [índices que se ligan], n: nivel, t: etiquetas }.
   Para añadir un ritmo nuevo (bambuco, swing) basta con sumar unidades o compases enteros a las tablas. */
(function (raiz) {
  if (typeof module !== 'undefined' && module.exports) require('./niveles.js');
  const lc = raiz.CONS.lc;
  /* unidades: [duraciones, nivel, peso] */
  const U12 = [[[12], 1, 4], [[-12], 2, .8], [[6, 6], 3, 3], [[-6, 6], 5, .8], [[6, -6], 5, .5], [[6, 3, 3], 8, 1.2], [[3, 3, 6], 8, 1], [[3, 3, 3, 3], 8, 1], [[9, 3], 8, 1], [[4, 4, 4], 9, 2]];
  const U24 = [[[24], 1, 3], [[12, 12], 1, 3], [[12, -12], 2, 2], [[-12, 12], 3, .5], [[6, 6, 12], 3, 3], [[12, 6, 6], 3, 3], [[6, 6, 6, 6], 3, 1.6], [[18, 6], 4, 3], [[-6, 6, 12], 5, .9], [[12, -6, 6], 5, 1], [[6, -6, 12], 5, .4], [[6, 12, 6], 6, 3],
    [[12, 6, 3, 3], 8, 1.2], [[6, 3, 3, 12], 8, 1.5], [[3, 3, 6, 12], 8, 1.2], [[3, 3, 3, 3, 12], 8, 1.5], [[12, 3, 3, 3, 3], 8, 1], [[9, 3, 12], 8, 1.5], [[9, 3, 6, 6], 8, .8], [[6, 6, 6, 3, 3], 8, .8],
    [[4, 4, 4, 12], 9, 2], [[12, 4, 4, 4], 9, 2], [[4, 4, 4, 6, 6], 9, 1]];
  const U18 = [[[18], 7, 2.5], [[12, 6], 7, 3], [[6, 6, 6], 7, 3], [[6, 12], 7, .5], [[12, -6], 7, 1], [[-18], 7, .15], [[9, 3, 6], 8, 1.4], [[6, 6, 3, 3], 8, 1], [[6, 3, 3, 6], 8, .8]];
  const ENTEROS = {
    '4/4': [[[48], 1, .4], [[36, 12], 2, 1.2], [[12, 24, 12], 6, 1.4], [[6, 12, 6, 6, 12, 6], 6, .6, [2]], [[12, 6, 6, 12, 12], 6, .7, [2]], [[12, 12, 12, 12], 5, .5, [1]]],
    '3/4': [[[36], 1, .4], [[12, 24], 1, 1], [[24, 12], 1, 3], [[12, 12, 12], 1, 3], [[6, 6, 6, 6, 6, 6], 3, .8]],
    '2/4': [], '6/8': [[[36], 7, .4]]
  };
  const ej44 = c => c.join('/');
  function etiquetas(p, compas, lig) {
    const t = new Set(), pl = compas[1] === 8 ? 18 : 12; let q = 0;
    p.forEach(d => {
      const a = Math.abs(d);
      if (d < 0) t.add('silencio');
      else {
        if (a === 6) t.add('corchea'); if (a === 3) t.add('semicorchea'); if (a === 4) t.add('tresillo');
        if (pl === 12 && (a === 18 || a === 9 || (a === 36 && compas[0] === 4))) t.add('puntillo');
        if (pl === 12 && ((q % 12 && Math.floor(q / 12) !== Math.floor((q + a - 1) / 12)) || (compas[0] === 4 && q === 12 && a === 24))) t.add('sincopa');
      }
      q += a;
    });
    if (lig && lig.length) { t.add('ligadura'); q = 0; p.forEach((d, i) => { if (lig.includes(i) && q % 12) t.add('sincopa'); q += Math.abs(d); }); }
    if (pl === 18) t.add('compuesto');
    return t;
  }
  const memo = {};
  function patrones(compas) {
    const k = ej44(compas); if (memo[k]) return memo[k];
    const l = [], vistos = new Set();
    const mete = (p, n, w, lig = []) => {
      const id = p.join() + '|' + lig.join(); if (vistos.has(id) || p.every(d => d < 0)) return; vistos.add(id);
      for (let i = 1; i < p.length; i++) if (p[i] < 0 && p[i - 1] < 0) return; // un solo silencio seguido
      const t = etiquetas(p, compas, lig), sil = p.filter(d => d < 0).length;
      const cruza = compas[1] === 4; let peso = w * (sil > 1 ? .25 : 1) * (p[0] < 0 ? .4 : 1);
      if (cruza && new Set(p.map(Math.abs)).size > 3) peso *= .3;
      l.push({ p, lig, n, t, w: peso, ataques: p.filter(d => d > 0).length - lig.length });
    };
    (ENTEROS[k] || []).forEach(u => mete(...u));
    if (k === '4/4') U24.forEach(a => U24.forEach(b => mete(a[0].concat(b[0]), Math.max(a[1], b[1]), a[2] * b[2] * .3 * (a[0].join() === b[0].join() && a[0].length > 2 ? .5 : 1))));
    if (k === '3/4') U12.forEach(a => U24.forEach(b => { mete(a[0].concat(b[0]), Math.max(a[1], b[1]), a[2] * b[2] * .15); mete(b[0].concat(a[0]), Math.max(a[1], b[1]), a[2] * b[2] * .25); }));
    if (k === '2/4') U24.forEach(a => mete(a[0], a[1], a[2]));
    if (k === '2/4') U12.forEach(a => U12.forEach(b => mete(a[0].concat(b[0]), Math.max(a[1], b[1]), a[2] * b[2] * .15)));
    if (k === '6/8') U18.forEach(a => U18.forEach(b => mete(a[0].concat(b[0]), Math.max(a[1], b[1]), a[2] * b[2] * .3)));
    return (memo[k] = l);
  }
  const topeAtaques = (compas, densidad) => Math.ceil(lc.LIMITES.densidad[densidad] * lc.largoCompas(compas) / 12);
  const GUSTO = { // cuánto le gusta a cada carácter un patrón
    cantable: x => x.ataques <= 4 ? 1.5 : .7, danza: x => x.t.has('silencio') ? 1.2 : x.ataques >= 3 ? 1.4 : .8, marcha: x => x.t.has('puntillo') ? 2 : 1, vals: x => x.p[0] >= 24 || x.ataques === 3 ? 1.6 : 1,
    ritmico: x => x.ataques >= 4 ? 1.7 : .7, contrapunto: x => x.ataques >= 3 && x.ataques <= 5 ? 1.5 : .8
  };
  /* elige un compás: o = { compas, nivel, densidad, caracter, foco, evita: [patrones], minimo } */
  function elegir(R, o) {
    const tope = topeAtaques(o.compas, o.densidad), meta = Math.max(2, tope * .75), foco = (o.foco || '').replace('rit.', '');
    const nivel = foco === 'basico' ? 1 : o.nivel, min = Math.min(tope, o.minimo || 2);
    let l = patrones(o.compas).filter(x => x.n <= nivel && x.ataques >= min && x.ataques <= tope && !(o.evita || []).includes(x) && (o.compas[1] !== 8 || nivel >= 7));
    if (foco && l.some(x => x.t.has(foco))) l = l.filter(x => x.t.has(foco));
    if (foco === 'ligadura') l = l.filter(x => x.p[0] > 0 && x.p[x.p.length - 1] > 0);
    if (!l.length) l = patrones(o.compas).filter(x => x.n <= nivel && x.ataques <= tope && x.ataques);
    const g = GUSTO[o.caracter] || (() => 1);
    return R.pesado(l.map(x => [x, x.w * (x.n === nivel ? 4 : x.n >= nivel - 1 ? 1.8 : .7) * g(x) / (1 + Math.abs(x.ataques - meta) * .5)]));
  }
  const CADENCIAS = { // [patrón, nivel, peso]; la última nota siempre es larga
    '4/4': [[[48], 1, 1.4], [[24, 24], 1, 1], [[12, 12, 24], 1, 3], [[36, -12], 2, 1], [[24, -24], 2, .5], [[12, 12, 12, -12], 2, .7], [[6, 6, 12, 24], 3, 1.6], [[12, 6, 6, 24], 3, 1.2], [[18, 6, 24], 4, 2], [[9, 3, 12, 24], 8, .8], [[4, 4, 4, 12, 24], 9, 1]],
    '3/4': [[[36], 1, 2], [[12, 24], 1, 1.6], [[24, -12], 2, 1.4], [[6, 6, 24], 3, 1.6], [[18, 6, 12], 4, .7], [[4, 4, 4, 24], 9, 1]],
    '2/4': [[[24], 1, 2], [[12, 12], 1, 1], [[12, -12], 2, 1.2], [[6, 6, 12], 3, 2]],
    '6/8': [[[36], 7, 1.5], [[18, 18], 7, 1], [[12, 6, 18], 7, 1.5], [[6, 6, 6, 18], 7, 2], [[18, 12, -6], 7, 1]]
  };
  function cadencia(R, o) {
    const tope = topeAtaques(o.compas, o.densidad), foco = (o.foco || '').replace('rit.', ''), nivel = foco === 'basico' ? 1 : o.nivel;
    let l = CADENCIAS[ej44(o.compas)].filter(x => x[1] <= nivel && x[0].filter(d => d > 0).length <= tope);
    if (o.silencio === false) l = l.filter(x => x[0].every(d => d > 0));
    const con = l.filter(x => etiquetas(x[0], o.compas).has(foco)); if (foco && con.length && R() < .7) l = con;
    const c = R.pesado(l.map(x => [x, x[2]]));
    return { p: c[0], lig: [], n: c[1], t: etiquetas(c[0], o.compas), ataques: c[0].filter(d => d > 0).length };
  }
  const fuerte = (compas, qc) => qc === 0 || (compas[1] === 8 ? qc % 18 === 0 : compas[0] === 4 && qc === 24);
  /* momentos de ataque de un patrón */
  function ataques(p, lig = []) { const f = []; let q = 0; p.forEach((d, i) => { if (d > 0 && !lig.includes(i - 1)) f.push(q); q += Math.abs(d); }); return f; }
  /* una mano toca donde la otra se queda quieta */
  function huecos(ritmo, compas) {
    const u = lc.pulso(compas), at = ataques(ritmo.p, ritmo.lig), n = lc.largoCompas(compas) / u, p = [];
    for (let k = 0; k < n; k++) p.push(at.some(q => q >= k * u && q < (k + 1) * u) ? -u : u);
    if (p.every(d => d < 0)) p[0] = u;
    if (compas[0] === 4 && compas[1] === 4) for (const k of [2, 0]) if (p[k] < 0 && p[k + 1] < 0) p.splice(k, 2, -24);
    if (compas[0] === 3 && p[1] < 0 && p[2] < 0) p.splice(1, 2, -12, -12);
    return { p, lig: [], t: etiquetas(p, compas), ataques: p.filter(d => d > 0).length };
  }
  Object.assign(lc, { ritmo: { patrones, elegir, cadencia, ataques, huecos, fuerte, topeAtaques, etiquetas } });
  if (typeof module !== 'undefined' && module.exports) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
