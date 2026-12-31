/* Lectura continua · melodía: formas, motivos y su desarrollo (repetición, secuencia, inversión, variación, cadencia).
   Un motivo es un dibujo de pasos sobre un ritmo. La frase se arma compás a compás buscando el mejor encadenamiento. */
(function (raiz) {
  if (typeof module !== 'undefined' && module.exports) require('./armonia.js');
  const lc = raiz.CONS.lc, { mod7, nombreMidi } = lc.armonia;
  /* compases: letra = motivo; + secuencia; i inversión; ' final variado; =n repite el compás n; O cadencia abierta; C cadencia final */
  const F4 = [['a a+ b C', 3], ['a b a C', 3], ['a a+ a+ C', 3], ['a ai a C', 2], ["a a' b C", 2], ['a b ai C', 2.5], ["a b a' C", 2], ['a a b C', 1.2], ['a b b+ C', 2]];
  const F8 = [['=0 =1 b C', 2], ['=0 a+ a+ C', 2.5], ['ai b ai C', 2.5], ['b b+ a C', 2], ['=0 ai b C', 2.5], ['c c+ a C', 2.5], ["=0 =1 a' C", 1.5]];
  const F6 = [['a b O =0 a+ C', 2], ['a a+ O ai b C', 2], ['a b O ai bi C', 1.5], ["a a' b b+ a C", 1.5]];
  const B4 = [['c c+ c O', 2], ['ai bi ai O', 2], ['b b+ ai O', 2], ['c ci c+ O', 1.5]];
  const A4 = [["=0 =1 a' C", 1], ['=0 a+ b C', 2], ['=0 a+ a+ C', 1.5]];
  function forma(R, n, { secuencia, giros } = {}) {
    const f4 = () => secuencia ? R.de(['a a+ a+ C', 'a a+ a+ C', 'a a+ b C']) : giros ? 'a b a C' : R.pesado(F4);
    let t;
    if (n === 4) t = f4();
    else if (n === 6) t = secuencia ? 'a a+ a+ b b+ C' : R.pesado(F6);
    else {
      const p1 = f4().replace('C', 'O'), p2 = () => secuencia ? '=0 a+ a+ C' : R.pesado(F8), partes = [p1];
      if (n === 8) partes.push(p2());
      else if (n === 12) partes.push(R.pesado(B4), R.pesado(A4));
      else if (n === 16) partes.push(p2(), R.pesado(B4), R.pesado(A4));
      else partes.push(p2(), R.pesado(B4), 'b b+ a O', '=0 =1 =2 O', R.pesado(A4));
      t = partes.join(' ');
    }
    const fr = n === 6 ? 3 : 4;
    return t.split(' ').map((s, i) => s[0] === '=' ? { copia: Number(s.slice(1)), inicio: i % fr === 0 } : s === 'O' || s === 'C' ? { cad: s, inicio: false } : { m: s[0], op: s[1] || '', inicio: i % fr === 0 });
  }

  const TAM = [.16, .62, .24, .12, .1, .09, .02, .08];
  /* dibujo de n notas: lista de n-1 intervalos en grados */
  function contorno(R, n, { salto, ancho, foco, caracter, ligadas = [] }) {
    const peso = TAM.slice(0, Math.min(salto, ancho - 1) + 1); if (salto >= 2) peso[Math.min(salto, ancho - 1)] *= 1.7;
    if (caracter === 'ritmico') peso[0] *= 2.5; if (caracter === 'cantable') peso[1] *= 1.3;
    const quiere = { 'int.repetida': [0], 'int.2': [1], 'int.3': [2], 'int.salto': [3, 4], 'int.grande': [5, 7], 'patron.escala': [1] }[foco];
    if (quiere) quiere.forEach(k => { if (peso[k]) peso[k] = foco === 'patron.escala' ? 6 : 1.1; });
    const gordo = foco === 'int.grande' || foco === 'int.salto';
    const tope = Math.max(1, Math.min(ancho - 1, gordo ? 7 : ancho <= 3 ? R.de([1, 2, 2]) : R.de([2, 3, 4, ancho - 1])));
    for (let v = 0; v < 40; v++) {
      const l = []; let dir = R() < .5 ? 1 : -1, pos = 0, lo = 0, hi = 0, bien = true, saltos = 0;
      for (let i = 0; i < n - 1; i++) {
        if (ligadas.includes(i)) { l.push(0); continue; }
        const ant = l[l.length - 1] || 0;
        if (Math.abs(ant) >= 3 && R() < .92) dir = -Math.sign(ant); else if (R() > (foco === 'patron.escala' ? .93 : .64)) dir = -dir;
        let p = peso.map((w, k) => [k, Math.abs(ant) >= 3 && !gordo ? (k <= 2 ? w : 0) : w]);
        if (saltos >= (gordo ? 3 : 1)) p = p.map(([k, w]) => [k, k >= 3 ? 0 : w]);
        const k = R.pesado(p); if (k >= 3) saltos++;
        l.push(k * dir || 0); pos += k * dir; lo = Math.min(lo, pos); hi = Math.max(hi, pos);
      }
      if (hi - lo > tope) bien = false;
      if (n > 2 && !quiere && l.every(x => !x)) bien = false;
      for (let i = 2; i < l.length; i++) if (l[i] && l[i] === -l[i - 1] && l[i] === l[i - 2]) bien = false; // trino
      for (let i = 1; i < l.length; i++) if (!l[i] && !l[i - 1] && foco !== 'int.repetida' && caracter !== 'ritmico') bien = false;
      if (bien) return l;
    }
    return Array.from({ length: n - 1 }, (_, i) => ligadas.includes(i) ? 0 : i % 2 ? -1 : 1);
  }

  /* o = { forma, ritmos: {a,b,c,O,C}, T: tonalidad, vent: [ [lo,hi] por compás ], manoDe: ['d'|'i'], salto, plan: [raíz por compás], compas, foco, caracter, ligar: Set de compases que empiezan ligados, final: 'C'|'O', pesoAcorde }
     Devuelve { filas: [ { ritmo, notas: [dia por ataque escrito] } ], costo } o null */
  function componer(R, o) {
    const T = o.T, F = o.forma, ancho = o.vent[0][1] - o.vent[0][0] + 1;
    const semis = (a, b) => Math.abs(nombreMidi(T, a) - nombreMidi(T, b));
    const malPaso = (a, b) => { const g = Math.abs(a - b), s = semis(a, b); return g > o.salto || (g >= 3 && (s % 12 === 6 || s === 11)); };
    const motivo = {}, sonadas = r => r.p.filter(d => d > 0).length;
    const ligadasDe = r => { const f = []; let k = 0; r.p.forEach((d, i) => { if (d > 0) { if (r.lig.includes(i)) f.push(k); k++; } }); return f; };
    ['a', 'b', 'c'].forEach(k => {
      const r = o.ritmos[k], n = sonadas(r), lig = ligadasDe(r), base = contorno(R, n, { salto: o.salto, ancho, foco: o.foco, caracter: o.caracter, ligadas: lig });
      const inv = base.map(x => -x || 0), va = base.slice(); if (va.length) { const j = va.length - 1; if (!lig.includes(j)) va[j] = va[j] === 1 ? -1 : va[j] === -1 ? (o.salto > 1 && R() < .4 ? 2 : 1) : Math.sign(va[j]) || R.de([1, -1]); }
      motivo[k] = { '': base, '+': base, i: inv, "'": va };
    });
    const qFuerte = r => { const f = []; let q = 0; r.p.forEach(d => { if (d > 0) f.push(q === 0 ? 1 : lc.ritmo.fuerte(o.compas, q) ? .5 : 0); q += Math.abs(d); }); return f; };
    const pa = o.pesoAcorde || 1;
    const esAc = (d, c) => { const g = mod7(d - o.plan[c]); return g === 0 || g === 2 || g === 4; };
    const tonicas = c => { const l = []; for (let d = o.vent[c][0]; d <= o.vent[c][1]; d++) if (mod7(d - T.tonica) === 0) l.push(d); return l; };

    function colas(c, tipo, r) { // cadencias: se escriben de atrás hacia adelante
      const n = sonadas(r), [lo, hi] = o.vent[c], fin = [];
      let metas = tipo === 'C' ? tonicas(c) : []; if (!metas.length) { const pref = [4, 1, 2, 6]; for (let d = lo; d <= hi; d++) if (pref.includes(mod7(d - T.tonica))) metas.push(d); }
      if (!metas.length) for (let d = lo; d <= hi; d++) metas.push(d);
      const vistos = new Set();
      for (let v = 0; v < 12 && fin.length < 9; v++) {
        const l = [R.de(metas)]; let dir = R() < .6 ? 1 : -1, ok = true;
        while (l.length < n) {
          const s = o.salto >= 2 && R() < .18 ? 2 : (l.length > 1 && R() < .12) ? 0 : 1; if (l.length > 1 && R() < .3) dir = -dir;
          let d = l[0] + dir * s; if (d < lo || d > hi) { dir = -dir; d = l[0] + dir * s; } if (d < lo || d > hi) { ok = false; break; } l.unshift(d);
        }
        if (!ok || vistos.has(l.join())) continue; vistos.add(l.join());
        let c0 = 0; for (let i = 2; i < n; i++) if (l[i] === l[i - 2] && i > 2 && l[i - 1] === l[i - 3]) c0 += 1.5;
        if (tipo === 'O') c0 += mod7(l[n - 1] - T.tonica) === 4 ? 0 : .3; if (n > 1 && l[n - 1] === l[n - 2]) c0 += 1;
        fin.push({ l, c: c0 });
      }
      return fin;
    }

    let haz = [{ filas: [], c: 0 }];
    for (let c = 0; c < F.length; c++) {
      const f = F[c], [lo, hi] = o.vent[c], sig = [];
      const r0 = f.cad ? o.ritmos[f.cad === 'C' && c === F.length - 1 ? 'C' : 'O'] : f.m ? o.ritmos[f.m] : null;
      const tail = f.cad ? colas(c, c === F.length - 1 ? o.final : f.cad, r0) : null;
      let ref = -1; if (f.m) for (let k = c - 1; k >= 0; k--) if (F[k].m === f.m && F[k].op !== 'i' && F[k].op !== "'") { ref = k; break; }
      for (const h of haz) {
        const op = [];
        if (f.copia !== undefined) { const v = h.filas[f.copia], dz = lo - o.vent[f.copia][0]; op.push({ l: v.notas.map(d => d + dz), c: 0, r: v.ritmo }); }
        else if (tail) tail.forEach(t => op.push({ l: t.l, c: t.c, r: r0 }));
        else {
          const cont = motivo[f.m][f.op];
          for (let s = lo; s <= hi; s++) {
            const l = [s]; for (const i of cont) l.push(l[l.length - 1] + i); if (l.some(d => d < lo || d > hi)) continue;
            let k = 0;
            if (ref >= 0) { const dr = (s - lo) - (h.filas[ref].notas[0] - o.vent[ref][0]), a = Math.abs(dr); if (f.op === '+') k += a === 0 ? (o.foco === 'patron.secuencia' ? 9 : 2.5) : a === 1 ? 0 : a === 2 ? .3 : 1; else if (f.op === '') k += a ? .5 : 0; }
            op.push({ l, c: k, r: r0 });
          }
        }
        const ant = h.filas[c - 1], ultima = ant && ant.notas[ant.notas.length - 1], misma = ant && o.manoDe[c] === o.manoDe[c - 1];
        const mueve = c && misma && (o.vent[c][0] !== o.vent[c - 1][0]);
        for (const x of op) {
          let k = x.c; const l = x.l;
          if (l.some((d, i) => i && malPaso(l[i - 1], d))) continue;
          if (ant) {
            const a = Math.abs(l[0] - ultima);
            if (o.ligar.has(c)) { if (a) continue; }
            else if (misma) {
              if (mueve ? (a > Math.max(o.salto, Math.abs(o.vent[c][0] - o.vent[c - 1][0]) + 1) || semis(l[0], ultima) % 12 === 6) : malPaso(l[0], ultima)) continue;
              k += a === 0 ? .7 : a === 1 ? 0 : a === 2 ? .35 : f.inicio ? .7 : 1.2;
              const g1 = ant.notas.length > 1 ? ultima - ant.notas[ant.notas.length - 2] : 0;
              if (Math.abs(g1) >= 3 && (l[0] - ultima) * g1 > 0) k += 2;
              if (g1 && l[0] - ultima === -g1 && l.length > 1 && l[1] - l[0] === g1) k += 1;
              if (!a && g1 === 0 && ant.notas.length > 1) k += 1.5;
            } else k += Math.min(mod7(l[0] - ultima), mod7(ultima - l[0])) * .25;
          }
          const fu = qFuerte(x.r); l.forEach((d, i) => { if (fu[i] && !(i === 0 && o.ligar.has(c)) && !esAc(d, c)) k += fu[i] * 1.3 * pa; });
          if (ant && f.op !== '' && f.copia === undefined && ant.ritmo === x.r && ant.notas.join() === l.join()) k += 2;
          sig.push({ filas: h.filas.concat({ ritmo: x.r, notas: l }), c: h.c + k + R() * .5 });
        }
      }
      if (!sig.length) return null;
      sig.sort((a, b) => a.c - b.c); haz = sig.slice(0, 14);
    }
    /* juicio de conjunto: punto culminante único, variedad, sin machacar una nota */
    let mejor = null;
    for (const h of haz) {
      const t = []; h.filas.forEach((f, c) => f.notas.forEach(d => t.push([d - (o.vent[c][0] - o.vent[0][0]), c]))); const n = t.length;
      const max = Math.max(...t.map(x => x[0])), min = Math.min(...t.map(x => x[0])), cima = t.map((x, i) => x[0] === max ? i / n : -1).filter(x => x >= 0), cuenta = {};
      t.forEach(x => { cuenta[x[0]] = (cuenta[x[0]] || 0) + 1; });
      let k = h.c / Math.sqrt(F.length / 4) + (cima.length > 1 + F.length / 4 ? .6 * Math.min(4, cima.length - 1) / (F.length / 4) : 0) + (cima.some(x => x > .35 && x < .9) ? 0 : 1.2);
      const v = Object.keys(cuenta).length, quiere = Math.min(ancho, 3 + (ancho > 4 ? 1 : 0) + (n > 20 && ancho > 5 ? 1 : 0)); if (v < quiere) k += (quiere - v) * 1.6;
      if (Math.max(...Object.values(cuenta)) > n * (ancho <= 3 ? .55 : .42)) k += 1.5; if (max - min + 1 < ancho) k += .4;
      if (!mejor || k < mejor.costo) mejor = { filas: h.filas, costo: k };
    }
    return mejor;
  }
  Object.assign(lc, { melodia: { forma, contorno, componer } });
  if (typeof module !== 'undefined' && module.exports) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
