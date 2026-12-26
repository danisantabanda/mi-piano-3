/* Lectura continua · generar(petición) -> ejercicio. Determinista: misma semilla + parámetros + versión = mismo ejercicio.
   Orden de carga: nucleo, habilidades, niveles, ritmo, armonia, melodia, huella, validar, generar. */
(function (raiz) {
  if (typeof module !== 'undefined' && module.exports) { require('./melodia.js'); require('./validar.js'); require('./huella.js'); }
  const lc = raiz.CONS.lc, A = lc.armonia, { mod7, midi } = A, L = lc.LIMITES;
  const OTRA = { d: 'i', i: 'd' };
  const ALIAS = { cantabile: 'cantable', coral: 'cantable', sereno: 'cantable', 'juguetón': 'danza', bambuco: 'danza', 'pregunta y respuesta': 'pregunta-respuesta', 'rítmico': 'ritmico' };
  /* aXML escribe las ligaduras de expresión sin número y, si dos voces llevan una a la vez, Verovio las cruza.
     Mientras siga así solo se ligan las del canto. Al arreglarlo en nucleo.js, poner true y subir lc.VERSION. */
  const FRASEO_DOS_MANOS = true;
  /* cuántas notas marcadas con la habilidad (según lc.rasgos) bastan para decir que «sale varias veces» en cuatro compases */
  const MIN_FOCO = { 'int.grande': 3, 'patron.secuencia': 2, 'alt.accidental': 2, 'pos.cambio': 2, 'rit.silencio': 2, 'rit.ligadura': 2, 'rit.sincopa': 2, 'rit.puntillo': 3, 'rit.tresillo': 6, 'rit.semicorchea': 6, 'man.alternas': 2, 'man.paralelo': 6, 'man.contrario': 6, 'arm.intervalo': 6, 'arm.acorde': 9, 'man.ritmos': 6 };
  const minimoFoco = id => MIN_FOCO[id.split('@')[0]] || 4;
  function contar(rasgos, foco) { const c = foco.includes('@'); return rasgos.filter(l => l.some(x => x === foco || (!c && x.split('@')[0] === foco))).length; }

  const TEMPO = { cantable: 63, danza: 80, 'pregunta-respuesta': 66, marcha: 84, vals: 92, ritmico: 76, modal: 58, contrapunto: 58 };
  const TITULOS = {
    cantable: ['Canto sencillo', 'Hoja quieta', 'La tarde', 'Voz baja', 'Agua mansa', 'Camino claro', 'Para cantar', 'Ventana abierta'], danza: ['Danza corta', 'Pies ligeros', 'Ronda', 'Danza de aldea', 'Vuelta y media', 'Baile en la plaza'],
    'pregunta-respuesta': ['Pregunta y respuesta', 'Dos que conversan', '¿Quién llama?', 'Eco', 'Ida y vuelta', 'Te contesto'], marcha: ['Paso firme', 'Marcha pequeña', 'Desfile', 'Paso a paso', 'Los soldaditos'], vals: ['Vals breve', 'Vals de la sala', 'Giro', 'Vals quieto', 'Tres pasos'],
    ritmico: ['Tamborileo', 'Terco', 'Golpe a golpe', 'Reloj', 'Martillitos'], modal: ['Canción antigua', 'Piedra vieja', 'Campana lejana', 'Canto de camino', 'Niebla'], contrapunto: ['Dos voces', 'Persecución tranquila', 'Hilos', 'Diálogo a dos', 'Se imitan']
  };
  const LETRA = ['do', 're', 'mi', 'fa', 'sol', 'la', 'si'];
  const TEXTURAS = [['pedal', 1, 1, 1, 1], ['paralelo', 2, 1, 1, .8], ['bajo', 2, 2, 1, 1.4], ['contrario', 3, 1, 1, 1], ['paralelo10', 3, 1, 1, .8], ['huecos', 4, 3, 2, 1], ['imitacion', 4, 5, 1, 2], ['contrapunto', 5, 6, 1, 2.5]]; // id, coordinación, independencia, ritmo, peso

  /* vez: cuántos intentos van; cuando cuesta, la mano se recoge a cinco notas y deja de moverse (siempre dentro de lo pedido) */
  function intento(R, ef, p, vez) {
    const n = ef.niveles, foco = ef.foco, manos = ef.manos, juntas = manos === 'juntas', rit = /^rit\./.test(foco || '') ? foco : null;
    const salto = L.salto[n.melodia], poli = foco === 'poli.dos-voces', acordal = !juntas && (foco === 'arm.acorde' || foco === 'arm.intervalo');

    /* carácter y compás */
    let car = ALIAS[p.caracter] || p.caracter; const polifonico = n.independencia >= 5 && n.coordinacion >= 4;
    if (car === 'contrapunto' && !(juntas && polifonico) && manos !== 'alternas') car = juntas ? 'cantable' : 'modal';
    if (!lc.CARACTERES.includes(car)) car = R.pesado([['cantable', 3], ['danza', 2], ['pregunta-respuesta', manos === 'alternas' ? 4 : 2], ['marcha', 1], ['vals', 1.5], ['ritmico', 1], ['modal', 1.3], ['contrapunto', juntas && polifonico ? 3 : 0]]);
    const simple = rit && foco !== 'rit.compuesto', puede68 = n.ritmo >= 7 && !simple && n.densidad >= 2, chico = n.ritmo < 3 || n.densidad < 2;
    let compas = R.pesado({ vals: [['3/4', 1]], marcha: [['4/4', 2], ['2/4', chico ? .3 : 1]], danza: [['2/4', chico ? .5 : 1.5], ['3/4', 1], ['4/4', .7]] }[car] || [['4/4', 3], ['3/4', 1.4], ['2/4', chico ? 0 : .4]]);
    if (foco === 'rit.compuesto' || (puede68 && car !== 'marcha' && car !== 'vals' && R() < (n.ritmo === 7 ? .65 : .3))) compas = '6/8';
    if (foco === 'patron.secuencia' || foco === 'patron.escala' && n.ritmo < 3) compas = '4/4';
    if (rit && car !== 'vals' && compas === '2/4') compas = '4/4';
    compas = compas.split('/').map(Number); const largo = lc.largoCompas(compas), N = R.de(L.largos[n.largo]);

    /* tonalidad y posición de cada mano */
    const usadas = juntas || manos === 'alternas' ? ['d', 'i'] : [manos];
    const textura = juntas ? elegirTextura() : null; if (juntas && !textura) return null;
    let guia = ef.focoMano || (juntas ? (R() < .6 ? 'd' : 'i') : manos === 'alternas' ? R.de(['d', 'i']) : manos);
    const tonos = A.tonalidades(n.armonia, { caracter: car, foco });
    const Z = { d: L.sol[n.sol], i: L.fa[n.fa] }, zPrev = { d: L.sol[n.sol - 1], i: L.fa[n.fa - 1] }, w0 = Math.min(L.ventana[n.extension], foco === 'pos.cambio' || vez >= 50 && !poli && foco !== 'arm.acorde' && foco !== 'int.grande' ? 5 : 8);
    const wide = { d: Math.min(w0, Z.d[1] - Z.d[0] + 1), i: Math.min(w0, Z.i[1] - Z.i[0] + 1) };
    if (juntas && textura.id === 'paralelo') wide.d = wide.i = Math.min(wide.d, wide.i);
    const resto = h => (h === guia || !juntas) && (poli || acordal && foco === 'arm.acorde') ? Math.max(0, wide[h] - 5) : 0; // sitio para la voz sostenida o el acorde
    const cantan = (h, lo) => h === 'd' ? [lo + resto(h), lo + wide[h] - 1] : [lo, lo + wide[h] - 1 - resto(h)];
    let T = null, pos = null;
    for (let v = 0; v < 12 && !pos; v++) {
      T = R.pesado(tonos.map(t => [t, t.w]));
      const op = {}; usadas.forEach(h => {
        op[h] = []; const zf = foco && lc.ZONAS[foco] && (/^sol/.test(foco) ? 'd' : 'i') === h ? lc.ZONAS[foco] : null;
        for (let lo = Z[h][0]; lo + wide[h] - 1 <= Z[h][1]; lo++) {
          const [a, b] = cantan(h, lo); let k = -1; for (let d = a; d <= b; d++) if (mod7(d - T.tonica) === 0) { k = d - a; break; } if (k < 0) continue;
          const ancho = b - a + 1; let w = k === 0 ? 3 : ancho > 4 ? (k === 3 ? 1.6 : k === ancho - 1 ? .3 : .8) : k === 1 ? 2 : .5;
          if (juntas && textura.id === 'acomp' && textura.pat.arm >= 4 && h !== guia && h === 'i') w *= lo >= 21 ? 4 : lo >= 18 ? 1.5 : .3; // acordes graves suenan turbios
          if (zPrev[h] && (a < zPrev[h][0] || b > zPrev[h][1])) w *= 2.5;
          let nz = 0, na = 0, se = 0; for (let d = a; d <= b; d++) { if (zf && d >= zf[0] && d <= zf[1]) nz++; if (lc.altArmadura(T.armadura, mod7(d))) na++; if (mod7(d - T.tonica) === A.MODOS[T.modo].seña) se++; }
          if (zf) { if (!nz) continue; w *= nz * nz; } if (na) w *= 1.6; else if (foco === 'alt.armadura') continue; if (se) w *= 1.4;
          op[h].push([lo, w]);
        }
      });
      if (usadas.some(h => !op[h].length)) continue;
      if (usadas.length === 1) { pos = { [manos]: R.pesado(op[manos]) }; break; }
      const pares = []; op.d.forEach(([a, x]) => op.i.forEach(([b, y]) => {
        const dif = a - b; if (juntas && textura.id !== 'paralelo' && b + wide.i - 1 >= a) return;
        if (juntas && textura.id === 'paralelo' && (dif % 7 || wide.d !== wide.i)) return;
        pares.push([[a, b], x * y * (dif % 7 === 0 ? 2.5 : 1) * (juntas && dif > 14 ? .4 : 1)]);
      }));
      if (pares.length) { const [d, i] = R.pesado(pares); pos = { d, i }; }
    }
    if (!pos) return null;

    /* desplazamientos: posición por compás */
    const vent = {}, movil = juntas ? [guia] : usadas, tonicaCabe = (h, lo) => { const [a, b] = cantan(h, lo); for (let d = a; d <= b; d++) if (mod7(d - T.tonica) === 0) return true; return false; };
    const lib = vez >= 100 && foco !== 'pos.cambio' ? 1 : n.desplazamientos, bloque = lib === 1 ? 99 : lib === 2 ? 0 : lib === 3 ? (N <= 8 ? 2 : 4) : 2;
    const plan0 = []; { // tramos de compases con la misma posición: 0 = casa
      for (let c = 0; c < N; c++) plan0.push(0);
      if (lib === 2) { const m = N === 4 ? 2 : N === 6 ? 3 : 4; for (let c = 0; c < N; c++) plan0[c] = N <= 8 ? (c >= m ? 1 : 0) : (Math.floor(c / 4) === (N === 12 ? 1 : 2) ? 1 : 0); }
      if (lib >= 3) { if (N === 4) { const x = foco === 'pos.cambio' || R() < .6; plan0[2] = 1; if (!x) plan0[3] = 1; else if (R() < .4) plan0[1] = 1; } else { let k = 0; for (let c = 0; c < N; c++) plan0[c] = Math.floor(c / bloque) % 2 ? 1 + (k = Math.floor(c / bloque) % 4 === 1 ? 0 : 1) : 0; if (N === 6) plan0.splice(0, 6, 0, 0, 1, 0, 0, 0); if (lib >= 3 && N > 6) { plan0[N - 2] = 2; plan0[N - 1] = 0; } } }
    }
    usadas.forEach(h => {
      const casa = pos[h], otras = [0, 0];
      if (lib > 1 && movil.includes(h)) for (let k = 0; k < 2; k++) {
        const op = []; for (let dz = -L.cambio[lib]; dz <= L.cambio[lib]; dz++) { const lo = casa + dz; if (!dz || lo < Z[h][0] || lo + wide[h] - 1 > Z[h][1]) continue; if (lib === 2 && N <= 8 && !tonicaCabe(h, lo)) continue; if (juntas && (h === 'd' ? lo <= pos.i + wide.i - 1 : lo + wide.i - 1 >= pos.d)) continue; if (lib > 2 && Math.abs(dz) < 2) continue; op.push([dz, lib === 4 && Math.abs(dz) > 4 ? .5 : 1]); }
        if (op.length) otras[k] = R.pesado(op); else if (foco === 'pos.cambio') return;
      }
      vent[h] = plan0.map(k => casa + (k ? otras[k - 1] : 0));
    });
    if (foco === 'pos.cambio' && usadas.some(h => !vent[h] && movil.includes(h))) return null;

    /* quién canta en cada compás */
    let canta = Array(N).fill(guia);
    if (manos === 'alternas') {
      const corto = foco === 'man.alternas' || (n.coordinacion >= 2 ? R() < .75 : R() < .35 || car === 'contrapunto');
      const t = foco === 'patron.secuencia' ? (N === 4 || N === 6 ? 3 : 4) : corto ? 1 : N >= 16 && R() < .4 ? 4 : N === 6 ? 3 : 2; canta = canta.map((_, c) => Math.floor(c / t) % 2 ? OTRA[guia] : guia);
      if (ef.focoMano && canta.filter(x => x === ef.focoMano).length < N / 2) canta = canta.map(x => OTRA[x]);
    } else if (juntas && textura.id === 'imitacion') canta = canta.map((_, c) => c % 2 ? OTRA[guia] : guia);
    else if (juntas && !ef.focoMano && !poli && textura.id !== 'paralelo' && lib === 1 && (n.independencia >= 4 || textura.id === 'pedal') && R() < .5) { const m = N === 4 ? 2 : N === 6 ? 3 : 4; canta = canta.map((_, c) => Math.floor(c / m) % 2 ? OTRA[guia] : guia); }
    const turnos = manos === 'alternas' && canta[0] === canta[1];

    /* forma, ritmos y plan de acordes */
    const F = lc.melodia.forma(R, N, { secuencia: foco === 'patron.secuencia', giros: turnos && R() < .6 });
    const base = { compas, nivel: n.ritmo, densidad: n.densidad, caracter: car, foco: rit, minimo: foco === 'patron.secuencia' ? 4 : foco === 'patron.escala' ? 3 : 2 };
    const ra = lc.ritmo.elegir(R, base), rb = lc.ritmo.elegir(R, Object.assign({ evita: [ra] }, base)), rc = R() < .5 ? ra : lc.ritmo.elegir(R, base);
    if (foco === 'patron.secuencia' && ra.ataques !== 4) return null;
    const ritmos = { a: ra, b: rb, c: rc, O: lc.ritmo.cadencia(R, base), C: lc.ritmo.cadencia(R, base) };
    const cierre = R() < (N === 4 ? .16 : .1) ? 'O' : 'C', modo = A.PLANES[T.modo], raices = [];
    for (let c = 0; c < N; c += 4) { const ult = c + 4 >= N, t = R.de(modo[ult ? cierre : 'O']); for (let k = 0; k < 4 && c + k < N; k++) raices.push(t[N - c < 4 ? k + 4 - (N - c) : k]); }
    const planAc = raices.map(g => mod7(T.tonica + g));
    const ligar = new Set();
    if (n.ritmo >= 5 && (foco === 'rit.ligadura' || (!rit && R() < .55) || foco === 'rit.sincopa' && R() < .4)) {
      const r = c => F[c].cad ? ritmos[F[c].cad === 'C' && c === N - 1 ? 'C' : 'O'] : F[c].m ? ritmos[F[c].m] : F[F[c].copia].m ? ritmos[F[F[c].copia].m] : null;
      const op = []; for (let c = 1; c < N; c++) { const a = r(c - 1), b = r(c); if (!F[c].inicio && canta[c] === canta[c - 1] && a && b && a.p[a.p.length - 1] > 0 && b.p[0] > 0 && (a.p[a.p.length - 1] >= 12 || a.p[a.p.length - 1] === 6 && n.ritmo >= 6) && b.p[0] !== 4 && b.p[0] !== 3 && b.p.length > 1 && F[c].copia === undefined && vent[canta[c]][c] === vent[canta[c]][c - 1]) op.push(c); }
      const cuantas = Math.min(op.length, foco === 'rit.ligadura' ? 2 + (N > 4 ? 1 : 0) : Math.ceil(N / 8)); for (let k = 0; k < cuantas; k++) ligar.add(op.splice(Math.floor(R() * op.length), 1)[0]);
    }

    /* la melodía: tres versiones, queda la mejor */
    let mel = null;
    for (let v = 0; v < 3; v++) { const m = lc.melodia.componer(R, { forma: F, ritmos, T, vent: canta.map((h, c) => cantan(h, vent[h][c])), manoDe: canta, salto, plan: planAc, compas, foco: foco && foco.split('@')[0], caracter: car, ligar, final: cierre, pesoAcorde: juntas && textura.id === 'acomp' ? 2 : 1 }); if (m && (!mel || m.costo < mel.costo)) mel = m; }
    if (!mel) return null;
    const altA = d => lc.altArmadura(T.armadura, mod7(d));
    const ev = { d: [], i: [] };
    mel.filas.forEach((f, c) => { let k = 0; ev[canta[c]][c] = f.ritmo.p.map((d, j) => d > 0 ? { d, x: [{ dia: f.notas[k], alt: altA(f.notas[k++]) }], lig: f.ritmo.lig.includes(j) } : { d: -d, x: null }); });
    ligar.forEach(c => { const e = ev[canta[c]][c - 1]; e[e.length - 1].lig = true; });

    alteraciones();
    const altEn = altPorCompas();

    /* la otra mano */
    if (juntas) { if (!otraMano()) return null; }
    else if (manos === 'alternas') usadas.forEach(h => { for (let c = 0; c < N; c++) if (!ev[h][c]) ev[h][c] = [{ d: largo, x: null }]; });
    let extra = null;
    if (poli) { extra = sostener(); if (!extra) return null; }
    if (!juntas && n.armonia >= 4 && !poli && (acordal || !foco || !/^int|^patron/.test(foco))) engrosar();

    marcas();
    const voces = usadas.map((h, i) => ({ pent: i + 1, mano: h, compases: ev[h] }));
    if (extra) voces.push({ pent: usadas.indexOf(guia) + 1, mano: guia, compases: extra });
    const claves = {}; usadas.forEach((h, i) => { claves[i + 1] = h === 'd' ? 'G' : 'F'; });
    const seña = canta.some((h, c) => ev[h][c].some(e => e.x && e.x.some(o => mod7(o.dia - T.tonica) === A.MODOS[T.modo].seña)));
    const nomT = LETRA[T.tonica] + ({ 1: ' sostenido', '-1': ' bemol' }[lc.altArmadura(T.armadura, T.tonica)] || '') + (seña ? { mayor: ' mayor', menor: ' menor', eolico: ' menor', dorico: ' dórico', frigio: ' frigio', lidio: ' lidio', mixolidio: ' mixolidio' }[T.modo] : '');
    const ej = {
      version: lc.VERSION, semilla: p.semilla, titulo: R.de(TITULOS[car]) + ' en ' + nomT, caracter: car, compas, armadura: T.armadura, modo: T.modo, tempo: p.tempo || TEMPO[car] - (n.densidad >= 4 || n.ritmo >= 8 ? 10 : 0) - (compas[1] === 8 ? 12 : 0), compases: N, claves,
      voces: voces.map(v => ({ pent: v.pent, mano: v.mano, compases: v.compases.map(evs => evs.map(e => { const s = { d: e.d }; if (e.x) s.n = e.x.map(o => lc.nombreNota(o.dia, o.alt)); ['lig', 'art', 'din', 'dedo', 'fraseo'].forEach(k => { if (e[k]) s[k] = e[k]; }); return s; })) })),
      params: JSON.parse(JSON.stringify(p)), habilidades: [], razon: ''
    };
    return { ej, textura: textura && textura.id };

    /* ---------- ayudas ---------- */
    function elegirTextura() {
      const tope = lc.ritmo.topeAtaques(compas, n.densidad), k = compas.join('/'), quiere = { 'man.paralelo': ['paralelo', 'paralelo10'], 'man.contrario': ['contrario'], 'man.sostenida': ['pedal', 'bajo'], 'poli.dos-voces': ['pedal'], 'arm.intervalo': [], 'arm.acorde': [] }[foco];
      const nivelR = foco === 'rit.basico' ? 1 : n.ritmo;
      let l = TEXTURAS.filter(t => t[1] <= n.coordinacion && t[2] <= n.independencia && t[3] <= nivelR && (!quiere || quiere.includes(t[0]))).map(t => [{ id: t[0] }, t[4] * Math.pow(t[1] + t[2], 1.3) * (car === 'contrapunto' && ['imitacion', 'contrapunto', 'contrario'].includes(t[0]) ? 5 : 1)]);
      if (foco === 'man.juntas' && n.coordinacion > 1) l = l.filter(x => !['pedal', 'huecos'].includes(x[0].id));
      if (foco === 'man.ritmos') l = l.filter(x => ['imitacion', 'contrapunto', 'bajo'].includes(x[0].id));
      if (!quiere || !quiere.length) {
        const pats = A.PATRONES.filter(q => q.c === k && q.r <= nivelR && q.ind <= n.independencia && q.coo <= n.coordinacion && q.arm <= n.armonia && q.ev.filter(e => e[1]).length <= tope &&
          (foco === 'arm.acorde' ? q.arm === 5 : foco === 'arm.intervalo' ? q.arm === 4 : true) && (foco === 'man.ritmos' || foco === 'man.juntas' ? q.ind > 1 : true) && (q.arm < 4 || n.extension > 1));
        if (pats.length) { const pat = R.pesado(pats.map(q => [q, q.w * (1 + q.ind) * (q.arm >= 4 ? 1.5 : 1) * (q.nota && q.nota === car ? 2.5 : 1)])); l.push([{ id: 'acomp', pat }, quiere ? 1 : (car === 'contrapunto' ? .2 : 1.6) * Math.pow(pat.ind + pat.coo, 1.3)]); }
      }
      return l.length ? R.pesado(l) : null;
    }
    function lineal(h) { // eventos de una mano con su momento
      const f = []; for (let c = 0; c < N; c++) { let q = 0; (ev[h][c] || []).forEach((e, j) => { f.push({ e, c, qc: q, q: c * largo + q, j }); q += e.d; }); } return f;
    }
    function alteraciones() {
      if (n.armonia < 3) return;
      const busca = foco === 'alt.accidental', cromo = busca || (T.modo === 'menor' || T.modo === 'mayor') && R() < .5; let quedan = busca ? 2 + Math.floor(N / 4) : Math.ceil(N / 8);
      usadas.forEach(h => {
        const l = lineal(h).filter(x => x.e.x), sube = [];
        l.forEach((x, i) => {
          const a = l[i - 1], b = l[i + 1]; if (!b || x.e.lig || a && a.e.lig || b.c - x.c > 1) return;
          const d = x.e.x[0].dia, s = b.e.x[0].dia, y = x.e.x[0].alt + 1; if (s !== d + 1 || y > 1 || y === 1 && [2, 6].includes(mod7(d))) return;
          if (midi(s, b.e.x[0].alt) - midi(d, x.e.x[0].alt) !== 2) return;
          if (a) { const g = Math.abs(a.e.x[0].dia - d), t = Math.abs(midi(d, y) - midi(a.e.x[0].dia, a.e.x[0].alt)); if (g === 1 && t === 3 || g >= 2 && [6, 8, 10].includes(t) && g < 5) return; if (g === 0 && !busca) return; if (g > 4) return; }
          // nada del mismo grado sin alterar antes o después en el compás, salvo que se busque
          if (l.some(o => o !== x && o.c === x.c && o.e.x[0].dia === d) && !(busca && R() < .15)) return;
          const sens = T.modo === 'menor' && mod7(d - T.tonica) === 6;
          if (sens) x.e.x[0].alt = y; else if (cromo && !(i === 0) && !lc.ritmo.fuerte(compas, x.qc)) sube.push([x, y]);
        });
        while (sube.length && quedan > 0) { const [[x, y]] = sube.splice(Math.floor(R() * sube.length), 1); x.e.x[0].alt = y; quedan--; }
      });
    }
    function altPorCompas() {
      const m = Array.from({ length: N }, () => ({}));
      usadas.forEach(h => lineal(h).forEach(x => (x.e.x || []).forEach(o => { const g = mod7(o.dia); m[x.c][g] = g in m[x.c] && m[x.c][g] !== o.alt ? null : o.alt; })));
      return (c, d, dominante) => { const g = mod7(d); if (g in m[c]) return m[c][g] === altA(d) || T.modo === 'menor' && mod7(d - T.tonica) === 6 ? m[c][g] : null; if (T.modo === 'menor' && dominante && mod7(d - T.tonica) === 6) return altA(d) + 1; return altA(d); };
    }
    function comoVoz(h) { // notas que suenan en una mano, con ligaduras sumadas
      const f = []; let u = null; lineal(h).forEach(x => { if (!x.e.x) { u = null; return; } const y = x.e.x[0]; if (u && u.lig) { u.d += x.e.d; u.lig = x.e.lig; } else f.push(u = { q: x.q, c: x.c, qc: x.qc, d: x.e.d, dia: y.dia, alt: y.alt, m: midi(y.dia, y.alt), lig: x.e.lig, e: x.e }); }); return f;
    }
    function otraMano() {
      const id = textura.id;
      if (id === 'paralelo') {
        const o = OTRA[guia], dz = pos[o] - pos[guia];
        ev[o] = ev[guia].map(evs => evs.map(e => ({ d: e.d, lig: e.lig, x: e.x && e.x.map(z => ({ dia: z.dia + dz, alt: z.alt })) }))); return true;
      }
      if (id === 'acomp') return acompanar();
      const pedalFijo = R() < (N === 4 ? .35 : .1); // a veces la misma nota de principio a fin; a veces el bajo respira
      const libreSalto = n.independencia >= 2 ? Math.max(salto, 4) : salto, propio = {};
      const ritmoOtra = c => {
        const f = mel.filas[c].ritmo, ult = c === N - 1;
        if (id === 'contrario' || id === 'paralelo10') return f;
        if (id === 'pedal' || ult && id !== 'contrapunto') return { p: [largo], lig: [] };
        if (id === 'huecos') return lc.ritmo.huecos(f, compas);
        if (id === 'imitacion' || id === 'bajo') {
          if (id === 'imitacion' && c === 0) return { p: [-largo], lig: [] };
          const at = lc.ritmo.ataques(f.p, f.lig), m = { 48: [24, 24], 36: compas[1] === 8 ? [18, 18] : [24, 12], 24: [12, 12] }[largo], ok = n.coordinacion > 2 || at.includes(m[0]) && !(ligar.has(c) && n.coordinacion < 3);
          const cl = F[c].cad || F[c].m + F[c].op; if (!(cl in propio)) propio[cl] = R() < .72; return { p: ok && propio[cl] ? m : [largo], lig: [] };
        }
        const cl = ult ? 'fin' : F[c].cad || F[c].m || F[F[c].copia].m || 'O';
        if (!propio[cl]) { // ritmo propio que se mueve donde la melodía descansa
          const at = new Set(lc.ritmo.ataques(f.p, f.lig)); let mejor = null;
          for (let v = 0; v < 10; v++) { const r = ult ? lc.ritmo.cadencia(R, base) : lc.ritmo.elegir(R, Object.assign({}, base, { foco: rit === 'rit.basico' ? rit : null })), b = lc.ritmo.ataques(r.p, r.lig), jn = b.filter(q => at.has(q)).length, k = jn * .9 + Math.max(0, b.length - at.size - 1) + (b.length < 2 ? 1 : 0) + (r.p[0] < 0 ? .6 : 0) + R(); if (!mejor || k < mejor.k) mejor = { r, k }; }
          propio[cl] = mejor.r;
        }
        return propio[cl];
      };
      for (const h of new Set(canta.map(x => OTRA[x]))) {
        const mios = [], otra = comoVoz(OTRA[h]).filter(g => canta[g.c] === OTRA[h]);
        for (let c = 0; c < N; c++) {
          if (canta[c] === h) { comoVoz(h).filter(g => g.c === c).forEach(g => mios.push({ q: g.q, qc: g.qc, c, d: g.d, fijo: { dia: g.dia, alt: g.alt } })); continue; }
          const r = ritmoOtra(c); let q = 0, liga = false; ev[h][c] = [];
          r.p.forEach((d, j) => {
            const e = { d: Math.abs(d), x: null, lig: r.lig.includes(j) && d > 0 }; ev[h][c].push(e);
            if (d > 0) { const v = [vent[h][c], vent[h][c] + wide[h] - 1]; if (liga) { const u = mios[mios.length - 1]; u.d += d; u.es.push(e); } else mios.push({ q: c * largo + q, qc: q, c, d, vent: v, es: [e], solo: id === 'pedal' && c < N - 1 ? soloPedal(v, c, pedalFijo) : null }); }
            liga = d > 0 && r.lig.includes(j); q += Math.abs(d);
          });
        }
        const s = A.segundaVoz(R, { huecos: mios, otra, abajo: h === 'i', salto: id === 'pedal' ? 7 : libreSalto, compas, alt: (c, d) => altEn(c, d, raices[c] === 4), acordes: planAc, tonica: T.tonica, contrario: id === 'contrario', paralelo: id === 'paralelo10', pedal: id === 'pedal' && (pedalFijo), cierre: cierre === 'C' && canta[N - 1] !== h ? T.tonica : undefined });
        if (!s) return false;
        s.forEach((nota, k) => { if (mios[k].es) mios[k].es.forEach(e => { e.x = [{ dia: nota.dia, alt: nota.alt }]; }); });
      }
      return true;
    }
    function soloPedal(v, c, pedalFijo) { const l = []; for (let d = v[0]; d <= v[1]; d++) { const g = mod7(d - T.tonica); if (g === 0 || g === 4 || salto >= 2 && raices[c] !== 0 && mod7(d - planAc[c]) === 0) l.push(d); } if (salto < 4 || pedalFijo) { const t = l.filter(d => mod7(d - T.tonica) === 0), cerca = t.length ? t[0] : l[0]; const m = []; for (let d = v[0]; d <= v[1]; d++) if (Math.abs(d - cerca) <= (pedalFijo ? 0 : salto)) m.push(d); return m; } return l.length ? l : null; }
    function acompanar() {
      const pat = textura.pat, sept = n.armonia >= 6, tam = Math.max(...pat.ev.map(e => e[1].length)), tope = Math.max(salto, 4);
      for (const h of new Set(canta.map(x => OTRA[x]))) {
        const otra = comoVoz(OTRA[h]); let antes = null, anterior = -1;
        for (let c = 0; c < N; c++) {
          if (canta[c] === h) { antes = null; continue; }
          const v = [vent[h][c], vent[h][c] + wide[h] - 1], ult = c === N - 1; let mejor = null;
          const suenan = otra.filter(g => g.q < (c + 1) * largo && g.q + g.d > c * largo);
          const raicesPos = ult && cierre === 'C' ? [0] : ult ? [4, raices[c], 0] : A.MODOS[T.modo].acordes;
          for (const g of raicesPos) {
            const rz = mod7(T.tonica + g), ac = A.disponer(rz, v, tam === 3 ? 7 : tope, sept && g === 4 && tam > 1); if (!ac || ac.length < Math.min(tam, 2) || tam === 3 && ac.length < 3) continue;
            const altDe = d => altEn(c, d, g === 4); if (ac.some(d => altDe(d) === null)) continue;
            const evs = ult ? A.aplicar({ ev: [[largo, tam === 1 ? 'B' : tam === 2 ? 'BA' : 'BMA']] }, ac, altDe) : A.aplicar(pat, ac, altDe);
            let k = (g === raices[c] ? 0 : 1.2) + (c === 0 && g !== 0 ? 3 : 0) + (raicesPos.indexOf(g) * .15) + (mod7(ac[0] - rz) === 0 ? 0 : .4), q = c * largo, mal = false;
            evs.forEach(e => {
              if (e.x) for (const s of suenan) {
                if (s.q >= q + e.d || s.q + s.d <= q) continue; const t = Math.max(q, s.q), f = lc.ritmo.fuerte(compas, t % largo);
                for (const o of e.x) { const m = midi(o.dia, o.alt); if (h === 'i' ? m >= s.m : m <= s.m) { mal = true; break; } const r = A.roce(m, s.m), i = Math.abs(m - s.m) % 12; if (f && (r === 9 || r === 7 && s.q === q && !sept) || i === 1 && s.q === q) mal = true; k += r * (f ? .5 : s.q === q ? .3 : .08); }
              }
              q += e.d;
            });
            if (mal) continue;
            if (antes) { const f = l => h === 'i' ? l[0].dia : l[l.length - 1].dia, a = f(antes), b = f(evs.find(e => e.x).x); if (Math.abs(a - b) > tope) continue; k += Math.abs(a - b) * .1; }
            k += R() * .5; if (g === anterior && !ult) k += tam === 3 ? 1.3 : .5; if (!mejor || k < mejor.k) mejor = { k, evs, g };
          }
          if (!mejor) return false; ev[h][c] = mejor.evs; anterior = mejor.g; antes = mejor.evs.filter(e => e.x).pop().x;
        }
      }
      return true;
    }
    /* segunda voz dentro de la misma mano: notas largas bajo (o sobre) el canto */
    function sostener() {
      const h = guia, otra = comoVoz(h), mios = [], sal = [], mitad = R() < .5;
      for (let c = 0; c < N; c++) {
        const t = otra.filter(g => g.q < (c + 1) * largo && g.q + g.d > c * largo).map(g => g.dia); if (!t.length) return null;
        const lo = Math.max(vent[h][c], Math.max(...t) - 7), hi = Math.min(vent[h][c] + wide[h] - 1, Math.min(...t) + 7), v = h === 'd' ? [lo, Math.min(...t) - 1] : [Math.max(...t) + 1, hi]; if (v[0] > v[1]) return null;
        const p2 = c === N - 1 || !mitad || largo === 36 && compas[1] === 4 ? [largo] : [largo / 2, largo / 2]; let q = 0; sal[c] = p2.map(d => { const e = { d, x: null }; mios.push({ q: c * largo + q, qc: q, c, d, vent: v, e, libre: true }); q += d; return e; });
      }
      const s = A.segundaVoz(R, { huecos: mios, otra, abajo: h === 'd', salto: 7, compas, alt: (c, d) => altEn(c, d, raices[c] === 4), acordes: planAc, tonica: T.tonica });
      if (!s) return null; s.forEach((o, k) => { mios[k].e.x = [o]; }); return sal;
    }
    /* dos o tres notas a la vez en los apoyos de una sola mano */
    function engrosar() {
      const tri = foco === 'arm.acorde', solo2 = foco === 'arm.intervalo';
      usadas.forEach(h => {
        const l = lineal(h).filter(x => x.e.x), s = h === 'd' ? -1 : 1;
        l.forEach((x, i) => {
          const fin = i === l.length - 1, ap = lc.ritmo.fuerte(compas, x.qc) && x.e.d >= 12; if (x.e.lig || i && l[i - 1].e.lig || !(ap || (tri || solo2) && x.e.d >= 24)) return;
          if (!(tri || solo2) && !(fin || x.e.d >= 24 && R() < .6 || R() < .25)) return;
          const m0 = x.e.x[0], lo = vent[h][x.c], hi = lo + wide[h] - 1, dentro = d => d >= lo && d <= hi, nota = d => ({ dia: d, alt: altEn(x.c, d, raices[x.c] === 4) });
          let op = [];
          if (!solo2 && n.armonia >= 5) [[2, 4], [3, 5], [2, 5]].forEach(([a, b]) => { const y = nota(m0.dia + s * a), z = nota(m0.dia + s * b); if (!dentro(y.dia) || !dentro(z.dia) || y.alt === null || z.alt === null) return; const tr = [m0, y, z].sort((u, v) => u.dia - v.dia), ms = tr.map(o => midi(o.dia, o.alt)), iv = [ms[1] - ms[0], ms[2] - ms[1]].join(); const okT = ['4,3', '3,4', '3,5', '5,4', '4,5', '5,3']; if (!okT.includes(iv)) return; const rz = iv === '4,3' || iv === '3,4' ? tr[0] : iv === '5,4' || iv === '5,3' ? tr[1] : tr[2]; op.push([tr, (mod7(rz.dia) === planAc[x.c] ? 3 : 1) * (fin && mod7(rz.dia - T.tonica) ? .1 : 1)]); });
          if (!tri && (!op.length || R() < .4)) { op = []; [2, 5, 3, 4].forEach((a, k) => { const y = nota(m0.dia + s * a); if (!dentro(y.dia) || y.alt === null) return; const t = Math.abs(midi(m0.dia, m0.alt) - midi(y.dia, y.alt)) % 12; if (![3, 4, 7, 8, 9].includes(t)) return; op.push([[m0, y].sort((u, v) => u.dia - v.dia), [3, 2, 0, .7][k] * (mod7(y.dia - planAc[x.c]) % 2 === 0 ? 1.5 : .8)]); }); }
          op = op.filter(o => o[1] > 0); if (op.length) x.e.x = R.pesado(op).map(o => ({ dia: o.dia, alt: o.alt }));
        });
      });
    }
    function marcas() {
      const t = n.tecnica, suave = car === 'cantable' || car === 'modal' || car === 'vals' || car === 'contrapunto', pica = t >= 3 && (!suave || R() < .35) ? R.de(['a', 'b']) : null;
      const letra = c => F[c].m || (F[c].copia !== undefined ? F[F[c].copia].m : 'fin');
      const dosComp = R() < (suave ? .7 : .3);
      if (t >= 2) {
        const lin = !juntas || !FRASEO_DOS_MANOS || textura.id === 'acomp' || textura.id === 'pedal' || textura.id === 'huecos' ? [null] : usadas;
        const lineas = lin[0] === null ? [canta.map((h, c) => [h, c])] : lin.map(h => canta.map((_, c) => [h, c]));
        lineas.forEach(cs => {
          let ab = null, ul = null; const cierra = () => { if (ab && ul && ab !== ul) { ab.fraseo = 'ini'; ul.fraseo = 'fin'; } ab = ul = null; };
          cs.forEach(([h, c]) => {
            if (F[c].inicio || !dosComp || c % 2 === 0 && N % 3 || c && cs[c - 1][0] !== h) { if (!(ul && ul.lig)) cierra(); }
            const seca = pica && letra(c) === pica && h === canta[c];
            ev[h][c].forEach((e, j) => {
              if (!e.x) { cierra(); return; }
              const viene = j ? ev[h][c][j - 1].lig : c && ev[h][c - 1] && ev[h][c - 1][ev[h][c - 1].length - 1].lig;
              if (seca && e.d <= 12 && !e.lig && !viene) { cierra(); e.art = 'stacc'; return; }
              if (!ab) ab = e; ul = e;
            });
          });
          cierra();
        });
      }
      if (t >= 4) {
        const h0 = c => ev[canta[c]][c];
        for (let c = 0; c < N; c++) { if (suave) { const e = h0(c).find(x => x.x && x.d >= 24); if (e && !e.art && c % 2 && !e.lig) e.art = 'ten'; } else { const e = h0(c)[0]; if (e.x && !e.art && (c % 2 === 0) && !(c && ligar.has(c))) e.art = 'accent'; const s = h0(c).find((x, j) => j && x.x && x.d === 12 && !x.art && n.ritmo >= 6 && h0(c)[j - 1].d === 6); if (s) s.art = 'accent'; } }
      }
      if (t >= 5 && juntas && ['acomp', 'huecos', 'bajo'].includes(textura.id)) for (let c = 0; c < N - 1; c++) ev[OTRA[canta[c]]][c].forEach((e, j) => { if (e.x && e.d <= 12 && !e.fraseo && (j || textura.id !== 'acomp')) e.art = 'stacc'; });
      if (n.visual >= 2) {
        const cada = n.visual === 2 ? 99 : n.visual === 3 ? (N === 6 ? 3 : 4) : 2, seq = R.de([['mf', 'p', 'f', 'mp'], ['p', 'mf', 'mp', 'f'], ['mp', 'f', 'p', 'mf'], ['f', 'p', 'mf', 'p']]);
        for (let c = 0, k = 0; c < N; c += cada, k++) if (n.visual < 4 || c % 4 === 0 || N - c > 1) { const e = ev[canta[c]][c].find(x => x.x); if (e) e.din = seq[k % 4]; }
      }
      if (n.visual < 3 && !poli) usadas.forEach(h => {
        let previo = null; for (let c = 0; c < N; c++) { const cambia = previo !== null && vent[h][c] !== previo; const e = (ev[h][c] || []).find(x => x.x); if (!e) continue; if (previo === null || n.visual === 1 && cambia) if (e.x.length === 1) { const lo = vent[h][c], w = wide[h], i = e.x[0].dia - lo; e.dedo = h === 'd' ? (i === w - 1 && w > 4 ? 5 : Math.min(4, i + 1)) : w === 3 ? 3 - i : i === 0 ? 5 : i === w - 1 ? 1 : Math.min(4, w - i); } previo = vent[h][c]; }
      });
    }
  }

  /* ¿el ejercicio usa de verdad lo que se pidió? (solo guía los primeros intentos) */
  function desaprovecha(ej, ef) {
    const n = ef.niveles, M = lc.ataquesPorMano(ej), W = L.ventana[n.extension], sitio = Math.min(...Object.keys(M).map(k => { const z = L[k === 'd' ? 'sol' : 'fa'][k === 'd' ? n.sol : n.fa]; return z[1] - z[0] + 1; })), w = Math.min(W, sitio); let salta = 0, amplio = 0, cambia = 0;
    Object.keys(M).forEach(k => { const l = M[k]; l.forEach((u, i) => { if (i) salta = Math.max(salta, Math.abs(u.linea - l[i - 1].linea)); }); const t = l.map(u => u.linea); amplio = Math.max(amplio, Math.max(...t) - Math.min(...t) + 1); cambia += lc.cambiosDe(l, W).length; });
    const e = new Set(); ej.voces.forEach(v => v.compases.forEach(c => { lc.ritmo.etiquetas(c.map(x => x.n ? x.d : -x.d), ej.compas, c.map((x, i) => x.lig ? i : -1).filter(i => i >= 0)).forEach(t => e.add(t)); }));
    if (n.melodia > 1 && salta < Math.min(L.salto[n.melodia], w - 1) - (n.melodia > 4 ? 2 : 0)) return 'melodia';
    if (n.desplazamientos > 1 && !cambia && sitio > W + 1) return 'desplazamientos';
    if (amplio < Math.min(w, 6) - 1) return 'extension';
    const r = n.ritmo; if (ef.foco && /^rit/.test(ef.foco) || r >= 8 && n.densidad < 3) return null;
    if (r === 2 && !e.has('silencio') && !e.has('puntillo') || r === 3 && !e.has('corchea') || r === 4 && !e.has('puntillo') || r === 5 && !e.has('ligadura') && !e.has('silencio') || r === 6 && !e.has('sincopa') || r === 7 && !e.has('compuesto') && !e.has('sincopa') || r === 8 && !e.has('semicorchea') || r === 9 && !e.has('tresillo') && !e.has('compuesto')) return 'ritmo';
    return null;
  }

  const numero = s => { if (typeof s === 'number') return s >>> 0; let a = 2166136261; for (const c of String(s)) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return a >>> 0; };
  const mezcla = (a, b) => { let h = Math.imul(a ^ (a >>> 16), 0x85ebca6b) ^ Math.imul(b + 1, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 13), 0x27d4eb2f); return (h ^ (h >>> 16)) >>> 0; };
  let ultimo = null; // cuántos intentos costó el último y por qué se descartaron (para las pruebas)
  function generar(p) {
    const ef = lc.efectiva(p), sem = numero(p.semilla === undefined ? 1 : p.semilla), motivos = {};
    const cuenta = m => { motivos[m] = (motivos[m] || 0) + 1; };
    if (p.semilla === undefined) p = Object.assign({}, p, { semilla: 1 });
    for (let k = 0; k < 400; k++) {
      const R = lc.azar(mezcla(sem, k));
      const r = intento(R, ef, p, k); if (!r) { cuenta('sin salida'); continue; }
      if (k < 40) { const d = desaprovecha(r.ej, ef); if (d) { cuenta('poco ' + d); continue; } }
      const v = lc.validar(r.ej); if (!v.ok) { cuenta(v.errores[0]); continue; }
      const ras = lc.rasgos(r.ej); if (p.foco && contar(ras, p.foco) < minimoFoco(p.foco)) { cuenta('foco'); continue; }
      r.ej.habilidades = [...new Set(ras.flat())].sort();
      ultimo = { intentos: k + 1, motivos, textura: r.textura }; return r.ej;
    }
    ultimo = { intentos: 400, motivos };
    throw new Error('No salió un ejercicio válido: ' + JSON.stringify(motivos));
  }
  Object.assign(lc, { generar, ultimoIntento: () => ultimo, contarFoco: (ej, foco) => contar(lc.rasgos(ej), foco), minimoFoco });
  if (typeof module !== 'undefined' && module.exports) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
