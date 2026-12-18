// Arma web/daniel/index.html («Nivel Daniel»): partitura + revisión de notas y ritmo. Node 22, sin dependencias.
// Fuente: daniel/src/*, daniel/piezas.json y las transcripciones reales de partituras/transcripciones/.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SRC = path.join(__dirname, 'src'), OUT = path.join(ROOT, 'web', 'daniel');
const midiDe = s => { const x = /^([A-G])([#b]?)(\d)$/.exec(s); if (!x) throw new Error('nota inválida: ' + s); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[x[1]] + (x[2] === '#' ? 1 : x[2] === 'b' ? -1 : 0) + 12 * (+x[3] + 1); };
const cat = JSON.parse(fs.readFileSync(path.join(__dirname, 'piezas.json'), 'utf8'));
const piezas = cat.piezas.map(p => {
  const t = JSON.parse(fs.readFileSync(path.join(ROOT, p.desde), 'utf8')), beats = p.compas[0] * 4 / p.compas[1];
  // medidas: [[midi|0, duración en negras, posición diatónica, alteración '#'|'b'|''], …]; 'R' = silencio
  const medidas = t.mano_derecha.map((c, i) => {
    const m = c.map(([n, d]) => n === 'R' ? [0, d, 0, ''] : [midiDe(n), d, 7 * +n.slice(-1) + 'CDEFGAB'.indexOf(n[0]), /[#b]/.test(n[1]) ? n[1] : '']), suma = m.reduce((a, x) => a + x[1], 0);
    if (Math.abs(suma - beats) > 1e-6) throw new Error(`${p.id}: el compás ${i + 1} suma ${suma} y debería sumar ${beats}`);
    return m;
  });
  return { id: p.id, categoria: p.categoria, titulo: p.titulo, subtitulo: p.subtitulo || '', fuente: t.fuente, estado: p.estado || t.estado, dudas: t.dudas || [], tempo: p.tempo, compas: p.compas, medidas };
});
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8').replace('/*@DATOS*/', 'window.PIEZAS=' + JSON.stringify(piezas) + ';').replace('/*@APP*/', fs.readFileSync(path.join(SRC, 'app.js'), 'utf8'));
fs.writeFileSync(path.join(OUT, 'index.html'), html);
console.log('web/daniel/index.html', (html.length / 1024).toFixed(0) + ' KB · ' + piezas.length + ' pieza(s)');
