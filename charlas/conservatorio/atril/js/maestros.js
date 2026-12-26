/* Los maestros que hablan: Bach y Bartók. Dice frases del banco (frases.js) una tras otra y mueve la boca del medallón.
   const M = CONS.maestros(); await M.decir(['bk-mira','bk-repite'], cara); M.callar(); M.cerrar();
   cara = elemento con class="at-cara" (estilo en atril.css); es opcional. */
CONS.maestros = function () {
  const sonidos = new Map(); let fuente = null, turno = 0, vivo = true;
  const quien = id => String(id || '').startsWith('bk-') ? 'bartok' : 'bach';
  function sonido(id) {
    if (!sonidos.has(id)) sonidos.set(id, fetch('voces/lectura/' + id + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => CONS.audio.contexto().decodeAudioData(b)).catch(() => null));
    return sonidos.get(id);
  }
  function callar() { turno++; if (fuente) { try { fuente.stop(); } catch (e) { } fuente = null; } }
  async function decir(ids, cara) {
    callar(); const mio = turno;
    for (const id of ids) {
      const b = await sonido(id); if (!b || mio !== turno || !vivo) continue;
      const c = CONS.audio.contexto(), s = c.createBufferSource(), a = c.createAnalyser(), d = new Uint8Array(256);
      s.buffer = b; s.connect(a); a.connect(c.destination); a.fftSize = 256; fuente = s;
      if (cara) cara.dataset.quien = quien(id);
      const boca = setInterval(() => { // la boca sigue el volumen de la voz
        a.getByteTimeDomainData(d); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x - 128));
        if (cara) cara.dataset.boca = m > 34 ? 2 : m > 9 ? 1 : 0;
      }, 70);
      await new Promise(ok => { s.onended = ok; s.start(); setTimeout(ok, b.duration * 1000 + 400); });
      clearInterval(boca); if (cara) cara.dataset.boca = 0;
      if (mio === turno) await new Promise(ok => setTimeout(ok, 90));
    }
  }
  return { decir, callar, quien, cerrar() { vivo = false; callar(); } };
};
