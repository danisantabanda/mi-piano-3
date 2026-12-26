/* Ejercicios ORIGINALES de lectura (escalera E1–E8). Aleatorios con semilla: la misma semilla da el mismo ejercicio.
   Melodías sobre todo por grado conjunto; no imitan ni copian ninguna obra. */
CONS.generador = (function () {
  const PELDANOS = [
    'Mano derecha, clave de sol, cinco notas, negras y blancas',
    'Mano izquierda, clave de fa, cinco notas',
    'Las manos por turnos, una clave cada una',
    'Las dos juntas al unísono, con silencios y puntillo',
    'Una mano sostiene y la otra se mueve; una alteración',
    'Dos voces distintas, con ligaduras',
    'Cambio de posición, armadura y corcheas',
    'Acordes, síncopa y dos voces; ocho compases'
  ];
  const PASOS = 'CDEFGAB';

  function azar(semilla) { // mulberry32
    let a = semilla >>> 0;
    const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.de = l => l[Math.floor(f() * l.length)];
    return f;
  }
  const dia = (paso, octava) => octava * 7 + PASOS.indexOf(paso);

  /* duraciones en corcheas; negativas = silencio */
  function ritmo(R, nivel, ultimo) {
    if (ultimo) return R.de(nivel >= 4 ? [[8], [4, 4], [6, -2], [4, -4]] : [[8], [4, 4]]);
    let celdas = [[4, 4], [4, 2, 2], [2, 2, 4], [2, 2, 2, 2], [2, 2, 2, 2]];
    if (nivel >= 4) celdas = celdas.concat([[6, 2], [2, -2, 4], [4, 2, -2]]);
    if (nivel >= 7) celdas = celdas.concat([[1, 1, 2, 4], [2, 1, 1, 2, 2], [4, 1, 1, 2], [1, 1, 1, 1, 4], [2, 2, 1, 1, 2]]);
    if (nivel >= 8) celdas = celdas.concat([[2, 4, 2], [1, 2, 1, 4], [3, 1, 2, 2], [2, 4, 2], [1, 2, 1, 2, 2]]);
    return R.de(celdas);
  }
  /* caminata dentro de [min, min+4]: sobre todo por grados, a veces una tercera */
  function paso(R, actual, min) {
    const x = R();
    let salto = x < .08 ? 0 : x < .84 ? 1 : 2;
    let dir = R() < .5 ? -1 : 1;
    let n = actual + dir * salto;
    if (n > min + 4 || n < min) n = actual - dir * salto;
    return Math.max(min, Math.min(min + 4, n));
  }

  function ejercicio(peldano, compases, semilla) {
    const R = azar(semilla), nivel = peldano;
    if (nivel === 8) compases = 8;
    const fa = nivel >= 7 ? R.de([1, -1]) : 0; // armadura
    // posiciones: nota más grave de cada mano (índice diatónico)
    let posD, posI;
    if (fa === 1) { posD = dia('G', 4); posI = dia('G', 2); }
    else if (fa === -1) { posD = dia('F', 4); posI = dia('F', 2); }
    else [posD, posI] = R.de([[dia('C', 4), dia('C', 3)], [dia('C', 4), dia('C', 3)], [dia('G', 4), dia('G', 2)], [dia('D', 4), dia('D', 3)]]);
    const tonicaD = posD % 7;
    const abierto = R() < .25; // a veces el final no resuelve
    const unisono = nivel === 4;
    const conD = nivel !== 2, conI = nivel >= 2;
    const der = [], izq = [];
    let d = posD + R.de([0, 2, 4]), i = posI + R.de([0, 2, 4]);
    const silencio = () => [{ dur: 8, nota: null }];

    function linea(mano, actual, min, patron, esUltimo) {
      const notas = [];
      patron.forEach((dur, k) => {
        if (dur < 0) { notas.push({ dur: -dur, nota: null }); return; }
        actual = paso(R, actual, min);
        if (esUltimo && k === patron.filter(v => v > 0).length - 1) actual = min + (abierto ? R.de([1, 4]) : 0);
        notas.push({ dur, nota: actual });
      });
      return [notas, actual];
    }

    const turnoLargo = R.de([1, 1, 2]);
    let empieza = R.de(['d', 'i']);
    for (let c = 0; c < compases; c++) {
      const ultimo = c === compases - 1;
      // E7 y E8: cambio de posición a mitad de camino
      const mueve = nivel >= 7 && c >= compases / 2 && !ultimo ? R.de([1, 2]) : 0;
      if (nivel >= 7 && c === Math.ceil(compases / 2)) { d += 1; }
      const mD = posD + mueve, mI = posI + mueve;
      let cd, ci;
      if (nivel === 1) { [cd, d] = linea('d', d, mD, ritmo(R, nivel, ultimo), ultimo); }
      else if (nivel === 2) { [ci, i] = linea('i', i, mI, ritmo(R, nivel, ultimo), ultimo); }
      else if (nivel === 3) {
        const toca = (Math.floor(c / turnoLargo) % 2 === 0) === (empieza === 'd') ? 'd' : 'i';
        if (toca === 'd') { [cd, d] = linea('d', d, mD, ritmo(R, nivel, ultimo), ultimo); ci = silencio(); }
        else { [ci, i] = linea('i', i, mI, ritmo(R, nivel, ultimo), ultimo); cd = silencio(); }
      } else if (unisono) {
        [cd, d] = linea('d', d, mD, ritmo(R, nivel, ultimo), ultimo);
        ci = cd.map(n => ({ dur: n.dur, nota: n.nota === null ? null : n.nota - (posD - posI) }));
      } else if (nivel === 5) {
        const mueveD = Math.floor(c / 2) % 2 === 0 ? empieza === 'd' : empieza !== 'd';
        const sost = (base) => [{ dur: 8, nota: base + R.de(ultimo ? [0] : [0, 0, 2, 4]) }];
        if (mueveD) { [cd, d] = linea('d', d, mD, ritmo(R, 4, ultimo), ultimo); ci = sost(mI); }
        else { [ci, i] = linea('i', i, mI, ritmo(R, 4, ultimo), ultimo); cd = sost(mD); }
      } else {
        [cd, d] = linea('d', d, mD, ritmo(R, nivel, ultimo), ultimo);
        // la otra voz: más lenta, buscando consonancia en el primer tiempo y movimiento contrario
        const patron = ultimo ? [8] : R.de(nivel === 6 ? [[4, 4], [8], [4, 2, 2], [2, 2, 4], [6, 2]] : [[4, 4], [4, 2, 2], [2, 2, 4], [2, 2, 2, 2], [6, 2]]);
        const arriba = cd.find(n => n.nota !== null);
        const consonantes = [0, 1, 2, 3, 4].map(k => mI + k).filter(x => arriba && [0, 2, 4, 5].includes(((arriba.nota - x) % 7 + 7) % 7));
        i = ultimo ? mI : consonantes.length ? R.de(consonantes) : mI;
        ci = [{ dur: patron[0], nota: i }];
        patron.slice(1).forEach(dur => { i = paso(R, i, mI); ci.push({ dur, nota: i }); });
        if (nivel === 8 && (ultimo || R() < .7)) { // acordes en la izquierda
          ci = ci.map((n, k) => (n.dur >= 4 || k === 0) ? Object.assign(n, { acorde: [mI + ((n.nota - mI + 2) % 5)].filter(x => x !== n.nota) }) : n);
        }
      }
      if (conD) der.push(cd); if (conI) izq.push(ci);
    }
    // ligaduras (E6 en adelante): la nota que cierra un compás se sostiene en el siguiente
    if (nivel >= 6) {
      const candidatos = [];
      for (let c = 0; c < compases - 2; c++) if (der[c][der[c].length - 1].nota !== null && der[c + 1][0].nota !== null) candidatos.push(c);
      const n = nivel === 6 ? 2 : 1;
      for (let k = 0; k < n && candidatos.length; k++) {
        const c = candidatos.splice(Math.floor(R() * candidatos.length), 1)[0];
        const a = der[c][der[c].length - 1], b = der[c + 1][0];
        if (a.ligaFin) continue;
        b.nota = a.nota; a.liga = true; b.ligaFin = true;
      }
    }
    // E5: una sola alteración accidental, como bordadura que sube a la nota siguiente
    if (nivel === 5) {
      const posibles = [];
      [der, izq].forEach(mano => mano.forEach(c => c.forEach((n, k) => {
        const sig = c[k + 1];
        if (n.nota !== null && sig && sig.nota === n.nota + 1 && n.dur <= 2 && [0, 3, 4].includes(n.nota % 7)) posibles.push(n);
      })));
      if (posibles.length) R.de(posibles).alt = 1;
      else { // si no salió, se fabrica en el primer compás que se mueve
        const c = (der.concat(izq)).find(x => x.length > 1 && x[0].nota !== null && x[1].nota !== null);
        if (c) { c[0].nota = c[1].nota - 1; c[0].alt = [2, 6].includes(c[0].nota % 7) ? -1 : 1; if (c[0].alt === -1) { c[0].nota = c[1].nota + 1; if (![6, 2, 5].includes(c[0].nota % 7)) { c[0].nota = c[1].nota; c[0].alt = 1; } } }
      }
    }
    return { peldano, compases, semilla, fa, der: conD ? der : null, izq: conI ? izq : null };
  }

  function xml(ej) {
    const manos = [ej.der && { m: ej.der, clave: 'G', linea: 2 }, ej.izq && { m: ej.izq, clave: 'F', linea: 4 }].filter(Boolean);
    const dos = manos.length === 2;
    const TIPO = { 1: ['eighth'], 2: ['quarter'], 3: ['quarter', 1], 4: ['half'], 6: ['half', 1], 8: ['whole'] };
    const altura = n => {
      const paso = PASOS[n % 7], oct = Math.floor(n / 7);
      return { paso, oct, arm: ej.fa === 1 && paso === 'F' ? 1 : ej.fa === -1 && paso === 'B' ? -1 : 0 };
    };
    const nota = (ev, v, pent, barra, acorde, n) => {
      let s = '<note>' + (acorde ? '<chord/>' : ''), alt = 0, p = null;
      if (n === null) s += '<rest' + (ev.dur === 8 ? ' measure="yes"' : '') + '/>';
      else { p = altura(n); alt = p.arm + (acorde ? 0 : ev.alt || 0); s += '<pitch><step>' + p.paso + '</step>' + (alt ? '<alter>' + alt + '</alter>' : '') + '<octave>' + p.oct + '</octave></pitch>'; }
      s += '<duration>' + ev.dur + '</duration>';
      if (ev.ligaFin && !acorde) s += '<tie type="stop"/>'; if (ev.liga && !acorde) s += '<tie type="start"/>';
      s += '<voice>' + v + '</voice>';
      if (!(n === null && ev.dur === 8)) s += '<type>' + TIPO[ev.dur][0] + '</type>' + (TIPO[ev.dur][1] ? '<dot/>' : '');
      if (p && ev.alt && !acorde) s += '<accidental>' + (alt === 1 ? 'sharp' : alt === -1 ? 'flat' : 'natural') + '</accidental>';
      if (dos) s += '<staff>' + pent + '</staff>';
      if (barra) s += '<beam number="1">' + barra + '</beam>';
      if ((ev.liga || ev.ligaFin) && !acorde) s += '<notations>' + (ev.ligaFin ? '<tied type="stop"/>' : '') + (ev.liga ? '<tied type="start"/>' : '') + '</notations>';
      return s + '</note>';
    };
    let cuerpo = '';
    for (let c = 0; c < ej.compases; c++) {
      cuerpo += '<measure number="' + (c + 1) + '">';
      if (c === 4) cuerpo += '<print new-system="yes"/>';
      if (c === 0) {
        cuerpo += '<attributes><divisions>2</divisions><key><fifths>' + ej.fa + '</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time>' + (dos ? '<staves>2</staves>' : '') +
          manos.map((m, k) => '<clef' + (dos ? ' number="' + (k + 1) + '"' : '') + '><sign>' + m.clave + '</sign><line>' + m.linea + '</line></clef>').join('') + '</attributes>';
      }
      manos.forEach((m, k) => {
        if (k) cuerpo += '<backup><duration>8</duration></backup>';
        const evs = m.m[c]; let pos = 0;
        const barras = evs.map(() => null);
        evs.forEach((e, j) => { const s = evs[j + 1]; if (e.dur === 1 && pos % 2 === 0 && s && s.dur === 1 && e.nota !== null && s.nota !== null) { barras[j] = 'begin'; barras[j + 1] = 'end'; } pos += e.dur; });
        evs.forEach((e, j) => {
          cuerpo += nota(e, k + 1, k + 1, barras[j], false, e.nota);
          (e.acorde || []).forEach(a => { cuerpo += nota(e, k + 1, k + 1, null, true, a); });
        });
      });
      if (c === ej.compases - 1) cuerpo += '<barline location="right"><bar-style>light-heavy</bar-style></barline>';
      cuerpo += '</measure>';
    }
    return '<?xml version="1.0" encoding="UTF-8"?><score-partwise version="3.1"><part-list><score-part id="P1"><part-name print-object="no">Piano</part-name></score-part></part-list><part id="P1">' + cuerpo + '</part></score-partwise>';
  }

  return { PELDANOS, ejercicio, xml };
})();
