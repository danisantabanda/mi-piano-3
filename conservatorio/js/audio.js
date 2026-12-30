/* Sonido: piano muestreado (../piano-datos.js, Salamander, CC BY 3.0), metrónomo y respaldo sintetizado. */
CONS.audio = (function () {
  let ctx = null, salida = null, cargando = null, visto = -1, movido = -1e9;
  const zonas = new Map(); // nota de la muestra → AudioBuffer
  const vivas = new Set(), sostenidas = new Map();

  function contexto() {
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: 'interactive' });
      const comp = ctx.createDynamicsCompressor();
      salida = ctx.createGain(); salida.gain.value = .9;
      salida.connect(comp); comp.connect(ctx.destination);
      // si otro programa tiene tomada la salida (ECOSET), el reloj de audio se queda quieto
      setInterval(() => { if (ctx.currentTime !== visto) { if (visto >= 0) movido = performance.now(); visto = ctx.currentTime; } }, 100);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /* ¿hay reloj de audio? Si no, quien marque tiempos usa el de la página y se sigue con los ojos */
  const vivo = () => !!ctx && ctx.state === 'running' && performance.now() - movido < 600;

  function cargarPiano() {
    if (cargando) return cargando;
    contexto();
    cargando = (async () => {
      try {
        if (!window.PIANO_SALAMANDER) await CONS.cargarScript('../piano-datos.js');
        const P = window.PIANO_SALAMANDER;
        // una sola capa (la media): suficiente para estudiar y ocupa la tercera parte de memoria
        for (const z of P.manifiesto.zonas.filter(z => z.capa === 11)) {
          const b = atob(P.datos[z.archivo]), u = new Uint8Array(b.length);
          for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
          zonas.set(z.nota, await ctx.decodeAudioData(u.buffer));
        }
        return 'salamander';
      } catch (e) { return 'sintetico'; }
    })();
    return cargando;
  }

  /* toca la nota; devuelve una función para soltarla */
  function sonar(midi, vel = 80, cuando, dur) {
    const c = contexto(); const t = Math.max(cuando || 0, c.currentTime);
    const g = c.createGain(), v = Math.pow(vel / 127, 1.4);
    let fuente, mejor = null;
    for (const n of zonas.keys()) if (mejor === null || Math.abs(n - midi) < Math.abs(mejor - midi)) mejor = n;
    if (mejor !== null && Math.abs(mejor - midi) <= 4) {
      fuente = c.createBufferSource(); fuente.buffer = zonas.get(mejor);
      fuente.playbackRate.value = Math.pow(2, (midi - mejor) / 12);
      g.gain.setValueAtTime(v * 1.3, t);
    } else {
      fuente = c.createOscillator(); fuente.type = 'triangle';
      fuente.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .35, t + .01);
      g.gain.exponentialRampToValueAtTime(.001, t + 4);
    }
    fuente.connect(g); g.connect(salida); fuente.start(t);
    const voz = { fuente, g };
    vivas.add(voz); fuente.onended = () => vivas.delete(voz);
    const soltar = cuandoSoltar => {
      const s = Math.max(cuandoSoltar || c.currentTime, t + .03);
      g.gain.setTargetAtTime(0, s, .07);
      try { fuente.stop(s + .6); } catch (e) { }
    };
    if (dur) soltar(t + dur);
    return soltar;
  }

  function teclaAbajo(midi, vel) { teclaArriba(midi); sostenidas.set(midi, sonar(midi, vel || 80)); }
  function teclaArriba(midi) { const s = sostenidas.get(midi); if (s) { s(); sostenidas.delete(midi); } }

  function clic(cuando, acento) {
    const c = contexto(), o = c.createOscillator(), g = c.createGain(), t = Math.max(cuando || 0, c.currentTime);
    o.frequency.value = acento ? 1500 : 1000;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(acento ? .28 : .18, t + .002);
    g.gain.exponentialRampToValueAtTime(.001, t + .05);
    o.connect(g); g.connect(salida); o.start(t); o.stop(t + .07);
    const voz = { fuente: o, g }; vivas.add(voz); o.onended = () => vivas.delete(voz);
  }

  function callar() {
    for (const v of vivas) { try { v.g.gain.cancelScheduledValues(0); v.g.gain.value = 0; v.fuente.stop(); } catch (e) { } }
    vivas.clear(); sostenidas.clear();
  }

  /* instante del reloj de la página (performance.now) en que se OYE un instante de audio */
  function aPagina(tAudio) {
    const c = contexto();
    return performance.now() + (tAudio - c.currentTime + (c.outputLatency || c.baseLatency || 0)) * 1000;
  }

  /* metrónomo libre; devuelve {parar, poner}. Cuenta con el reloj de la página: sin audio, el pulso se sigue viendo */
  function metronomo(bpm, pulsos, alPulso) {
    contexto(); let sig = performance.now() + 100, k = 0, sigue = true;
    const id = setInterval(() => {
      while (sigue && sig < performance.now() + 120) {
        const n = k % pulsos, falta = Math.max(0, sig - performance.now());
        if (vivo()) clic(ctx.currentTime + falta / 1000, n === 0);
        if (alPulso) setTimeout(() => sigue && alPulso(n), falta);
        sig += 60000 / bpm; k++;
      }
    }, 25);
    return { parar() { sigue = false; clearInterval(id); }, poner(b, p) { bpm = b; pulsos = p || pulsos; } };
  }

  return { contexto, vivo, cargarPiano, sonar, teclaAbajo, teclaArriba, clic, callar, aPagina, metronomo };
})();
