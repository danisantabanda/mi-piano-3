/* Lectura continua · armonía y contrapunto: tonalidades, planes de acordes, acompañamientos por patrón y segunda voz.
   Notas internas: { dia: índice diatónico, alt }. Evento interno: { d, x: [notas] | null, lig }.
   Para añadir un acompañamiento (jazz, bambuco…) basta con sumar una fila a PATRONES. */
(function (raiz) {
  if (typeof module !== 'undefined' && module.exports) require('./ritmo.js');
  const lc = raiz.CONS.lc, SEMI = [0, 2, 4, 5, 7, 9, 11];
  const mod7 = n => ((n % 7) + 7) % 7;
  const midi = (dia, alt) => (Math.floor(dia / 7) + 1) * 12 + SEMI[mod7(dia)] + (alt || 0);
  /* modos: distancia de la tónica a la de su mayor relativo, acordes que usa (grados 0–6) y nota característica */
  const MODOS = {
    mayor: { g: 0, acordes: [0, 4, 3, 5, 1], seña: 2 }, menor: { g: 5, acordes: [0, 4, 3, 5], seña: 2 }, eolico: { g: 5, acordes: [0, 5, 6, 3, 4], seña: 5 }, dorico: { g: 1, acordes: [0, 3, 6, 4], seña: 5 },
    frigio: { g: 2, acordes: [0, 1, 6], seña: 1 }, lidio: { g: 3, acordes: [0, 1, 4], seña: 3 }, mixolidio: { g: 4, acordes: [0, 6, 3, 4], seña: 6 }
  };
  const tonica = (armadura, modo) => mod7(4 * armadura + MODOS[modo].g);
  function tonalidades(nivel, { caracter, foco } = {}) { // [{armadura, modo, w}]
    const l = [], tope = lc.LIMITES.alteraciones[nivel];
    for (let f = -tope; f <= tope; f++) {
      const a = Math.abs(f); if (foco === 'alt.armadura' && !a) continue;
      const w = a === tope ? 2 : a === tope - 1 ? 1 : .4;
      const mete = (modo, p) => l.push({ armadura: f, modo, tonica: tonica(f, modo), w: w * p });
      mete('mayor', caracter === 'modal' ? .2 : 4);
      const m = caracter === 'modal' ? 3 : 1;
      mete('eolico', 1.5 * m); if (a < 2 || nivel > 4) { mete('dorico', m); mete('mixolidio', .7 * m); }
      if (nivel >= 3) { mete('menor', caracter === 'modal' ? 0 : foco === 'alt.accidental' ? 8 : 3); if (a < 2) { mete('frigio', .4 * m); mete('lidio', .5 * m); } }
    }
    return l;
  }
  /* plan de cuatro compases (grados) que termina abierto o cerrado */
  const PLANES = {
    mayor: { C: [[0, 0, 4, 0], [0, 3, 4, 0], [0, 4, 4, 0], [0, 5, 1, 0], [0, 5, 4, 0], [0, 1, 4, 0]], O: [[0, 0, 3, 4], [0, 4, 0, 4], [0, 3, 0, 4], [0, 5, 3, 4], [5, 3, 0, 4]] },
    menor: { C: [[0, 0, 4, 0], [0, 3, 4, 0], [0, 5, 4, 0]], O: [[0, 3, 0, 4], [0, 0, 3, 4], [0, 5, 3, 4]] },
    eolico: { C: [[0, 5, 6, 0], [0, 3, 6, 0], [0, 0, 6, 0], [0, 4, 3, 0]], O: [[0, 0, 5, 6], [0, 3, 0, 4], [0, 6, 5, 4]] },
    dorico: { C: [[0, 3, 6, 0], [0, 6, 3, 0], [0, 0, 6, 0]], O: [[0, 3, 0, 6], [0, 0, 3, 4]] },
    frigio: { C: [[0, 1, 6, 0], [0, 0, 1, 0]], O: [[0, 0, 0, 1], [0, 1, 0, 6]] },
    lidio: { C: [[0, 1, 4, 0], [0, 1, 1, 0]], O: [[0, 1, 0, 4], [0, 0, 1, 4]] },
    mixolidio: { C: [[0, 6, 3, 0], [0, 3, 6, 0], [0, 0, 6, 0]], O: [[0, 6, 0, 3], [0, 3, 0, 4]] }
  };
  const nombreMidi = (T, dia) => midi(dia, lc.altArmadura(T.armadura, mod7(dia)));

  /* acompañamientos. c: compás; r: nivel de ritmo; ind y coo: independencia y coordinación; arm: armonía;
     ev: [duración, voces] con B = la más baja del acorde, M = media, A = alta; '' = silencio */
  const P = (c, r, ind, coo, arm, w, ev, nota) => ({ c, r, ind, coo, arm, w, ev, nota });
  const PATRONES = [
    P('4/4', 1, 2, 2, 1, 2, [[24, 'B'], [24, 'A']]), P('4/4', 1, 3, 3, 1, 3, [[12, 'B'], [12, 'A'], [12, 'B'], [12, 'A']], 'marcha'), P('4/4', 1, 3, 3, 1, 2, [[12, 'B'], [12, 'M'], [12, 'A'], [12, 'M']]),
    P('4/4', 2, 3, 3, 1, 1.5, [[12, 'B'], [12, ''], [12, 'A'], [12, '']], 'marcha'), P('4/4', 1, 1, 1, 4, 1.5, [[48, 'BA']]), P('4/4', 1, 2, 2, 4, 2, [[24, 'BA'], [24, 'BA']]),
    P('4/4', 1, 3, 3, 4, 2, [[12, 'B'], [12, 'MA'], [12, 'B'], [12, 'MA']], 'marcha'), P('4/4', 2, 3, 3, 4, 1.5, [[12, ''], [12, 'MA'], [12, ''], [12, 'MA']]),
    P('4/4', 1, 1, 1, 5, 2, [[48, 'BMA']]), P('4/4', 1, 2, 2, 5, 2.5, [[24, 'BMA'], [24, 'BMA']]), P('4/4', 2, 3, 3, 5, 1.5, [[12, 'BMA'], [12, ''], [12, 'BMA'], [12, '']], 'marcha'),
    P('4/4', 3, 4, 3, 1, 3, [[6, 'B'], [6, 'A'], [6, 'M'], [6, 'A'], [6, 'B'], [6, 'A'], [6, 'M'], [6, 'A']], 'alberti'), P('4/4', 3, 4, 3, 1, 2, [[6, 'B'], [6, 'M'], [6, 'A'], [6, 'M'], [24, 'B']], 'arpegio'), P('4/4', 3, 4, 3, 1, 2, [[12, 'B'], [6, 'M'], [6, 'A'], [12, 'B'], [6, 'M'], [6, 'A']]),
    P('3/4', 1, 3, 3, 1, 3, [[12, 'B'], [12, 'A'], [12, 'A']], 'vals'), P('3/4', 1, 3, 3, 1, 3, [[12, 'B'], [12, 'M'], [12, 'A']], 'vals'), P('3/4', 1, 2, 2, 1, 1.5, [[24, 'B'], [12, 'A']]), P('3/4', 1, 1, 1, 4, 1.5, [[36, 'BA']]), P('3/4', 1, 1, 1, 5, 2, [[36, 'BMA']]),
    P('3/4', 1, 3, 3, 4, 4, [[12, 'B'], [12, 'MA'], [12, 'MA']], 'vals'), P('3/4', 2, 3, 3, 4, 2, [[12, ''], [12, 'MA'], [12, 'MA']], 'vals'), P('3/4', 3, 4, 3, 1, 3, [[6, 'B'], [6, 'M'], [6, 'A'], [6, 'M'], [6, 'A'], [6, 'M']], 'arpegio'), P('3/4', 1, 2, 2, 5, 1.5, [[24, 'BMA'], [12, 'BMA']]),
    P('2/4', 1, 2, 2, 1, 3, [[12, 'B'], [12, 'A']], 'marcha'), P('2/4', 1, 3, 3, 4, 3, [[12, 'B'], [12, 'MA']], 'marcha'), P('2/4', 1, 1, 1, 4, 1, [[24, 'BA']]), P('2/4', 1, 1, 1, 5, 2, [[24, 'BMA']]), P('2/4', 1, 2, 2, 5, 2, [[12, 'BMA'], [12, 'BMA']]), P('2/4', 3, 4, 3, 1, 3, [[6, 'B'], [6, 'A'], [6, 'M'], [6, 'A']], 'alberti'), P('2/4', 5, 4, 4, 4, 2, [[6, ''], [6, 'MA'], [6, ''], [6, 'MA']]),
    P('6/8', 7, 2, 2, 1, 2, [[18, 'B'], [18, 'A']]), P('6/8', 7, 4, 3, 1, 3, [[6, 'B'], [6, 'M'], [6, 'A'], [6, 'B'], [6, 'M'], [6, 'A']], 'arpegio'), P('6/8', 7, 4, 3, 1, 2, [[12, 'B'], [6, 'A'], [12, 'B'], [6, 'A']]), P('6/8', 7, 1, 1, 4, 1, [[36, 'BA']]), P('6/8', 7, 2, 2, 4, 1.5, [[18, 'BA'], [18, 'BA']]), P('6/8', 7, 1, 1, 5, 1.5, [[36, 'BMA']]), P('6/8', 7, 2, 2, 5, 2, [[18, 'BMA'], [18, 'BMA']])
  ];

  /* notas del acorde (raíz = letra 0–6) dentro de la ventana, de grave a aguda; como mucho tres */
  function disponer(raizAc, vent, salto, septima) {
    const l = []; for (let d = vent[0]; d <= vent[1]; d++) { const g = mod7(d - raizAc); if (g === 0 || g === 2 || g === 4 || (septima && g === 6)) l.push(d); }
    if (!l.length) return null;
    // la fundamental abajo si se puede; si no, la quinta
    let i = 0; const f = l.findIndex(d => mod7(d - raizAc) === 0); if (f > 0 && l.length - f >= 2) i = f;
    let s = l.slice(i, i + 3);
    if (septima && l.length >= 3 && !s.some(d => mod7(d - raizAc) === 6)) { const k = l.findIndex(d => mod7(d - raizAc) === 6); if (k >= 0) s = l.slice(Math.max(0, Math.min(k, l.length - 3)), Math.max(0, Math.min(k, l.length - 3)) + 3); }
    while (s.length > 1 && s[s.length - 1] - s[0] > salto) s.pop();
    return s;
  }
  function aplicar(pat, acorde, altDe) {
    const B = acorde[0], A = acorde[acorde.length - 1], M = acorde.length > 2 ? acorde[1] : A;
    return pat.ev.map(([d, v]) => ({ d, x: v ? [...new Set([...v].map(k => ({ B, M, A })[k]))].sort((a, b) => a - b).map(dia => ({ dia, alt: altDe(dia) })) : null }));
  }

  /* choque entre dos alturas: 0 = bien … 9 = no se permite */
  const PC = [.5, 9, 4, 0, 0, .7, 7, .2, 0, 0, 3, 9];
  const roce = (a, b) => PC[Math.abs(a - b) % 12];

  /* Segunda voz por programación dinámica: elige la altura de cada ataque para que combine con la otra mano, se mueva por pasos y tenga dirección propia.
     o = { huecos: [{ q, qc, c, d, fijo: nota|null, vent: [lo,hi], solo: [dias]|null }], otra: [{ q, d, dia, m }], abajo, salto, compas, alt(c, dia) -> alt|null, acordes: [raíz por compás], tonica, contrario, paralelo, pedal, cierre } */
  function segundaVoz(R, o) {
    const H = o.huecos, G = o.otra; if (!H.length) return [];
    const suena = q => { for (let i = G.length - 1; i >= 0; i--) if (G[i].q <= q) return G[i].q + G[i].d > q ? G[i] : null; return null; };
    const capas = [];
    for (let k = 0; k < H.length; k++) {
      const h = H[k], fila = [], otra = suena(h.q), antes = k ? suena(H[k - 1].q) : null;
      const durante = G.filter(g => g.q > h.q && g.q < h.q + h.d);
      const cand = []; if (h.fijo) cand.push(h.fijo.dia); else for (let d = h.vent[0]; d <= h.vent[1]; d++) if (!h.solo || h.solo.includes(d)) cand.push(d);
      for (const d of cand) {
        const alt = h.fijo ? h.fijo.alt : o.alt(h.c, d); if (alt === null) continue;
        const m = midi(d, alt); let c = 0;
        if (!h.fijo) {
          const fte = lc.ritmo.fuerte(o.compas, h.qc);
          if (otra) {
            if (o.abajo ? m >= otra.m : m <= otra.m) continue;
            const r = roce(m, otra.m); if (r >= 7 && (fte || r === 9) || r >= 3 && h.q === 0) continue; c += r * (fte ? 1.6 : .7);
            c += Math.max(0, Math.abs(d - otra.dia) - 16) * .4;
          }
          let mal = false;
          for (const g of durante) { if (o.abajo ? m >= g.m : m <= g.m) { mal = true; break; } const f2 = lc.ritmo.fuerte(o.compas, g.q % lc.largoCompas(o.compas)), r = roce(m, g.m); if (f2 && r >= 7) { mal = true; break; } c += r * (f2 ? .6 : .12); }
          if (mal) continue;
          const ac = mod7(d - o.acordes[h.c]); if (h.qc === 0 && ac !== 0 && ac !== 2 && ac !== 4) c += .9; if (h.qc === 0 && ac === 0) c -= .5;
          if (h.c === 0 && k === 0 && mod7(d - o.tonica) !== 0) c += .8;
          if (k === H.length - 1 && o.cierre !== undefined && mod7(d - o.cierre) !== 0) c += 5;
          c += R() * .7;
        }
        let mejor = Infinity, de = -1;
        if (!k) mejor = 0;
        else capas[k - 1].forEach((p, i) => {
          const s = d - p.d, a = Math.abs(s); if (a > o.salto && !h.libre) return;
          const sm = Math.abs(m - p.m); if (a >= 3 && sm === 6 || a === 1 && sm === 3) return;
          let t = p.c + (o.pedal ? (a ? .8 : 0) : a === 0 ? .9 : a === 1 ? 0 : a === 2 ? .35 : a <= 4 ? .8 : 1.6);
          if (otra && antes && !h.fijo) {
            const so = Math.sign(otra.dia - antes.dia), ss = Math.sign(s);
            if (so && ss === so) { const i1 = Math.abs(m - otra.m) % 12, i0 = Math.abs(p.m - antes.m) % 12; if (i1 === i0 && (i1 === 0 || i1 === 7)) t += 2.5; if (o.contrario) t += 3; if (o.paralelo) t -= 1.2; }
            else if (so && ss === -so) { if (o.contrario) t -= 1; if (o.paralelo) t += 2; else t -= .3; }
          }
          if (k > 1 && p.de >= 0 && capas[k - 2][p.de].d === d && a) t += .5; // vaivén
          if (t < mejor) { mejor = t; de = i; }
        });
        if (mejor < Infinity) fila.push({ d, alt, m, c: mejor + c, de });
      }
      if (!fila.length) return null;
      capas.push(fila);
    }
    let f = capas[capas.length - 1].reduce((a, b) => b.c < a.c ? b : a); const res = [];
    for (let k = capas.length - 1; k >= 0; k--) { res[k] = { dia: f.d, alt: f.alt }; f = k ? capas[k - 1][f.de] : null; }
    return res;
  }
  Object.assign(lc, { armonia: { MODOS, PLANES, PATRONES, mod7, midi, tonica, tonalidades, disponer, aplicar, roce, segundaVoz, nombreMidi } });
  if (typeof module !== 'undefined' && module.exports) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
