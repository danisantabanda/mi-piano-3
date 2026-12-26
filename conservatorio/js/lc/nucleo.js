/* Lectura continua · núcleo común. Funciona en el navegador y en Node (require).
   FORMATO DE UN EJERCICIO (la única fuente de verdad: se ve, se oye, se corrige, se analiza y se exporta desde aquí)
   { version, semilla, titulo, caracter,
     compas: [4, 4], armadura: 0 (quintas, -7..7), modo: 'mayor', tempo: 60, compases: 4,
     claves: { 1: 'G', 2: 'F' },               // clave de cada pentagrama que exista (1, o 1 y 2)
     voces: [ { pent: 1, mano: 'd', compases: [ [evento, ...], ... ] }, ... ],   // cada compás de cada voz va COMPLETO
     params: {...}, habilidades: [...], razon: '...' }
   evento = { d: duración en divisiones (negra = 12), n: ['C4','F#3','Bb2'] (vacío o ausente = silencio),
              lig: true (se liga con la siguiente), art: 'stacc'|'ten'|'accent', din: 'p'|'mp'|'mf'|'f', dedo: 1..5, fraseo: 'ini'|'fin' } */
(function (raiz) {
  const CONS = raiz.CONS || (raiz.CONS = { pantallas: {} });
  const lc = CONS.lc || (CONS.lc = {});
  const Q = 12; // divisiones por negra
  const PASOS = 'CDEFGAB';
  const SEMITONOS = [0, 2, 4, 5, 7, 9, 11];
  /* duraciones escribibles: divisiones -> [figura, puntillos, tresillo] */
  const FIGURAS = { 72: ['whole', 1], 48: ['whole', 0], 36: ['half', 1], 24: ['half', 0], 18: ['quarter', 1], 12: ['quarter', 0], 9: ['eighth', 1], 8: ['quarter', 0, 1], 6: ['eighth', 0], 4: ['eighth', 0, 1], 3: ['16th', 0] };

  function azar(semilla) { // mulberry32
    let a = semilla >>> 0;
    const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.de = l => l[Math.floor(f() * l.length)];
    f.entero = (a1, b) => a1 + Math.floor(f() * (b - a1 + 1));
    f.pesado = pares => { let x = f() * pares.reduce((s, p) => s + p[1], 0); for (const p of pares) if ((x -= p[1]) < 0) return p[0]; return pares[pares.length - 1][0]; };
    return f;
  }

  /* 'F#3' <-> partes. dia = índice diatónico (octava*7 + grado) */
  function leerNota(s) {
    const m = /^([A-G])(bb|##|b|#)?(-?\d)$/.exec(s);
    if (!m) throw new Error('Nota mal escrita: ' + s);
    const paso = m[1], alt = { bb: -2, b: -1, '#': 1, '##': 2 }[m[2]] || 0, oct = Number(m[3]), g = PASOS.indexOf(paso);
    return { paso, alt, oct, grado: g, dia: oct * 7 + g, midi: (oct + 1) * 12 + SEMITONOS[g] + alt };
  }
  const nombreNota = (dia, alt) => PASOS[((dia % 7) + 7) % 7] + ({ '-2': 'bb', '-1': 'b', 0: '', 1: '#', 2: '##' })[alt || 0] + Math.floor(dia / 7);
  /* alteración que pone la armadura sobre un grado (0 = C ... 6 = B) */
  function altArmadura(fifths, grado) {
    const sost = [3, 0, 4, 1, 5, 2, 6], bem = [6, 2, 5, 1, 4, 0, 3];
    if (fifths > 0) return sost.slice(0, fifths).includes(grado) ? 1 : 0;
    if (fifths < 0) return bem.slice(0, -fifths).includes(grado) ? -1 : 0;
    return 0;
  }
  const largoCompas = compas => compas[0] * 4 * Q / compas[1];
  const pulso = compas => (compas[1] === 8 && compas[0] > 3 && compas[0] % 3 === 0) ? Q * 3 / 2 : 4 * Q / compas[1];

  /* notas que hay que tocar, en orden: {voz, mano, pent, c, q (divisiones desde el inicio), qc (dentro del compás), d, midi, nota, ev}.
     Las notas de llegada de una ligadura no se vuelven a tocar (su duración se suma a la primera). */
  function notasDe(ej) {
    const largo = largoCompas(ej.compas), fuera = [];
    ej.voces.forEach((v, iv) => {
      const abiertas = new Map();
      v.compases.forEach((evs, c) => {
        let qc = 0;
        evs.forEach(ev => {
          const sigue = new Map();
          (ev.n || []).forEach(s => {
            let x = abiertas.get(s);
            if (x) x.d += ev.d;
            else { const p = leerNota(s); x = { voz: iv, mano: v.mano, pent: v.pent, c, q: c * largo + qc, qc, d: ev.d, midi: p.midi, nota: s, ev }; fuera.push(x); }
            if (ev.lig) sigue.set(s, x);
          });
          abiertas.clear(); sigue.forEach((x, s) => abiertas.set(s, x));
          qc += ev.d;
        });
      });
    });
    return fuera.sort((a, b) => a.q - b.q || a.midi - b.midi);
  }

  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* opciones: { compasesPorSistema: 4, titulo: false } */
  function aXML(ej, op = {}) {
    const largo = largoCompas(ej.compas), dos = Object.keys(ej.claves).length > 1;
    const porSistema = op.compasesPorSistema || 4, pl = pulso(ej.compas);
    const estado = ej.voces.map(() => ({ ligadas: new Set() }));
    let cuerpo = '';
    for (let c = 0; c < ej.compases; c++) {
      cuerpo += '<measure number="' + (c + 1) + '">';
      if (c && c % porSistema === 0) cuerpo += '<print new-system="yes"/>';
      if (c === 0) {
        cuerpo += '<attributes><divisions>' + Q + '</divisions><key><fifths>' + ej.armadura + '</fifths></key><time><beats>' + ej.compas[0] + '</beats><beat-type>' + ej.compas[1] + '</beat-type></time>' + (dos ? '<staves>2</staves>' : '') +
          Object.entries(ej.claves).map(([p, cl]) => '<clef' + (dos ? ' number="' + p + '"' : '') + '><sign>' + cl + '</sign><line>' + (cl === 'F' ? 4 : 2) + '</line></clef>').join('') + '</attributes>';
      }
      const alterado = {}; // alteraciones vigentes en este compás, por pentagrama y altura
      ej.voces.forEach((v, iv) => {
        if (iv) cuerpo += '<backup><duration>' + largo + '</duration></backup>';
        const evs = v.compases[c];
        // barras: corcheas y semicorcheas dentro del mismo pulso
        const barras = evs.map(() => null); let pos = 0, grupo = [], tiempo = -1;
        const cerrar = () => { if (grupo.length > 1) grupo.forEach((j, k) => { barras[j] = k === 0 ? 'begin' : k === grupo.length - 1 ? 'end' : 'continue'; }); grupo = []; };
        evs.forEach((e, j) => {
          const t = Math.floor(pos / pl);
          if (t !== tiempo) { cerrar(); tiempo = t; }
          if (e.d < Q && e.n && e.n.length) grupo.push(j); else cerrar();
          pos += e.d;
        });
        cerrar();
        const st = estado[iv];
        const trio = {}; let suma = 0; evs.forEach((e, j) => { if (e.d !== 4 && e.d !== 8) { suma = 0; return; } if (!suma) trio[j] = 'start'; suma += e.d; if (suma % Q === 0) { trio[j] = 'stop'; suma = 0; } });
        evs.forEach((e, j) => {
          if (e.din) cuerpo += '<direction placement="below"><direction-type><dynamics><' + e.din + '/></dynamics></direction-type>' + (dos ? '<staff>' + v.pent + '</staff>' : '') + '</direction>';
          const fig = FIGURAS[e.d]; if (!fig) throw new Error('Duración sin figura: ' + e.d);
          const notas = e.n && e.n.length ? e.n : [null], llegan = st.ligadas;
          const nuevas = new Set();
          notas.forEach((s, k) => {
            let x = '<note>' + (k ? '<chord/>' : ''), p = null, signo = '';
            if (!s) x += '<rest' + (e.d === largo ? ' measure="yes"' : '') + '/>';
            else {
              p = leerNota(s);
              x += '<pitch><step>' + p.paso + '</step>' + (p.alt ? '<alter>' + p.alt + '</alter>' : '') + '<octave>' + p.oct + '</octave></pitch>';
              const clave = v.pent + ':' + p.dia, vigente = clave in alterado ? alterado[clave] : altArmadura(ej.armadura, p.grado);
              if (p.alt !== vigente && !llegan.has(s)) { signo = ({ '-2': 'flat-flat', '-1': 'flat', 0: 'natural', 1: 'sharp', 2: 'double-sharp' })[p.alt]; alterado[clave] = p.alt; }
            }
            x += '<duration>' + e.d + '</duration>';
            const fin = s && llegan.has(s), ini = s && e.lig;
            if (fin) x += '<tie type="stop"/>'; if (ini) { x += '<tie type="start"/>'; nuevas.add(s); }
            x += '<voice>' + (iv + 1) + '</voice>';
            if (!(!s && e.d === largo)) x += '<type>' + fig[0] + '</type>' + '<dot/>'.repeat(fig[1]);
            if (signo) x += '<accidental>' + signo + '</accidental>';
            if (fig[2]) x += '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>';
            if (dos) x += '<staff>' + v.pent + '</staff>';
            if (barras[j] && !k) {
              x += '<beam number="1">' + barras[j] + '</beam>';
              if (e.d === 3) { const antes = evs[j - 1] && evs[j - 1].d === 3 && barras[j] !== 'begin', despues = evs[j + 1] && evs[j + 1].d === 3 && barras[j] !== 'end'; x += '<beam number="2">' + (antes && despues ? 'continue' : despues ? 'begin' : antes ? 'end' : barras[j] === 'begin' ? 'forward hook' : 'backward hook') + '</beam>'; }
            }
            let nt = '';
            if (fin) nt += '<tied type="stop"/>'; if (ini) nt += '<tied type="start"/>';
            if (!k && e.fraseo) nt += '<slur number="' + (iv + 1) + '" type="' + (e.fraseo === 'ini' ? 'start' : 'stop') + '"/>';
            if (!k && fig[2] && trio[j]) nt += '<tuplet type="' + trio[j] + '"/>';
            if (!k && e.art) nt += '<articulations><' + ({ stacc: 'staccato', ten: 'tenuto', accent: 'accent' })[e.art] + '/></articulations>';
            if (!k && e.dedo) nt += '<technical><fingering' + (v.mano === 'i' ? ' placement="below"' : '') + '>' + e.dedo + '</fingering></technical>';
            if (nt) x += '<notations>' + nt + '</notations>';
            cuerpo += x + '</note>';
          });
          st.ligadas = nuevas;
        });
      });
      if (c === ej.compases - 1) cuerpo += '<barline location="right"><bar-style>light-heavy</bar-style></barline>';
      cuerpo += '</measure>';
    }
    return '<?xml version="1.0" encoding="UTF-8"?><score-partwise version="3.1">' + (op.titulo && ej.titulo ? '<work><work-title>' + esc(ej.titulo) + '</work-title></work>' : '') + '<part-list><score-part id="P1"><part-name print-object="no">Piano</part-name></score-part></part-list><part id="P1">' + cuerpo + '</part></score-partwise>';
  }

  Object.assign(lc, { Q, PASOS, FIGURAS, azar, leerNota, nombreNota, altArmadura, largoCompas, pulso, notasDe, aXML });
  if (typeof module !== 'undefined' && module.exports) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
