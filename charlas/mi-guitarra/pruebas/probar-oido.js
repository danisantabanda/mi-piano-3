/* node probar-oido.js [sr=48000] [semilla=12345]  — señales SINTÉTICAS. No dice nada sobre guitarra ni micrófono reales. */
'use strict';
const O = require('../oido.js');
const SR = +process.argv[2] || 48000;

let semilla = +process.argv[3] || 12345;
const azar = () => (semilla = (semilla * 1664525 + 1013904223) >>> 0) / 4294967296;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const desv = (f, c) => f * Math.pow(2, c / 1200);
const nuevo = (seg) => new Float32Array(Math.round(seg * SR));
const rms = (b) => Math.sqrt(b.reduce((s, x) => s + x * x, 0) / b.length);

/* cuerda pulsada aditiva: armónicos 1/h con posición de pulsado, decaimiento e inarmonicidad */
function aditiva(dest, f, { ini = 0, amp = 0.3, B = 0.00008, fund = 1, tau = 1.5 } = {}) {
  const i0 = Math.round(ini * SR), pos = 0.13 + 0.15 * azar();
  for (let h = 1; h <= 14; h++) {
    const fh = f * h * Math.sqrt((1 + B * h * h) / (1 + B)); // parcial 1 exactamente en f
    if (fh > SR / 2.2) break;
    const a = amp * Math.abs(Math.sin(Math.PI * h * pos)) / h * (h === 1 ? fund : 1);
    const fase = azar() * 6.283, t = tau / (1 + 0.35 * (h - 1));
    for (let i = i0; i < dest.length; i++) {
      const s = (i - i0) / SR;
      dest[i] += a * Math.sin(6.283185307 * fh * s + fase) * Math.exp(-s / t) * Math.min(1, s / 0.004);
    }
  }
  return dest;
}
/* Karplus-Strong con retardo fraccionario (filtro de media = 0,5 muestras) */
function karplus(dest, f, { ini = 0, amp = 0.4 } = {}) {
  const P = SR / f - 0.5, N = Math.floor(P), fr = P - N, i0 = Math.round(ini * SR);
  const y = new Float64Array(dest.length - i0);
  let ant = 0;
  for (let i = 0; i < y.length; i++) {
    if (i <= N + 1) y[i] = (azar() * 2 - 1) * amp;
    else {
      const x = y[i - N] * (1 - fr) + y[i - N - 1] * fr;
      y[i] = 0.997 * 0.5 * (x + ant); ant = x;
    }
    dest[i0 + i] += y[i];
  }
  return dest;
}
function ruido(dest, nivel) { for (let i = 0; i < dest.length; i++) { // gaussiano
  dest[i] += nivel * Math.sqrt(-2 * Math.log(azar() + 1e-12)) * Math.cos(6.283185307 * azar()); } return dest; }
const conSNR = (b, db) => ruido(b, rms(b) / Math.pow(10, db / 20));
function voz(dest, f, amp) { let fase = 0; for (let i = 0; i < dest.length; i++) {
  fase += 6.283185307 * f * (1 + 0.02 * Math.sin(6.283185307 * 5.5 * i / SR)) / SR;
  dest[i] += amp * (Math.sin(fase) + 0.7 * Math.sin(2 * fase) + 0.5 * Math.sin(3 * fase) + 0.2 * Math.sin(4 * fase)); } return dest; }

const titulo = (t) => console.log('\n## ' + t);
const cuenta = (lista) => lista.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {});
console.log('Frecuencia de muestreo: ' + SR + ', semilla ' + semilla);

titulo('Afinador: error en cents (medido - real), 6 cuerdas x desvíos -30,-12,0,+7,+25');
const gens = {
  'aditiva limpia': (f) => aditiva(nuevo(1), f),
  'aditiva SNR 20 dB': (f) => conSNR(aditiva(nuevo(1), f), 20),
  'aditiva SNR 10 dB': (f) => conSNR(aditiva(nuevo(1), f), 10),
  'fundamental al 10 %': (f) => aditiva(nuevo(1), f, { fund: 0.1 }),
  'inarmonicidad alta B=5e-4': (f) => aditiva(nuevo(1), f, { B: 0.0005 }),
  'Karplus-Strong': (f) => karplus(nuevo(1), f),
  'Karplus-Strong SNR 20 dB': (f) => conSNR(karplus(nuevo(1), f), 20),
  'nivel muy bajo (amp 0,01)': (f) => aditiva(nuevo(1), f, { amp: 0.01 }),
};
for (const [nombre, g] of Object.entries(gens)) {
  const err = []; let duda = 0, total = 0, peor = '';
  let max = 0;
  for (let rep = 0; rep < 2; rep++) for (const c of O.CUERDAS) for (const d of [-30, -12, 0, 7, 25]) {
    total++;
    const real = desv(c.hz, d), r = O.afinar(g(real), SR, c.id);
    if (!r.hz) { duda++; continue; }
    const e = 1200 * Math.log2(r.hz / real);
    err.push(Math.abs(e));
    if (Math.abs(e) > max) { max = Math.abs(e); peor = c.id + ' ' + d; }
  }
  err.sort((a, b) => a - b);
  console.log(`${nombre.padEnd(28)} medidas ${err.length}/${total}, no_seguro ${duda}, mediana ${err.length ? err[err.length >> 1].toFixed(2) : '-'}, p95 ${err.length ? err[Math.floor(err.length * 0.95)].toFixed(2) : '-'}, max ${max.toFixed(2)} (${peor}), >10 cents: ${err.filter((e) => e > 10).length}`);
}

titulo('verificarCuerda (10 repeticiones por cuerda y caso)');
const casos = {
  'correcta (±15 cents, SNR 25)': [(f) => conSNR(aditiva(nuevo(1), desv(f, azar() * 30 - 15)), 25), 'si'],
  'correcta Karplus': [(f) => conSNR(karplus(nuevo(1), f), 25), 'si'],
  'un semitono arriba': [(f) => conSNR(aditiva(nuevo(1), desv(f, 100)), 25), 'no'],
  'un tono abajo': [(f) => conSNR(aditiva(nuevo(1), desv(f, -200)), 25), 'no'],
  'cuerda vecina (+500 cents)': [(f) => conSNR(aditiva(nuevo(1), desv(f, 500)), 25), 'no'],
  'octava arriba': [(f) => conSNR(aditiva(nuevo(1), f * 2), 25), 'no_seguro'],
  'solo ruido': [() => ruido(nuevo(1), 0.01), 'no_seguro'],
  'voz cantando la nota (sin guitarra)': [(f) => voz(nuevo(1), f, 0.15), 'no_seguro'],
  'voz que se apaga, cantando la nota': [(f) => voz(nuevo(1), f, 0.15).map((x, i) => x * Math.exp(-i / SR)), 'no_seguro'],
  'correcta + voz a otra nota': [(f) => voz(aditiva(nuevo(1), f), f * 1.335, 0.08), 'si'],
  'correcta + cuerda vecina sonando': [(f) => aditiva(aditiva(nuevo(1), f), desv(f, 500), { amp: 0.25 }), 'no_seguro'],
};
for (const [nombre, [g, ideal]] of Object.entries(casos)) {
  const res = [];
  for (const c of O.CUERDAS) for (let i = 0; i < 10; i++) res.push(O.verificarCuerda(g(c.hz), SR, c.id).resultado);
  console.log(`${nombre.padEnd(38)} ideal=${ideal.padEnd(9)} -> ${JSON.stringify(cuenta(res))}`);
}

titulo('Ataques: 8 golpes por toma, ventana -50..+100 ms desde el primer roce');
function toma(salaRms, opciones, paso, amp) {
  const dur = 0.5 + 8 * paso + 0.5, b = nuevo(dur), reales = [];
  for (let k = 0; k < 8; k++) {
    const t = 0.5 + k * paso + azar() * 0.02; reales.push(t);
    if (opciones !== nota) { const i0 = Math.round(t * SR); for (let i = i0; i < b.length; i++) b[i] *= 0.3 + 0.7 * Math.max(0, 1 - (i - i0) / (0.008 * SR)); }
    opciones(b, t, amp);
  }
  ruido(b, salaRms);
  return { b, reales };
}
const nota = (b, t, amp) => aditiva(b, O.CUERDAS[Math.floor(azar() * 6)].hz, { ini: t, amp, tau: 1 });
const misma = (b, t, amp) => aditiva(b, O.CUERDAS[1].hz, { ini: t, amp, tau: 1.5 });
const rasgueo = (b, t, amp) => [45, 52, 57, 61, 64].forEach((m, i) => aditiva(b, hz(m), { ini: t + i * 0.012, amp: amp / 2.5, tau: 1 }));
for (const [nombre, gen, paso, amp] of [['notas sueltas 0,5 s', nota, 0.5, 0.3], ['misma cuerda repetida 0,4 s', misma, 0.4, 0.3],
  ['rasgueos 0,4 s', rasgueo, 0.4, 0.3], ['rasgueos rápidos 0,18 s', rasgueo, 0.18, 0.3], ['notas suaves (amp 0,03)', nota, 0.5, 0.03]]) {
  for (const sala of [0.001, 0.01, 0.03]) {
    let vp = 0, fp = 0, tot = 0; const lat = [];
    const cal = O.calibrar(ruido(nuevo(2), sala), SR);
    for (let rep = 0; rep < 3; rep++) {
      const { b, reales } = toma(sala, gen, paso, amp);
      const det = O.ataques(b, SR, { calibracion: cal });
      const usados = new Set();
      for (const d of det) {
        const i = reales.findIndex((t, j) => !usados.has(j) && d.t - t >= -0.05 && d.t - t <= 0.1);
        if (i < 0) fp++; else { usados.add(i); vp++; lat.push((d.t - reales[i]) * 1000); }
      }
      tot += 8;
    }
    lat.sort((a, b) => a - b);
    console.log(`${nombre.padEnd(30)} sala rms ${String(sala).padEnd(6)} detectados ${vp}/${tot}, falsos ${fp}, desfase mediano ${lat.length ? lat[lat.length >> 1].toFixed(0) : '-'} ms`);
  }
}
for (const s of [0, 0.5, 1]) {
  let n = 0; for (let i = 0; i < 10; i++) n += O.ataques(ruido(nuevo(3), 0.01), SR, { sensibilidad: s, calibracion: O.calibrar(ruido(nuevo(2), 0.01), SR) }).length;
  console.log(`30 s de ruido blanco, sensibilidad ${s}: falsos ${n}`);
}
{ const b = nuevo(10); for (let i = 0; i < 20; i++) { const k = Math.round((0.3 + i * 0.45) * SR); for (let j = 0; j < 200; j++) b[k + j] += (azar() * 2 - 1) * 0.3 * Math.exp(-j / 50); }
  console.log(`20 golpes secos (palmada/mesa), no son guitarra: detectados como ataque ${O.ataques(ruido(b, 0.001), SR).length}`); }
{ const b = nuevo(5); for (let i = 0; i < 8; i++) { const s = nuevo(0.3); voz(s, 200 + 40 * (i % 3), 0.1); const k = Math.round((0.3 + i * 0.55) * SR); for (let j = 0; j < s.length; j++) b[k + j] += s[j] * Math.min(1, j / (0.03 * SR), (s.length - j) / (0.03 * SR)); }
  console.log(`8 sílabas cantadas, no son guitarra: detectadas como ataque ${O.ataques(ruido(b, 0.001), SR).length}`); }
{ const b = nuevo(5); for (let i = 0; i < 8; i++) { const s = nuevo(0.3); voz(s, 200 + 40 * (i % 3), 0.1); const k = Math.round((0.3 + i * 0.55) * SR); for (let j = 0; j < s.length; j++) b[k + j] += s[j] * Math.min(1, j / (0.004 * SR), (s.length - j) / (0.03 * SR)); }
  console.log(`8 sílabas de entrada brusca (tipo "¡ta!"): detectadas como ataque ${O.ataques(ruido(b, 0.001), SR).length}`); }

titulo('comprobarAcorde (25 tomas por fila; se pide La, Mi y Mim)');
const V = { La: [45, 52, 57, 61, 64], Mi: [40, 47, 52, 56, 59, 64], Mim: [40, 47, 52, 55, 59, 64], Lam: [45, 52, 57, 60, 64], Re: [50, 57, 62, 66], Do: [48, 52, 55, 60, 64], Sol: [43, 47, 50, 55, 59, 67] };
function rasga(notas, { gen = aditiva, desafina = 8, snr = 30, fund = 1 } = {}) {
  const b = nuevo(1);
  notas.forEach((m, i) => gen(b, desv(hz(m), (azar() * 2 - 1) * desafina), { ini: 0.05 + i * 0.015, amp: 0.1 * (0.6 + 0.8 * azar()), fund }));
  return conSNR(b, snr);
}
const filas = [];
for (const k of Object.keys(V)) filas.push([k + ' aditiva', () => rasga(V[k]), k]);
for (const k of ['La', 'Mi', 'Mim']) filas.push([k + ' Karplus', () => rasga(V[k], { gen: karplus }), k]);
for (const k of ['La', 'Mi', 'Mim']) filas.push([k + ' SNR 10 dB', () => rasga(V[k], { snr: 10 }), k]);
for (const k of ['La', 'Mi', 'Mim']) filas.push([k + ' graves débiles (fund 15 %)', () => rasga(V[k], { fund: 0.15 }), k]);
for (const k of ['La', 'Mi', 'Mim']) filas.push([k + ' desafinado ±30 cents', () => rasga(V[k], { desafina: 30 }), k]);
filas.push(['Mi sin la nota Sol# (cuerda 3 muda)', () => rasga([40, 47, 52, 59, 64]), '-']);
filas.push(['Mi con cuerda 3 al aire (es Mim)', () => rasga(V.Mim), 'Mim']);
filas.push(['La con un dedo mal (Do en vez de Do#)', () => rasga(V.Lam), 'Lam']);
filas.push(['nota sola Mi2', () => rasga([40]), '-']);
filas.push(['nota sola La2', () => rasga([45]), '-']);
filas.push(['solo cuerdas al aire', () => rasga([40, 45, 50, 55, 59, 64]), '-']);
filas.push(['solo ruido', () => ruido(nuevo(1), 0.02), '-']);
filas.push(['voz sola', () => voz(nuevo(1), 220, 0.15), '-']);
for (const [nombre, g, verdad] of filas) {
  const res = { La: [], Mi: [], Mim: [] };
  for (let i = 0; i < 25; i++) { const b = g(); for (const p of Object.keys(res)) res[p].push(O.comprobarAcorde(b, SR, p).resultado); }
  const txt = Object.keys(res).map((p) => { const c = cuenta(res[p]); return `${p}${p === verdad ? '*' : ''}: si ${c.si || 0} no ${c.no || 0} ? ${c.no_seguro || 0}`; }).join(' | ');
  console.log(`${nombre.padEnd(40)} ${txt}`);
}

titulo('Coste en este equipo (una tableta es más lenta)');
const b = rasga(V.Mi);
for (const [n, f] of [['afinar (1 s de audio)', () => O.afinar(b, SR, 'E2')], ['comprobarAcorde', () => O.comprobarAcorde(b, SR, 'Mi')], ['ataques (1 s de audio)', () => O.ataques(b, SR)]]) {
  const t = process.hrtime.bigint(); for (let i = 0; i < 20; i++) f();
  console.log(`${n}: ${(Number(process.hrtime.bigint() - t) / 2e7).toFixed(1)} ms`);
}
