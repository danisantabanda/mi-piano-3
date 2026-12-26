/* oido.js — "oído" de Mi Guitarra. Script clásico ES2019, sin dependencias ni CDN. Expone window.Oido.
 * ESTADO: probado SOLO con señales sintéticas (probar-oido.js). No probado con guitarra ni micrófono reales.
 *
 * API (b = Float32Array mono en -1..1, sr = frecuencia de muestreo en Hz)
 *  Oido.CUERDAS                      -> [{id:'E2',num:6,hz}, ...]
 *  Oido.abrir({eco, fftSize})        -> Promise<{sampleRate, contexto, ajustes, avisos,
 *                                        alBloque(fn(bloque)), ultimo(n), cerrar()}>
 *       Llamar desde un toque del usuario (iOS) y en https o localhost.
 *       eco:true deja puesta la cancelación de eco (solo si el acompañamiento sale por altavoz;
 *       puede deformar la guitarra). Por defecto apagados eco, ruido y ganancia automática.
 *  Oido.calibrar(b, sr)              -> {ruidoRms, ruidoFlujo}  (b = 2 s o más de la sala en silencio)
 *  Oido.f0(b, sr, {fmin,fmax})       -> {hz, claridad(0..1), rms}  (YIN sobre el inicio de b; hz=0 si no hay)
 *  Oido.afinar(b, sr, idCuerda, {calibracion, toleranciaCents})
 *       -> {estado:'afinada'|'grave'|'aguda'|'otra_nota'|'no_seguro', cents, hz, claridad}
 *  Oido.verificarCuerda(b, sr, idCuerda, {calibracion, toleranciaCents})
 *       -> {resultado:'si'|'no'|'no_seguro', motivo, confianza, cents, hz}
 *       Comprueba la ALTURA, no qué cuerda física se tocó (Mi4 al aire = 2.ª cuerda, traste 5).
 *  Oido.detectorAtaques(sr, {calibracion, sensibilidad 0..1}) -> {procesar(bloque) -> [{t, fuerza}]}
 *  Oido.ataques(b, sr, mismasOpciones) -> [{t, fuerza}]   (t en segundos)
 *  Oido.comprobarAcorde(b, sr, 'La'|'Mi'|'Mim', {calibracion})
 *       -> {resultado:'si'|'no'|'no_seguro', confianza, parecido, motivo}
 *       Usa ~0,35 s (16384 muestras a 48 kHz). No sabe si sonaron todas las cuerdas ni los dedos.
 */
(function (raiz) {
  'use strict';

  var CUERDAS = [['E2', 6, 40], ['A2', 5, 45], ['D3', 4, 50], ['G3', 3, 55], ['B3', 2, 59], ['E4', 1, 64]]
    .map(function (c) { return { id: c[0], num: c[1], hz: hzDeMidi(c[2]) }; });

  function hzDeMidi(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function cents(a, b) { return 1200 * Math.log(a / b) / Math.LN2; }
  function cuerda(id) {
    for (var i = 0; i < CUERDAS.length; i++) if (CUERDAS[i].id === id) return CUERDAS[i];
    throw new Error('Cuerda desconocida: ' + id);
  }
  function rms(b, ini, n) {
    ini = ini || 0; n = n === undefined ? b.length - ini : n;
    var s = 0, m = 0, i;
    for (i = ini; i < ini + n; i++) m += b[i];
    m /= n || 1;
    for (i = ini; i < ini + n; i++) s += (b[i] - m) * (b[i] - m);
    return Math.sqrt(s / (n || 1));
  }
  function mediana(v) {
    var o = v.slice().sort(function (a, b) { return a - b; }), k = o.length >> 1;
    return o.length % 2 ? o[k] : (o[k - 1] + o[k]) / 2;
  }

  /* ---------- f0 (YIN) ---------- */
  function ventanaF0(sr) { return 2 * Math.ceil(sr / 60); } // integración: 2 periodos de 60 Hz

  function yin(b, sr, ini, op) {
    op = op || {};
    var fmin = op.fmin || 65, fmax = op.fmax || 1000;
    var tMax = Math.ceil(sr / fmin), tMin = Math.floor(sr / fmax);
    var W = Math.min(ventanaF0(sr), b.length - ini - tMax - 1);
    var nada = { hz: 0, claridad: 0, rms: 0 };
    if (W < tMax) return nada;
    var d = new Float64Array(tMax + 2), suma = 0, t, i, x;
    d[0] = 1;
    for (t = 1; t <= tMax + 1; t++) {
      var s = 0;
      for (i = ini; i < ini + W; i++) { x = b[i] - b[i + t]; s += x * x; }
      suma += s;
      d[t] = suma > 0 ? s * t / suma : 1;
    }
    var mejor = -1;
    for (t = Math.max(2, tMin); t <= tMax; t++) {
      if (d[t] < 0.15) { while (t + 1 <= tMax && d[t + 1] < d[t]) t++; mejor = t; break; }
    }
    if (mejor < 0) {
      mejor = Math.max(2, tMin);
      for (t = mejor + 1; t <= tMax; t++) if (d[t] < d[mejor]) mejor = t;
    }
    var y0 = d[mejor - 1], y1 = d[mejor], y2 = d[mejor + 1], den = y0 - 2 * y1 + y2;
    var delta = den > 0 ? 0.5 * (y0 - y2) / den : 0;
    return { hz: sr / (mejor + delta), claridad: Math.max(0, Math.min(1, 1 - y1)), rms: rms(b, ini, W) };
  }

  function f0(b, sr, op) { return yin(b, sr, 0, op); }

  /* paso bajo biquad (2.º orden) aplicado dos veces: deja la fundamental y quita parciales altos y ruido */
  function pasoBajo(b, sr, fc) {
    var w = 2 * Math.PI * fc / sr, al = Math.sin(w) / (2 * 0.707), cw = Math.cos(w), a0 = 1 + al;
    var b0 = (1 - cw) / 2 / a0, b1 = (1 - cw) / a0, a1 = -2 * cw / a0, a2 = (1 - al) / a0;
    var x = b, y;
    for (var p = 0; p < 2; p++) {
      y = new Float32Array(b.length);
      var x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (var i = 0; i < x.length; i++) {
        var v = b0 * x[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
        x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
      }
      x = y;
    }
    return x;
  }

  /* true si el nivel cae después del golpe, como una cuerda pulsada (una voz o un tono sostenido no) */
  function decae(b, sr) {
    var n = Math.round(sr * 0.05), e = [], i, k = 0;
    for (i = 0; i + n <= b.length; i += n) e.push(rms(b, i, n));
    for (i = 1; i < e.length; i++) if (e[i] > e[k]) k = i;
    var desde = -1;
    for (i = 0; i <= k; i++) if (e[i] > e[k] * 0.5) { desde = i; break; }
    var cola = e.slice(desde + 1);
    if (cola.length < 7) return true; // demasiado corto para juzgarlo
    var m = cola.length >> 1;
    return mediana(cola.slice(m)) < mediana(cola.slice(0, m)) * 0.92;
  }

  /* Recorre el búfer por tramos y resume solo los tramos fiables. */
  function seguimiento(b, sr, op) {
    var cal = op.calibracion, puerta = Math.max(0.002, cal ? cal.ruidoRms * 2 : 0.004);
    var largo = ventanaF0(sr) + Math.ceil(sr / 65) + 2, salto = Math.round(sr * 0.04);
    var tramos = [], i, max = 0, ini = 0;
    // saltar el silencio inicial y ~60 ms del golpe (la cuerda suena alta y sucia al atacar)
    for (i = 0; i + 256 <= b.length; i += 256) max = Math.max(max, rms(b, i, 256));
    for (i = 0; i + 256 <= b.length; i += 256) if (rms(b, i, 256) > Math.max(puerta, max * 0.25)) { ini = i; break; }
    ini += Math.round(sr * 0.06);
    if (ini + largo > b.length) ini = Math.max(0, b.length - largo);
    for (i = ini; i + largo <= b.length && tramos.length < 12; i += salto) {
      var r = yin(b, sr, i);
      if (r.rms >= puerta) tramos.push(r);
    }
    if (!tramos.length) return { motivo: 'silencio o muy bajo' };
    var buenos = tramos.filter(function (r) { return r.claridad >= 0.8; });
    if (buenos.length < 3 || buenos.length < tramos.length * 0.5) return { motivo: 'sonido poco claro (ruido, varias notas o muy corto)' };
    var hz = mediana(buenos.map(function (r) { return r.hz; }));
    var juntos = buenos.filter(function (r) { return Math.abs(cents(r.hz, hz)) < 30; });
    if (juntos.length < buenos.length * 0.7) return { motivo: 'la altura cambia (voz, ruido o dos cuerdas)' };
    return {
      hz: mediana(juntos.map(function (r) { return r.hz; })),
      claridad: mediana(juntos.map(function (r) { return r.claridad; }))
    };
  }

  function afinar(b, sr, id, op) {
    op = op || {};
    var c = cuerda(id), s = seguimiento(b, sr, op);
    if (!s.hz) return { estado: 'no_seguro', motivo: s.motivo, cents: null, hz: 0, claridad: 0 };
    if (Math.abs(cents(s.hz, c.hz)) < 300) { // 2.ª pasada: solo la zona de la fundamental
      var s2 = seguimiento(pasoBajo(b, sr, c.hz * 1.6), sr, op);
      if (s2.hz && Math.abs(cents(s2.hz, s.hz)) < 40) s = s2;
    }
    var d = cents(s.hz, c.hz), tol = op.toleranciaCents || 8;
    var estado = Math.abs(d) <= tol ? 'afinada' : Math.abs(d) > 300 ? 'otra_nota' : d < 0 ? 'grave' : 'aguda';
    return { estado: estado, cents: d, hz: s.hz, claridad: s.claridad };
  }

  function verificarCuerda(b, sr, id, op) {
    op = op || {};
    var c = cuerda(id), s = seguimiento(b, sr, op);
    if (!s.hz) return { resultado: 'no_seguro', motivo: s.motivo, confianza: 0, cents: null, hz: 0 };
    var d = cents(s.hz, c.hz), tol = op.toleranciaCents || 40;
    var res = 'no', motivo = 'sonó otra altura';
    if (Math.abs(d) <= tol) { res = 'si'; motivo = 'altura correcta'; }
    else if (Math.abs(d) < 70) { res = 'no_seguro'; motivo = 'cerca, pero desafinada'; }
    else if (Math.abs(Math.abs(d) - 1200) < 50) { res = 'no_seguro'; motivo = 'la misma nota en otra octava'; }
    if (res === 'si' && !decae(b, sr)) { res = 'no_seguro'; motivo = 'sonido sostenido: no parece cuerda pulsada'; }
    return { resultado: res, motivo: motivo, confianza: res === 'no_seguro' ? 0.3 : s.claridad, cents: d, hz: s.hz };
  }

  /* ---------- FFT ---------- */
  function fft(re, im) {
    var n = re.length, i, j = 0, k, bit, t;
    for (i = 1; i < n; i++) {
      for (bit = n >> 1; j & bit; bit >>= 1) j ^= bit;
      j |= bit;
      if (i < j) { t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (var len = 2; len <= n; len <<= 1) {
      var ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (i = 0; i < n; i += len) {
        var cr = 1, ci = 0;
        for (k = 0; k < len / 2; k++) {
          var a = i + k, z = a + len / 2;
          var vr = re[z] * cr - im[z] * ci, vi = re[z] * ci + im[z] * cr;
          re[z] = re[a] - vr; im[z] = im[a] - vi; re[a] += vr; im[a] += vi;
          t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  }
  /* magnitudes con ventana Hann; una senoide de amplitud 1 da ~1 */
  function espectro(b, ini, n) {
    var re = new Float64Array(n), im = new Float64Array(n), i;
    for (i = 0; i < n; i++) re[i] = (ini + i >= 0 && ini + i < b.length ? b[ini + i] : 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n));
    fft(re, im);
    var m = new Float64Array(n / 2);
    for (i = 0; i < n / 2; i++) m[i] = Math.sqrt(re[i] * re[i] + im[i] * im[i]) * 4 / n;
    return m;
  }

  /* ---------- ataques (flujo espectral) ---------- */
  function flujos(sr) {
    var N = sr > 30000 ? 1024 : 512, H = N / 4;
    var buf = new Float32Array(N), lleno = 0, total = 0, hist = [];
    return {
      N: N, H: H,
      procesar: function (bloque, fn) {
        for (var i = 0; i < bloque.length; i++) {
          buf[N - H + lleno] = bloque[i]; lleno++; total++;
          if (lleno < H) continue;
          var m = espectro(buf, 0, N), L = new Float64Array(m.length), f = 0, k;
          var k0 = Math.ceil(70 * N / sr), k1 = Math.min(m.length, Math.floor(5000 * N / sr));
          for (k = k0; k < k1; k++) L[k] = Math.log(1 + 100 * m[k]);
          if (hist.length >= 3) for (k = k0; k < k1; k++) {
            var prev = hist[0];
            f += Math.max(0, L[k] - Math.max(prev[k - 1] || 0, prev[k], prev[k + 1] || 0));
          }
          hist.push(L); if (hist.length > 3) hist.shift();
          fn(f, rms(buf, N - H, H), (total - H / 2) / sr);
          buf.copyWithin(0, H); lleno = 0;
        }
      }
    };
  }

  function calibrar(b, sr) {
    var fl = [], rr = [];
    flujos(sr).procesar(b, function (f, r, t) { if (t > 0.05) { fl.push(f); rr.push(r); } });
    fl.sort(function (a, c) { return a - c; });
    return { ruidoRms: rr.length ? mediana(rr) : 0.003, ruidoFlujo: fl.length ? fl[Math.floor(fl.length * 0.99)] : 3 };
  }

  function detectorAtaques(sr, op) {
    op = op || {};
    var cal = op.calibracion || { ruidoRms: 0.003, ruidoFlujo: 5 };
    var s = op.sensibilidad === undefined ? 0.5 : op.sensibilidad;
    var factor = 2.2 - 1.4 * s;                                  // 0.8 .. 2.2 veces el ruido
    var minFlujo = Math.max(4, cal.ruidoFlujo * factor);
    var minRms = Math.max(0.0015, cal.ruidoRms * (1 + factor * 0.6));
    var fl = flujos(sr), prev = [], ultimo = -1;
    return {
      procesar: function (bloque) {
        var salida = [];
        fl.procesar(bloque, function (f, r, t) {
          prev.push({ f: f, r: r, t: t });
          if (prev.length > 42) prev.shift();
          if (prev.length < 3) return;
          var c = prev[prev.length - 2], a = prev[prev.length - 3];
          var base = mediana(prev.slice(0, -2).map(function (x) { return x.f; }));
          var nivel = Math.max(c.r, r);
          if (c.f > a.f && c.f >= f && c.f > minFlujo + 0.5 * base && nivel > minRms && c.t - ultimo > 0.09) {
            ultimo = c.t;
            salida.push({ t: c.t, fuerza: c.f / minFlujo });
          }
        });
        return salida;
      }
    };
  }
  function ataques(b, sr, op) { return detectorAtaques(sr, op).procesar(b); }

  /* ---------- acordes ---------- */
  var ACORDES = { // posiciones abiertas, notas MIDI de cada cuerda que suena
    'La': [45, 52, 57, 61, 64], 'Mi': [40, 47, 52, 56, 59, 64], 'Mim': [40, 47, 52, 55, 59, 64],
    // distractores: sirven para poder decir "no"
    'Lam': [45, 52, 57, 60, 64], 'Re': [50, 57, 62, 66], 'Rem': [50, 57, 62, 65],
    'Do': [48, 52, 55, 60, 64], 'Sol': [43, 47, 50, 55, 59, 67]
  };
  // nota grave que DEBE oírse para dar el "sí": tónica, tercera y quinta (MIDI alternativas)
  var EXIGE = {
    'La': [[45, 57], [61], [52, 64]], 'Mi': [[40, 52, 64], [56], [47, 59]], 'Mim': [[40, 52, 64], [55], [47, 59]]
  };
  function perfil(notas) {
    var p = new Float64Array(12);
    notas.forEach(function (m) {
      for (var h = 1; h <= 6; h++) {
        var midi = m + 12 * Math.log(h) / Math.LN2;
        p[((Math.round(midi) % 12) + 12) % 12] += Math.pow(0.65, h - 1);
      }
    });
    return normal(p);
  }
  function normal(p) {
    var s = 0, i;
    for (i = 0; i < p.length; i++) s += p[i] * p[i];
    s = Math.sqrt(s) || 1;
    for (i = 0; i < p.length; i++) p[i] /= s;
    return p;
  }
  function picos(m, sr, n) {
    var out = [], max = 0, k, k1 = Math.min(m.length - 2, Math.floor(1400 * n / sr)), k0 = Math.floor(72 * n / sr);
    for (k = k0; k <= k1; k++) if (m[k] > max) max = m[k];
    var suelo = mediana(Array.prototype.slice.call(m, k0, k1));
    for (k = k0; k <= k1; k++) {
      if (m[k] > m[k - 1] && m[k] >= m[k + 1] && m[k] > max * 0.04 && m[k] > suelo * 8) {
        var a = Math.log(m[k - 1] + 1e-12), b = Math.log(m[k] + 1e-12), c = Math.log(m[k + 1] + 1e-12);
        var d = 0.5 * (a - c) / (a - 2 * b + c || 1);
        out.push({ hz: (k + d) * sr / n, mag: m[k] });
      }
    }
    return { lista: out, max: max };
  }

  function comprobarAcorde(b, sr, nombre, op) {
    op = op || {};
    if (!EXIGE[nombre]) throw new Error('Acorde no soportado: ' + nombre);
    var N = sr > 30000 ? 16384 : 8192;
    var dudo = function (motivo, p) { return { resultado: 'no_seguro', confianza: 0, parecido: p || 0, motivo: motivo }; };
    if (b.length < N * 0.75) return dudo('búfer corto');
    var cal = op.calibracion, max = 0, i, ini = 0;
    for (i = 0; i + 512 <= b.length; i += 512) max = Math.max(max, rms(b, i, 512));
    if (max < Math.max(0.004, cal ? cal.ruidoRms * 3 : 0.006)) return dudo('silencio o muy bajo');
    for (i = 0; i + 512 <= b.length; i += 512) if (rms(b, i, 512) > max * 0.3) { ini = i; break; }
    ini = Math.max(0, Math.min(ini + Math.round(sr * 0.06), b.length - N));
    var pk = picos(espectro(b, ini, N), sr, N);
    var chroma = new Float64Array(12);
    pk.lista.forEach(function (p) {
      var midi = 69 + 12 * Math.log(p.hz / 440) / Math.LN2, r = Math.round(midi);
      if (Math.abs(midi - r) < 0.4) chroma[((r % 12) + 12) % 12] += Math.sqrt(p.mag);
    });
    normal(chroma);
    var par = {};
    Object.keys(ACORDES).forEach(function (k) {
      var p = perfil(ACORDES[k]), s = 0;
      for (var j = 0; j < 12; j++) s += p[j] * chroma[j];
      par[k] = s;
    });
    var orden = Object.keys(par).sort(function (x, y) { return par[y] - par[x]; });
    var mejor = orden[0], yo = par[nombre];
    var hay = EXIGE[nombre].map(function (alts) {
      return alts.some(function (m) {
        return pk.lista.some(function (p) { return Math.abs(cents(p.hz, hzDeMidi(m))) < 40 && p.mag > pk.max * 0.08; });
      });
    });
    var completas = hay[0] && hay[1] && hay[2];
    var propias = ACORDES[nombre].map(function (m) { return m % 12; });
    var intrusa = pk.lista.some(function (p) { // nota grave fuerte que no es del acorde
      var m = Math.round(69 + 12 * Math.log(p.hz / 440) / Math.LN2);
      return p.hz < 190 && p.mag > pk.max * 0.2 && propias.indexOf(m % 12) < 0;
    });
    if (completas && intrusa) return dudo('suena además un bajo que no es del acorde', yo);
    var otro = par[orden[0] === nombre ? orden[1] : orden[0]];
    var margen = yo - otro;
    if (completas && mejor === nombre && yo >= 0.82 && margen >= 0.03) {
      return { resultado: 'si', confianza: Math.min(1, (yo - 0.75) * 3 + margen * 3), parecido: yo, motivo: 'coincide' };
    }
    if (mejor !== nombre && par[mejor] >= 0.8 && par[mejor] - yo >= 0.08) {
      return { resultado: 'no', confianza: Math.min(1, (par[mejor] - yo) * 4), parecido: yo, motivo: 'se parece más a otro acorde (' + mejor + ')' };
    }
    return dudo(completas ? 'parecido insuficiente' : 'falta oír alguna nota del acorde', yo);
  }

  /* ---------- micrófono ---------- */
  var WORKLET = 'class C extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}' +
    'process(e){var c=e[0]&&e[0][0];if(c){for(var i=0;i<c.length;i++){this.b[this.n++]=c[i];' +
    'if(this.n===1024){this.port.postMessage(this.b.slice(0));this.n=0}}}return true}}' +
    'registerProcessor("oido-captura",C)';

  function abrir(op) {
    op = op || {};
    var nav = raiz.navigator, AC = raiz.AudioContext || raiz.webkitAudioContext;
    if (!nav || !nav.mediaDevices || !nav.mediaDevices.getUserMedia || !AC) {
      return Promise.reject(new Error('Sin micrófono: hace falta https (o localhost) y un navegador con getUserMedia y Web Audio'));
    }
    var avisos = [];
    try { if (nav.audioSession) nav.audioSession.type = 'play-and-record'; } catch (e) { avisos.push('audioSession no aceptado'); }
    var ctx = new AC({ latencyHint: 'interactive' }); // crear dentro del toque (iOS)
    var pide = { echoCancellation: !!op.eco, noiseSuppression: false, autoGainControl: false, channelCount: 1 };
    var reanuda = ctx.resume();
    return nav.mediaDevices.getUserMedia({ audio: pide, video: false }).then(function (stream) {
      var pista = stream.getAudioTracks()[0];
      var fin = pista.applyConstraints ? pista.applyConstraints(pide).catch(function () { avisos.push('applyConstraints falló'); }) : null;
      return Promise.resolve(fin).then(function () { return reanuda; }).then(function () {
        var ajustes = pista.getSettings ? pista.getSettings() : {};
        ['echoCancellation', 'noiseSuppression', 'autoGainControl'].forEach(function (k) {
          if (ajustes[k] === undefined) avisos.push(k + ': el navegador no informa');
          else if (ajustes[k] !== pide[k]) avisos.push(k + ' quedó en ' + ajustes[k]);
        });
        var fuente = ctx.createMediaStreamSource(stream), mudo = ctx.createGain(), nodo;
        var anillo = new Float32Array(Math.round(ctx.sampleRate * 3)), pos = 0, oyentes = [];
        mudo.gain.value = 0; mudo.connect(ctx.destination);
        function recibe(bloque) {
          for (var i = 0; i < bloque.length; i++) { anillo[pos] = bloque[i]; pos = (pos + 1) % anillo.length; }
          oyentes.forEach(function (fn) { fn(bloque); });
        }
        function respaldo() {
          avisos.push('sin AudioWorklet: se usa ScriptProcessor');
          nodo = ctx.createScriptProcessor(1024, 1, 1);
          nodo.onaudioprocess = function (e) { recibe(new Float32Array(e.inputBuffer.getChannelData(0))); };
        }
        var listo;
        if (ctx.audioWorklet) {
          var url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }));
          listo = ctx.audioWorklet.addModule(url).then(function () {
            URL.revokeObjectURL(url);
            nodo = new raiz.AudioWorkletNode(ctx, 'oido-captura');
            nodo.port.onmessage = function (e) { recibe(e.data); };
          }).catch(respaldo);
        } else listo = Promise.resolve(respaldo());
        return listo.then(function () {
          fuente.connect(nodo); nodo.connect(mudo);
          return {
            sampleRate: ctx.sampleRate, contexto: ctx, ajustes: ajustes, avisos: avisos,
            alBloque: function (fn) { oyentes.push(fn); },
            ultimo: function (n) {
              n = Math.min(n, anillo.length);
              var r = new Float32Array(n);
              for (var i = 0; i < n; i++) r[i] = anillo[(pos - n + i + anillo.length) % anillo.length];
              return r;
            },
            cerrar: function () {
              oyentes.length = 0; fuente.disconnect(); nodo.disconnect(); mudo.disconnect();
              stream.getTracks().forEach(function (t) { t.stop(); });
              return ctx.close();
            }
          };
        });
      });
    }).catch(function (e) { if (ctx.state !== 'closed') ctx.close(); throw e; });
  }

  var Oido = {
    CUERDAS: CUERDAS, abrir: abrir, calibrar: calibrar, f0: f0, afinar: afinar,
    verificarCuerda: verificarCuerda, detectorAtaques: detectorAtaques, ataques: ataques,
    comprobarAcorde: comprobarAcorde
  };
  raiz.Oido = Oido;
  if (typeof module !== 'undefined' && module.exports) module.exports = Oido;
})(typeof window !== 'undefined' ? window : globalThis);
