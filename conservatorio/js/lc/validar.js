/* Lectura continua · validar(ej) -> { ok, errores }. Revisa el ejercicio terminado, sin saber cómo se hizo. */
(function (raiz) {
  if (typeof module !== 'undefined' && module.exports) { require('./armonia.js'); require('./habilidades.js'); }
  const lc = raiz.CONS.lc, MODOS_OK = ['mayor', 'menor', 'eolico', 'dorico', 'frigio', 'lidio', 'mixolidio'];

  /* ataques de cada mano en orden: { q, c, qc, d, dias, midis, linea } (linea = voz que se oye: la alta en la derecha, la baja en la izquierda) */
  function ataquesPorMano(ej) {
    const m = {};
    lc.notasDe(ej).forEach(n => {
      const l = m[n.mano] || (m[n.mano] = []), p = lc.leerNota(n.nota); let u = l[l.length - 1];
      if (!u || u.q !== n.q) l.push(u = { q: n.q, c: n.c, qc: n.qc, d: 0, dias: [], midis: [], notas: [], arts: [], voces: new Set() });
      u.d = Math.max(u.d, n.d); u.dias.push(p.dia); u.midis.push(p.midi); u.notas.push(n); u.voces.add(n.voz); if (n.ev.art) u.arts.push(n.ev.art);
    });
    Object.keys(m).forEach(k => m[k].forEach(u => { const f = k === 'i' ? Math.min : Math.max; u.linea = f(...u.dias); u.lineaMidi = f(...u.midis); }));
    return m;
  }
  /* posiciones de la mano: tramos en los que todo cabe en una ventana de w grados. Devuelve [{ c, distancia }] por cada cambio */
  function cambiosDe(ataques, w) {
    const tr = []; let lo = null, hi = null, c = 0;
    ataques.forEach(u => {
      const a = Math.min(...u.dias), b = Math.max(...u.dias);
      if (lo === null) { lo = a; hi = b; c = u.c; }
      else if (Math.max(hi, b) - Math.min(lo, a) + 1 > w) { tr.push({ lo, hi, c }); lo = a; hi = b; c = u.c; }
      else { lo = Math.min(lo, a); hi = Math.max(hi, b); }
    });
    if (lo !== null) tr.push({ lo, hi, c });
    return tr.slice(1).map((t, i) => { const p = tr[i]; return { c: t.c, distancia: t.lo < p.lo ? Math.max(0, p.hi - w + 1 - t.lo) : Math.max(0, t.hi - w + 1 - p.lo) }; });
  }

  function validar(ej) {
    const E = [], mal = t => { if (E.length < 40) E.push(t); };
    const fin = () => ({ ok: !E.length, errores: E });
    if (!ej || !Array.isArray(ej.voces) || !ej.voces.length) return { ok: false, errores: ['No hay voces'] };
    const [num, den] = ej.compas, largo = lc.largoCompas(ej.compas), compuesto = den === 8;
    if (!['4/4', '3/4', '2/4', '6/8'].includes(num + '/' + den)) mal('Compás no previsto: ' + num + '/' + den);
    if (!MODOS_OK.includes(ej.modo)) mal('Modo desconocido: ' + ej.modo);
    if (!(ej.tempo >= 20 && ej.tempo <= 240)) mal('Tempo fuera de rango');
    let nivelR = compuesto ? 7 : 1, mot = compuesto ? '6/8' : ''; const pide = (n, t) => { if (n > nivelR) { nivelR = n; mot = t; } };
    let hayArt = 0, dins = 0;

    /* 1. escritura */
    ej.voces.forEach((v, iv) => {
      const nv = 'voz ' + (iv + 1);
      if (!ej.claves[v.pent]) mal(nv + ': pentagrama sin clave');
      if (!v.compases || v.compases.length !== ej.compases) { mal(nv + ': faltan compases'); return; }
      const pl = compuesto ? 18 : 12, todo = [];
      v.compases.forEach((evs, c) => {
        const aqui = nv + ', compás ' + (c + 1); let q = 0, tres = 0;
        evs.forEach(e => {
          const d = e.d, s = !(e.n && e.n.length), en = q % pl;
          if (!lc.FIGURAS[d]) { mal(aqui + ': duración sin figura (' + d + ')'); q += d; return; }
          if (q + d > largo) mal(aqui + ': la figura se sale del compás');
          if (!s) e.n.forEach(x => { try { lc.leerNota(x); } catch (z) { mal(aqui + ': ' + z.message); } });
          if (d === 4 || d === 8) { if (compuesto) mal(aqui + ': tresillo en compás compuesto'); if (tres % 12 === 0 && en) mal(aqui + ': tresillo fuera del tiempo'); tres += d; pide(9, 'tresillo'); } else { if (tres % 12) mal(aqui + ': tresillo incompleto'); tres = 0; }
          if (s && d !== largo) {
            pide(d < 12 && !compuesto ? 5 : 2, 'silencio');
            if (en && en + d > pl || (d === 24 && !(num === 4 && q % 24 === 0)) || (d === 18 && !compuesto) || d > 24) mal(aqui + ': silencio mal puesto');
          }
          if (d === 3 || d === 9) pide(8, 'semicorchea'); if (d === 6 && !compuesto) pide(3, 'corchea'); if (d === 18 && !compuesto) pide(4, 'puntillo'); if (d === 36 && num === 4) pide(2, 'blanca con puntillo'); if (e.lig) pide(5, 'ligadura');
          if (!s && d !== largo && d !== 4 && d !== 8) {
            const cruza = en && en + d > pl;
            if (!compuesto) {
              if (cruza && !(d === 12 && en === 6 && !(num === 4 && q === 18))) mal(aqui + ': figura que esconde el tiempo');
              if (cruza || (num === 4 && d === 24 && q === 12)) pide(6, 'síncopa');
              if (num === 4 && q < 24 && q + d > 24 && !(d === 24 && q === 12) && !(d === 36 && q === 0)) mal(aqui + ': figura que tapa la mitad del compás');
              if ((d === 18 || d === 9 || d === 24) && en) mal(aqui + ': figura larga fuera del tiempo');
            } else if (cruza || (d > 18 && q)) mal(aqui + ': figura que esconde el tiempo');
          }
          if (e.lig && !s && en && en + d >= pl) pide(6, 'síncopa ligada');
          if (e.art) { if (!['stacc', 'ten', 'accent'].includes(e.art) || s) mal(aqui + ': articulación imposible'); hayArt = Math.max(hayArt, e.art === 'stacc' ? 3 : 4); if (e.art === 'stacc' && (d > 12 || e.lig)) mal(aqui + ': picado en nota larga'); }
          if (e.fraseo) hayArt = Math.max(hayArt, 2);
          if (e.din) { dins++; if (!['p', 'mp', 'mf', 'f'].includes(e.din)) mal(aqui + ': matiz desconocido'); }
          if (e.dedo && !(e.dedo >= 1 && e.dedo <= 5 && !s)) mal(aqui + ': dedo imposible');
          todo.push({ e, c, s }); q += d;
        });
        if (tres % 12) mal(aqui + ': tresillo incompleto');
        if (q !== largo) mal(aqui + ': suma ' + q + ' de ' + largo);
      });
      let abierta = false;
      todo.forEach((x, i) => {
        if (x.e.lig) { const y = todo[i + 1]; if (x.s || !y || y.s || !x.e.n.every(n => y.e.n.includes(n))) mal(nv + ', compás ' + (x.c + 1) + ': ligadura sin llegada'); }
        if (x.e.fraseo === 'ini') { if (abierta) mal(nv + ': ligadura de expresión sin cerrar'); abierta = true; } else if (x.e.fraseo === 'fin') { if (!abierta) mal(nv + ': ligadura de expresión sin abrir'); abierta = false; }
        if (abierta && x.s) mal(nv + ', compás ' + (x.c + 1) + ': ligadura de expresión sobre un silencio');
      });
      if (abierta) mal(nv + ': ligadura de expresión sin cerrar');
    });
    if (E.length) return fin();

    /* 2. manos */
    const M = ataquesPorMano(ej), manos = Object.keys(M);
    if (!manos.length) { mal('No hay notas'); return fin(); }
    manos.forEach(k => M[k].forEach(u => {
      if (u.dias.length > 5) mal('Compás ' + (u.c + 1) + ': más de cinco notas en una mano');
      if (Math.max(...u.dias) - Math.min(...u.dias) > 7) mal('Compás ' + (u.c + 1) + ': más de una octava en una mano');
      if (new Set(u.dias).size < u.dias.length) mal('Compás ' + (u.c + 1) + ': nota doblada en la misma mano');
    }));
    // voces dentro de una mano: alcance con lo que sigue sostenido
    const notas = lc.notasDe(ej).map(n => Object.assign(n, { dia: lc.leerNota(n.nota).dia }));
    if (ej.voces.length > manos.length) notas.forEach((n, i) => { for (let j = i + 1; j < notas.length && notas[j].q < n.q + n.d; j++) if (notas[j].mano === n.mano && (Math.abs(notas[j].dia - n.dia) > 7 || notas[j].dia === n.dia)) mal('Compás ' + (notas[j].c + 1) + ': la mano no alcanza las dos voces'); });
    if (manos.length === 2) {
      const D = notas.filter(n => n.mano === 'd'), I = notas.filter(n => n.mano === 'i');
      let j0 = 0;
      D.forEach(a => {
        while (j0 < I.length && I[j0].q + 48 * 3 < a.q) j0++;
        for (let j = j0; j < I.length && I[j].q < a.q + a.d; j++) {
          const b = I[j]; if (b.q + b.d <= a.q) continue;
          if (a.midi <= b.midi) { mal('Compás ' + (Math.max(a.c, b.c) + 1) + ': las manos se cruzan o chocan'); continue; }
          const q = Math.max(a.q, b.q), i = (a.midi - b.midi) % 12, f = lc.ritmo.fuerte(ej.compas, q % largo), septima = ej.params && lc.efectiva(ej.params).niveles.armonia >= 6;
          if (f && (i === 1 || i === 11 || (i === 6 && a.q === b.q && !septima))) mal('Compás ' + (Math.floor(q / largo) + 1) + ': disonancia fuerte en tiempo fuerte (' + a.nota + ' con ' + b.nota + ')');
          else if (a.q === b.q && i === 1) mal('Compás ' + (a.c + 1) + ': semitono simultáneo');
          else if (q === 0 && a.q === b.q && (i === 2 || i === 10)) mal('Compás 1: comienza con una disonancia');
        }
      });
    }
    // la misma nota con dos alteraciones a la vez entre las manos
    const alt = {}; notas.forEach(n => { const p = lc.leerNota(n.nota), k = n.c + ':' + p.grado, m = alt[k] || (alt[k] = {}); (m[p.alt] = m[p.alt] || new Set()).add(n.mano); });
    Object.keys(alt).forEach(k => { const g = Object.values(alt[k]); if (g.length > 1 && new Set(g.map(s => [...s].sort().join())).size > 1) mal('Compás ' + (Number(k.split(':')[0]) + 1) + ': falsa relación entre las manos'); });

    /* 3. la dificultad no pasa de lo pedido */
    if (ej.params) {
      const ef = lc.efectiva(ej.params), n = ef.niveles, L = lc.LIMITES;
      const tope = (d, v, t) => { if (v > n[d]) mal(d + ': ' + t + ' pide nivel ' + v + ' y el tope es ' + n[d]); };
      tope('ritmo', nivelR, mot);
      if (!L.largos[n.largo].includes(ej.compases) && ej.compases > Math.max(...L.largos[n.largo])) mal('largo: ' + ej.compases + ' compases');
      if (Math.abs(ej.armadura) > L.alteraciones[n.armonia]) mal('armonia: armadura de ' + ej.armadura);
      if (n.armonia < 3 && (ej.modo === 'menor' || notas.some(x => { const p = lc.leerNota(x.nota); return p.alt !== lc.altArmadura(ej.armadura, p.grado); }))) mal('armonia: alteración accidental antes del nivel 3');
      tope('tecnica', Math.max(1, hayArt), 'la articulación');
      if (dins && n.visual < 2 || dins > 1 && n.visual < 3 || dins > Math.ceil(ej.compases / 3) && n.visual < 4) mal('visual: demasiados matices');
      const atk = {}; const enComp = (k, c) => ((atk[k] = atk[k] || (() => { const t = []; M[k].forEach(u => (t[u.c] = t[u.c] || []).push(u)); return t; })())[c] || []);
      const juntas = ef.manos === 'juntas', excede = {};
      manos.forEach(k => {
        const l = M[k], z = L[k === 'd' ? 'sol' : 'fa'][k === 'd' ? n.sol : n.fa], w = L.ventana[n.extension];
        l.forEach(u => {
          if (Math.min(...u.dias) < z[0] || Math.max(...u.dias) > z[1]) mal((k === 'd' ? 'sol' : 'fa') + ': compás ' + (u.c + 1) + ' fuera del registro del nivel');
          if (u.voces.size === 1 && u.dias.length > 1) { if (n.armonia < 4) mal('armonia: dos notas a la vez antes del nivel 4'); if (u.dias.length > 2 && n.armonia < 5) mal('armonia: acorde antes del nivel 5'); }
          if (u.voces.size > 1 && n.independencia < 6) mal('independencia: dos voces en una mano antes del nivel 6');
        });
        const cs = cambiosDe(l, w), max = L.cambios(n.desplazamientos, ej.compases);
        if (cs.length > max) mal('desplazamientos: ' + cs.length + ' cambios de posición (tope ' + max + ', mano ' + k + ')');
        if (cs.some(x => x.distancia > L.cambio[n.desplazamientos])) mal('desplazamientos: cambio demasiado grande');
        // la línea; con dos voces en una mano, cada una por su lado
        [...new Set(ej.voces.map((v, i) => v.mano === k ? i : -1).filter(i => i >= 0))].forEach((iv, orden) => {
          const s = ej.voces.filter(v => v.mano === k).length > 1 ? notas.filter(x => x.voz === iv).map(x => ({ q: x.q, c: x.c, qc: x.qc, d: x.d, linea: x.dia, lineaMidi: x.midi, dias: [x.dia] })) : l;
          let licencias = 0;
          for (let i = 1; i < s.length; i++) {
            const a = s[i - 1], b = s[i], g = Math.abs(b.linea - a.linea), st = Math.abs(b.lineaMidi - a.lineaMidi);
            if (b.c - a.c > 1 && b.q - (a.q + a.d) >= largo || orden) continue; // entrada después de esperar turno; voz sostenida
            if (g > L.salto[n.melodia]) {
              if (juntas && g <= 4 && (n.independencia >= 2 || a.dias.length > 1 || b.dias.length > 1)) (excede[b.c] = excede[b.c] || new Set()).add(k);
              else if (n.desplazamientos > 1 && a.c !== b.c && g <= L.cambio[n.desplazamientos] + 1) { if (++licencias > max) mal('melodia: demasiados saltos grandes'); }
              else mal('melodia: compás ' + (b.c + 1) + ', salto de ' + (g + 1) + 'ª en la mano ' + k);
            }
            if (g > 7) mal('Compás ' + (b.c + 1) + ': salto de más de una octava');
            if (a.dias.length === 1 && b.dias.length === 1 && (g === 3 || g === 4) && st === 6 && !juntas || g === 1 && st === 3) mal('Compás ' + (b.c + 1) + ': intervalo aumentado difícil de cantar');
          }
        });
        for (let c = 0; c < ej.compases; c++) if (enComp(k, c).length > lc.ritmo.topeAtaques(ej.compas, n.densidad)) mal('densidad: compás ' + (c + 1) + ' con ' + enComp(k, c).length + ' ataques');
      });
      Object.keys(excede).forEach(c => { if (excede[c].size > 1) mal('melodia: saltos en las dos manos en el compás ' + (Number(c) + 1)); });
      if (manos.length === 2) for (let c = 0; c < ej.compases; c++) {
        const d = enComp('d', c), i = enComp('i', c); if (!d.length || !i.length) continue;
        if (ef.manos === 'alternas') { mal('Compás ' + (c + 1) + ': las dos manos en un ejercicio por turnos'); continue; }
        const [poca, otra] = d.length < i.length ? [d, i] : [i, d], q = new Set(otra.map(u => u.q)), igual = d.length === i.length && poca.every(u => q.has(u.q));
        if (n.coordinacion < 2 && poca.length > 1) mal('coordinacion: compás ' + (c + 1) + ' con las dos manos en movimiento');
        if (n.coordinacion === 2 && !poca.every(u => q.has(u.q))) mal('coordinacion: compás ' + (c + 1) + ' con ataques que no coinciden');
        if (n.coordinacion === 3 && !poca.every(u => q.has(u.q) || u.qc % lc.pulso(ej.compas) === 0)) mal('coordinacion: compás ' + (c + 1) + ' con ataques fuera del tiempo');
        if (!igual && poca.length > 1 && (n.independencia < 2 || n.independencia === 2 && poca.length > 2 || n.independencia === 3 && poca.some(u => u.qc % lc.pulso(ej.compas)))) mal('independencia: compás ' + (c + 1) + ' con ritmos demasiado distintos');
        if (n.tecnica < 5) d.forEach(u => { const o = i.find(x => x.q === u.q); if (o && u.arts.length && o.arts.length && u.arts[0] !== o.arts[0]) mal('tecnica: articulaciones distintas a la vez'); });
      }
    }
    return fin();
  }
  Object.assign(lc, { validar, ataquesPorMano, cambiosDe });
  if (typeof module !== 'undefined' && module.exports) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
