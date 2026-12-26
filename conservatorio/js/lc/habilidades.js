/* Lectura continua · catálogo de habilidades y rasgos de cada nota. Necesita nucleo.js. */
(function (raiz) {
  const nodo = typeof module !== 'undefined' && module.exports;
  const lc = nodo ? require('./nucleo.js') : raiz.CONS.lc;

  const H = {};
  // id, nombre, cómo se dice en el comentario, requiere, dimensión, nivelMin
  const h = (id, nombre, frase, requiere, dimension, nivelMin) => { H[id] = { nombre, frase, requiere, dimension, nivelMin }; };
  h('int.repetida', 'nota repetida', 'las notas repetidas', [], 'melodia', 1);
  h('int.2', 'segundas', 'las segundas', ['int.repetida'], 'melodia', 1);
  h('int.3', 'terceras', 'las terceras', ['int.2'], 'melodia', 2);
  h('int.salto', 'saltos de 4ª y 5ª', 'los saltos de cuarta y quinta', ['int.3'], 'melodia', 3);
  h('int.grande', 'saltos grandes', 'los saltos grandes', ['int.salto'], 'melodia', 5);
  h('patron.escala', 'escalas', 'las escalas', ['int.2'], 'melodia', 2);
  h('patron.secuencia', 'secuencias', 'las secuencias', ['int.3'], 'melodia', 4);
  h('sol.centro', 'sol: centro', 'las notas centrales de la clave de sol', [], 'sol', 1);
  h('sol.bajo', 'sol: bajas', 'las notas bajas de la clave de sol', ['sol.centro'], 'sol', 4);
  h('sol.alto', 'sol: altas', 'las notas altas de la clave de sol', ['sol.centro'], 'sol', 5);
  h('fa.centro', 'fa: centro', 'las notas centrales de la clave de fa', [], 'fa', 1);
  h('fa.grave', 'fa: graves', 'las notas graves de la clave de fa', ['fa.centro'], 'fa', 4);
  h('fa.agudo', 'fa: agudas', 'las notas agudas de la clave de fa', ['fa.centro'], 'fa', 5);
  h('alt.armadura', 'armadura', 'las notas de la armadura', ['int.3'], 'armonia', 2);
  h('alt.accidental', 'alteraciones', 'las alteraciones', ['alt.armadura'], 'armonia', 3);
  h('pos.cambio', 'cambios de posición', 'los cambios de posición', ['int.salto'], 'desplazamientos', 3);
  h('rit.basico', 'figuras básicas', 'las figuras básicas', [], 'ritmo', 1);
  h('rit.silencio', 'silencios', 'las entradas después de un silencio', ['rit.basico'], 'ritmo', 2);
  h('rit.corchea', 'corcheas', 'las corcheas', ['rit.basico'], 'ritmo', 3);
  h('rit.puntillo', 'puntillo', 'los puntillos', ['rit.corchea'], 'ritmo', 4);
  h('rit.ligadura', 'ligaduras', 'las ligaduras', ['rit.basico'], 'ritmo', 5);
  h('rit.sincopa', 'síncopa', 'las síncopas', ['rit.ligadura', 'rit.corchea'], 'ritmo', 6);
  h('rit.semicorchea', 'semicorcheas', 'las semicorcheas', ['rit.corchea'], 'ritmo', 8);
  h('rit.tresillo', 'tresillos', 'los tresillos', ['rit.corchea'], 'ritmo', 9);
  h('rit.compuesto', 'compás compuesto', 'el compás compuesto', ['rit.corchea'], 'ritmo', 7);
  h('man.alternas', 'manos alternas', 'los relevos entre las manos', ['sol.centro', 'fa.centro'], 'coordinacion', 1);
  h('man.juntas', 'manos juntas', 'los ataques con las dos manos', ['man.alternas'], 'coordinacion', 2);
  h('man.paralelo', 'movimiento paralelo', 'el movimiento paralelo', ['man.juntas'], 'coordinacion', 3);
  h('man.contrario', 'movimiento contrario', 'el movimiento contrario', ['man.juntas'], 'coordinacion', 3);
  h('man.sostenida', 'una mano sostiene', 'tocar mientras la otra mano sostiene', ['man.juntas'], 'independencia', 2);
  h('man.ritmos', 'ritmos distintos', 'los ritmos distintos entre las manos', ['man.sostenida'], 'independencia', 4);
  h('arm.intervalo', 'intervalos a la vez', 'los intervalos tocados a la vez', ['int.3'], 'armonia', 4);
  h('arm.acorde', 'acordes', 'los acordes', ['arm.intervalo'], 'armonia', 5);
  h('poli.dos-voces', 'dos voces en una mano', 'las dos voces en una mano', ['man.sostenida'], 'independencia', 6);

  const base = id => id.split('@')[0];
  const habilidad = id => H[base(id)];
  /* 'int.3@fa' -> 'las terceras en la izquierda' */
  function decir(id) {
    const [b, clave] = id.split('@');
    return H[b].frase + (clave ? ' en la ' + (clave === 'fa' ? 'izquierda' : 'derecha') : '');
  }

  function rasgos(ej) {
    const notas = lc.notasDe(ej), R = notas.map(() => new Set());
    const pulso = lc.pulso(ej.compas), largo = lc.largoCompas(ej.compas);
    const clave = n => ej.claves[n.pent] === 'F' ? 'fa' : 'sol';
    // notas agrupadas por ataque dentro de cada voz
    const voces = ej.voces.map((v, iv) => {
      const g = [];
      notas.forEach((n, i) => {
        if (n.voz !== iv) return;
        const u = g[g.length - 1];
        if (u && u.q === n.q) { u.ids.push(i); u.d = Math.max(u.d, n.d); } else g.push({ q: n.q, d: n.d, ids: [i], mano: v.mano, iv });
      });
      g.forEach(x => { const d = x.ids.map(i => lc.leerNota(notas[i].nota).dia); x.dia = v.mano === 'i' ? Math.min(...d) : Math.max(...d); });
      return g;
    });
    // inicios precedidos de silencio
    const trasSilencio = new Set();
    ej.voces.forEach((v, iv) => {
      let q = 0, callado = false;
      v.compases.forEach(evs => evs.forEach(ev => { if (!ev.n || !ev.n.length) callado = true; else { if (callado) trasSilencio.add(iv + ':' + q); callado = false; } q += ev.d; }));
    });

    voces.forEach(g => {
      const dirs = [];
      let lo = null, hi = null;
      g.forEach((x, k) => {
        const antes = g[k - 1], salto = antes ? x.dia - antes.dia : null;
        dirs.push(salto);
        x.ids.forEach(i => {
          const n = notas[i], p = lc.leerNota(n.nota), c = clave(n), S = R[i];
          if (salto !== null) {
            const a = Math.abs(salto);
            S.add((a === 0 ? 'int.repetida' : a === 1 ? 'int.2' : a === 2 ? 'int.3' : a <= 4 ? 'int.salto' : 'int.grande') + '@' + c);
          }
          if (c === 'sol') S.add(p.midi < 60 ? 'sol.bajo' : p.midi > 79 ? 'sol.alto' : 'sol.centro');
          else S.add(p.midi < 48 ? 'fa.grave' : p.midi >= 60 ? 'fa.agudo' : 'fa.centro');
          if (p.alt !== lc.altArmadura(ej.armadura, p.grado)) S.add('alt.accidental');
          else if (p.alt) S.add('alt.armadura');

          const d = n.ev.d;
          if ([12, 24, 36, 48, 72].includes(d)) S.add('rit.basico');
          if (d === 6) S.add('rit.corchea');
          if (d === 18 || d === 9) S.add('rit.puntillo');
          if (d === 3) S.add('rit.semicorchea');
          if (d === 8 || d === 4) S.add('rit.tresillo');
          if (pulso === 18) S.add('rit.compuesto');
          if (n.d > d) S.add('rit.ligadura');
          if (n.qc % pulso && n.qc % pulso + n.d > pulso) S.add('rit.sincopa');
          if (trasSilencio.has(n.voz + ':' + n.q)) S.add('rit.silencio');
          if (x.ids.length === 2) S.add('arm.intervalo');
          if (x.ids.length > 2) S.add('arm.acorde');
        });
        if (salto !== null && Math.abs(salto) === 1 && Math.abs(dirs[k - 1] || 0) === 1 && dirs[k - 1] === salto) x.ids.forEach(i => R[i].add('patron.escala'));
        if (k >= 7) { // cuatro notas que repiten, a otra altura, el dibujo de las cuatro anteriores
          const a = dirs.slice(k - 2, k + 1), b = dirs.slice(k - 6, k - 3);
          if (a.some(v => v) && a.join() === b.join() && g[k - 3].dia !== g[k - 7].dia) x.ids.forEach(i => R[i].add('patron.secuencia'));
        }
        if (lo === null) lo = hi = x.dia;
        else if (Math.max(hi, x.dia) - Math.min(lo, x.dia) > 4) { x.ids.forEach(i => R[i].add('pos.cambio')); lo = hi = x.dia; }
        else { lo = Math.min(lo, x.dia); hi = Math.max(hi, x.dia); }
      });
    });

    const grupos = voces.flat().sort((a, b) => a.q - b.q);
    const dosManos = new Set(grupos.map(g => g.mano)).size > 1;
    const enCompas = (mano, c) => grupos.filter(g => g.mano === mano && Math.floor(g.q / largo) === c).map(g => g.q);
    const marcar = (x, id) => x.ids.forEach(i => R[i].add(id));
    grupos.forEach(x => {
      // dos voces en la misma mano
      if (grupos.some(y => y.mano === x.mano && y.iv !== x.iv && y.q < x.q + x.d && x.q < y.q + y.d)) marcar(x, 'poli.dos-voces');
      if (!dosManos) return;
      const otras = grupos.filter(y => y.mano !== x.mano);
      const juntas = otras.find(y => y.q === x.q), sostiene = otras.find(y => y.q < x.q && y.q + y.d > x.q);
      if (juntas) {
        marcar(x, 'man.juntas');
        const dir = y => { const g = voces[y.iv], k = g.indexOf(y); return k > 0 ? Math.sign(y.dia - g[k - 1].dia) : 0; };
        const a = dir(x), b = dir(juntas);
        if (a && b) marcar(x, a === b ? 'man.paralelo' : 'man.contrario');
      }
      if (sostiene) marcar(x, 'man.sostenida');
      if (juntas || sostiene) {
        const c = Math.floor(x.q / largo), a = enCompas(x.mano, c), b = enCompas(x.mano === 'd' ? 'i' : 'd', c);
        if (a.length > 1 && b.length > 1 && a.join() !== b.join()) marcar(x, 'man.ritmos');
      } else {
        const previo = grupos.filter(y => y.q < x.q).pop();
        if (previo && previo.mano !== x.mano) marcar(x, 'man.alternas');
      }
    });
    return R.map(s => [...s]);
  }

  Object.assign(lc, { HABILIDADES: H, habilidad, decirHabilidad: decir, rasgos });
  if (nodo) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
