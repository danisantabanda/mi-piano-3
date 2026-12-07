// Lector MIDI mínimo (formato 0/1), sin dependencias. Devuelve notas { n, t, d, v, p } con t y d en negras (pulsos) y p = pista.
module.exports = function leerMidi(buf) {
  let p = 0;
  const u32 = () => { const v = buf.readUInt32BE(p); p += 4; return v; }, u16 = () => { const v = buf.readUInt16BE(p); p += 2; return v; };
  const vlq = () => { let v = 0, b; do { b = buf[p++]; v = (v << 7) | (b & 0x7f); } while (b & 0x80); return v; };
  if (buf.toString('latin1', 0, 4) !== 'MThd') throw new Error('no es MIDI');
  p = 4; u32(); const formato = u16(), nPistas = u16(), div = u16();
  if (div & 0x8000) throw new Error('división SMPTE no soportada');
  const notas = []; let tempos = [[0, 500000]], compas = [4, 4];
  for (let k = 0; k < nPistas; k++) {
    if (buf.toString('latin1', p, p + 4) !== 'MTrk') throw new Error('falta pista');
    p += 4; const len = u32(), fin = p + len; let t = 0, est = 0; const vivas = {};
    while (p < fin) {
      t += vlq(); let b = buf[p];
      if (b === 0xff) { p++; const tipo = buf[p++], l = vlq(); if (tipo === 0x51) tempos.push([t, buf.readUIntBE(p, 3)]); if (tipo === 0x58) compas = [buf[p], 1 << buf[p + 1]]; p += l; continue; }
      if (b === 0xf0 || b === 0xf7) { p++; p += vlq(); continue; }
      if (b & 0x80) { est = b; p++; }
      const tipo = est & 0xf0, canal = est & 0x0f;
      if (tipo === 0xc0 || tipo === 0xd0) { p += 1; continue; }
      const a = buf[p++], c = buf[p++];
      if (tipo === 0x90 && c > 0) { vivas[canal + ':' + a] = [t, c]; }
      else if (tipo === 0x80 || (tipo === 0x90 && c === 0)) { const v = vivas[canal + ':' + a]; if (v) { notas.push({ n: a, t: v[0] / div, d: (t - v[0]) / div, v: v[1], p: k }); delete vivas[canal + ':' + a]; } }
    }
    p = fin;
  }
  notas.sort((a, b) => a.t - b.t || a.n - b.n);
  return { notas, compas, tempo: 60e6 / tempos[tempos.length > 1 ? 1 : 0][1], formato };
};
