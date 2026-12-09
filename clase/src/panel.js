'use strict';
// =====================================================================
//  PANEL DE PAPÁ: sello JSB 3 s → resumen, una tarjeta por niño con gráficas SVG hechas por código, ajustes y créditos.
//  Los datos salen de G.d.ninos[n].sesiones (nucleo.js · Hist). Con ?demo=1 se siembran 14 días ficticios solo en memoria.
// =====================================================================
const PN = { azul: '#1d3a8a', oro: '#c9971a', sello: '#8a1414', verde: '#4f8a5b', verde2: '#9cc4a0', tinta: '#3b2412', rejilla: '#e6dcbf', suave: '#8a7a5a', pista: '#efe5c6' };
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], DIAS_L = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const fMas = (f, d) => { const x = new Date(f + 'T12:00:00'); x.setDate(x.getDate() + d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const fCorta = f => { const x = new Date(f + 'T12:00:00'); return x.getDate() + ' ' + MESES[x.getMonth()]; };
const SEC = { sarah: ['l1'], david: ['preludio', 'l1'] }; // las lecciones de la unidad 1 de cada niño
const NOM_LEC = { preludio: 'Preludio', l1: 'Lección 1' };
const pnT = (x, y, t, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-family="Andika,sans-serif" font-size="' + (o.s || 12) + '" font-weight="' + (o.w || 400) + '" fill="' + (o.c || PN.suave) + '" text-anchor="' + (o.a || 'middle') + '">' + t + '</text>'; };

const Panel = {
  abrir() {
    if (C.panel) return; C.panel = true; V.pantalla('panel', true); Panel.dibujar(); lg('panel', {}); if (C.clase && !C.pausa) { Pausa.abrir('panel', { tecla: false }); V.pantalla('pausa', false); }
  },
  cerrar() { C.panel = false; V.pantalla('panel', false); if (C.pausa && C.pausa.motivo === 'panel') { Pausa.otra(); } },
  // «Sonido del piano»: Salamander de la tablet o el piano que tocamos (MIDI de salida)
  selPiano() {
    const m = Mus.info(), sel = x => (m.ajuste === x || (m.ajuste === 'auto' && m.modo === x)) ? ' sel' : '';
    const salida = m.salida ? 'Salida MIDI detectada: <b>' + m.salida + '</b>.' : '<b>No hay salida MIDI</b>' + (Salida.estado === 'sin-permiso' ? ' (el navegador no dio permiso)' : Salida.estado === 'sin-soporte' ? ' (este navegador no tiene Web MIDI)' : '') + ': mientras tanto suena el Salamander de la tablet.';
    return '<div id="sel-piano"><h3>Sonido del piano</h3><div class="opc">' +
      '<button data-p="app" id="pn-app" class="' + sel('app').trim() + '"><b>Piano de la app (Salamander)</b><span>La tablet toca la música (Mozart, Bach, demostraciones) y también lo que toca el niño. Baja el volumen del piano para no oír doble.</span></button>' +
      '<button data-p="mio" id="pn-mio" class="' + sel('mio').trim() + '"><b>Mi piano (el que tocamos)</b><span>Lo que toca el niño suena solo en su piano; la música de la app se envía por MIDI al piano. Tic, las voces y los efectos siempre suenan en la tablet.</span></button></div>' +
      '<div class="fila" id="pn-estado">Ahora: <b>' + (m.modo === 'mio' ? 'Mi piano (por MIDI)' : 'Piano de la app (Salamander)') + '</b>' + (m.ajuste === 'auto' ? ' · elegido solo (hay salida MIDI = Mi piano; si no, Salamander)' : '') + (m.cayo ? ' · pediste «Mi piano» pero no hay salida MIDI: suena el Salamander' : '') + '</div><div class="fila" id="pn-salida">' + salida + '</div>' +
      '<button id="pn-prueba" class="peq">Probar el sonido (DO RE MI)</button></div>';
  },
  probarPiano() { A.iniciar(); try { Salida.iniciar(); } catch (e) { } const t = (A.listo ? KitSonido.ahora() : 0) + .08; [60, 62, 64].forEach((n, i) => A.piano(n, 80, t + i * .5, .6)); lg('piano-prueba', { modo: Mus.modo() }); },
  // «oír cómo lo tocó»: la grabación del dúo de su última clase (suena aunque la clase esté en pausa: usa el reloj de audio, no el virtual)
  oir(n) { const g = G.d.ninos[n].grab; if (!g || !g.length) return; A.iniciar(); const t = (A.listo ? KitSonido.ahora() : 0) + .1; g.forEach(([nn, tt, v]) => A.piano(nn, v || 80, t + tt, .9)); lg('panel-oir', { n }); },

  // ---------- datos ----------
  sesiones(n) { return (G.d.ninos[n].sesiones || []).slice(); },
  minPorDia(n, dias) { const hoy = Dia.hoy(), m = {}; Panel.sesiones(n).forEach(s => { m[s.fecha] = (m[s.fecha] || 0) + (s.min || 0); }); const r = []; for (let i = dias - 1; i >= 0; i--) { const f = fMas(hoy, -i); r.push({ f, min: +(m[f] || 0).toFixed(1) }); } return r; },
  racha(n) { const dias = new Set(Panel.sesiones(n).map(s => s.fecha)), hoy = Dia.hoy(); let f = dias.has(hoy) ? hoy : fMas(hoy, -1), r = 0; while (dias.has(f)) { r++; f = fMas(f, -1); } return r; },

  // ---------- gráficas (SVG por código; azul tinta, oro, rojo sello y verdes suaves; sin 3D) ----------
  vacio(w, h, t) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="gr">' + pnT(w / 2, h / 2 + 4, t, { s: 14, c: PN.suave }) + '</svg>'; },
  // (a) minutos de práctica por día, últimos 14 días
  gMinutos(n) {
    const d = Panel.minPorDia(n, 14), W = 520, H = 168, x0 = 30, y0 = 14, x1 = W - 6, y1 = H - 28, mx = Math.max(20, Math.ceil(Math.max(...d.map(x => x.min)) / 10) * 10);
    if (!d.some(x => x.min > 0)) return Panel.vacio(W, 80, 'Todavía no hay clases guardadas');
    let g = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="gr" role="img" aria-label="Minutos de práctica por día">';
    [0, .5, 1].forEach(k => { const y = y1 - k * (y1 - y0); g += '<path d="M' + x0 + ' ' + y + 'H' + x1 + '" stroke="' + PN.rejilla + '" stroke-width="1"' + (k ? ' stroke-dasharray="3 4"' : '') + '/>' + pnT(x0 - 6, y + 4, Math.round(mx * k), { a: 'end', s: 11 }); });
    const bw = (x1 - x0) / d.length;
    d.forEach((x, i) => { const cx = x0 + bw * (i + .5), h = x.min / mx * (y1 - y0), hoy = i === d.length - 1;
      if (x.min > 0) g += '<rect x="' + (cx - bw * .3) + '" y="' + (y1 - h) + '" width="' + bw * .6 + '" height="' + h + '" rx="4" fill="' + (hoy ? PN.oro : PN.azul) + '"><title>' + fCorta(x.f) + ' · ' + x.min + ' min</title></rect>' + pnT(cx, y1 - h - 4, Math.round(x.min), { s: 11, c: PN.tinta, w: 700 });
      else g += '<circle cx="' + cx + '" cy="' + (y1 - 3) + '" r="2" fill="' + PN.rejilla + '"/>';
      if (i % 2 === (d.length - 1) % 2) g += pnT(cx, H - 10, fCorta(x.f).replace(' ', '&nbsp;'), { s: 10.5 });
    });
    return g + '</svg>';
  },
  // (b) lecciones completadas y racha: números grandes + los últimos 14 días como puntos
  gRacha(n) {
    const k = G.d.ninos[n], d = Panel.minPorDia(n, 14), r = Panel.racha(n), comp = k.hechas.length, W = 520, H = 96;
    let g = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="gr" role="img" aria-label="Lecciones completadas y racha">';
    g += pnT(6, 44, comp, { s: 44, c: PN.azul, w: 700, a: 'start' }) + pnT(6, 66, comp === 1 ? 'lección completada' : 'lecciones completadas', { s: 12, a: 'start' });
    g += pnT(176, 44, r, { s: 44, c: r ? PN.oro : PN.suave, w: 700, a: 'start' }) + pnT(176, 66, r === 1 ? 'día seguido' : 'días seguidos', { s: 12, a: 'start' });
    const x0 = 300, bw = (W - 8 - x0) / 14;
    d.forEach((x, i) => { const cx = x0 + bw * (i + .5), on = x.min > 0; g += '<circle cx="' + cx + '" cy="38" r="' + (bw * .34) + '" fill="' + (on ? PN.verde : 'none') + '" stroke="' + (on ? PN.verde : PN.rejilla) + '" stroke-width="2"><title>' + fCorta(x.f) + (on ? ' · practicó' : ' · sin clase') + '</title></circle>'; });
    g += pnT(x0, 70, 'últimos 14 días', { s: 11, a: 'start' }) + pnT(W - 8, 70, 'hoy', { s: 11, a: 'end' });
    return g + '</svg>';
  },
  // (c) acierto por ejercicio en la última clase: barras horizontales con ✓ / ⚠ y, si hay grabación, ▶
  gEjercicios(n) {
    const ss = Panel.sesiones(n), u = ss[ss.length - 1]; if (!u || !(u.ejercicios || []).length) return Panel.vacio(520, 80, 'Sin ejercicios medidos todavía');
    const k = G.d.ninos[n], hayGrab = !!(k.grab && k.grab.length); let L = u.ejercicios.map(e => ({ e, bien: e.ok >= e.total }));
    if (L.length > 9) { const mal = L.filter(x => !x.bien), bien = L.filter(x => x.bien); L = L.filter(x => mal.includes(x) || bien.slice(0, Math.max(0, 9 - mal.length)).includes(x)).slice(0, 9); }
    const fh = 25, W = 520, H = L.length * fh + 6, xl = 190, xb = 342, xw = xb - xl - 6; let g = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="gr" role="img" aria-label="Acierto por ejercicio en la última clase">';
    L.forEach(({ e, bien }, i) => { const y = 3 + i * fh, p = e.total ? e.ok / e.total : 0, col = bien ? PN.verde : PN.sello, tag = e.tag.length > 27 ? e.tag.slice(0, 26) + '…' : e.tag;
      g += pnT(xl - 28, y + 15, tag, { a: 'end', s: 12, c: PN.tinta }) + '<g class="mk">' + pnT(xl - 14, y + 16, bien ? '✓' : '⚠', { s: 13, c: col, w: 700 }) + '</g>';
      g += '<rect x="' + xl + '" y="' + (y + 5) + '" width="' + xw + '" height="12" rx="6" fill="' + PN.pista + '"/><rect x="' + xl + '" y="' + (y + 5) + '" width="' + Math.max(p ? 8 : 0, xw * p) + '" height="12" rx="6" fill="' + (bien ? PN.verde2 : '#d79a94') + '" stroke="' + col + '" stroke-width="1.2"><title>' + e.tag + ' · ' + e.ok + ' de ' + e.total + '</title></rect>';
      g += pnT(xb + 6, y + 15, e.ok + '/' + e.total, { a: 'start', s: 12, c: PN.tinta, w: 700 });
      if (!bien && hayGrab) g += '<g class="oir" data-n="' + n + '" style="cursor:pointer"><title>oír cómo lo tocó</title><circle cx="' + (xb + 66) + '" cy="' + (y + 11) + '" r="10" fill="' + PN.azul + '"/><path d="M' + (xb + 62.5) + ' ' + (y + 6) + 'l9 5-9 5z" fill="#fff"/></g>' + pnT(xb + 82, y + 15, 'oír cómo lo tocó', { a: 'start', s: 11 });
    });
    return g + '</svg>';
  },
  // (d) ayudas y aporreos por clase: barras apiladas pequeñas (últimas 10 clases)
  gAyudas(n) {
    const ss = Panel.sesiones(n).slice(-10); if (!ss.length) return Panel.vacio(520, 70, 'Sin clases todavía');
    const W = 520, H = 110, x0 = 8, y1 = H - 22, y0 = 8, S = ss.map(s => [s.ayudas ? s.ayudas.demos || 0 : 0, s.ayudas ? s.ayudas.tic || 0 : 0, s.aporreos || 0]), mx = Math.max(3, ...S.map(a => a[0] + a[1] + a[2])), cols = [PN.azul, PN.oro, PN.sello], nom = ['Bach demostró', 'Tic tocó contigo', 'aporreos'];
    let g = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="gr" role="img" aria-label="Ayudas y aporreos por clase">', bw = Math.min(24, 290 / (ss.length * 1.5));
    g += '<path d="M' + x0 + ' ' + y1 + 'H' + (x0 + ss.length * bw * 1.5) + '" stroke="' + PN.rejilla + '"/>';
    ss.forEach((s, i) => { let y = y1; const cx = x0 + 6 + i * bw * 1.5; S[i].forEach((v, j) => { if (!v) return; const h = v / mx * (y1 - y0); y -= h; g += '<rect x="' + cx + '" y="' + y + '" width="' + bw + '" height="' + (h - 1) + '" rx="3" fill="' + cols[j] + '"><title>' + fCorta(s.fecha) + ' · ' + nom[j] + ': ' + v + '</title></rect>'; }); g += pnT(cx + bw / 2, H - 8, fCorta(s.fecha).split(' ')[0], { s: 10.5 }); });
    const lx = 340; nom.forEach((t, j) => { g += '<rect x="' + lx + '" y="' + (20 + j * 24) + '" width="12" height="12" rx="3" fill="' + cols[j] + '"/>' + pnT(lx + 20, 31 + j * 24, t, { a: 'start', s: 12, c: PN.tinta }); });
    return g + '</svg>';
  },
  anillo(hechas, total) { const r = 30, c = 2 * Math.PI * r, p = total ? Math.min(1, hechas / total) : 0;
    return '<svg viewBox="0 0 76 76" class="anillo" role="img" aria-label="Unidad 1: ' + hechas + ' de ' + total + '"><circle cx="38" cy="38" r="' + r + '" fill="none" stroke="' + PN.pista + '" stroke-width="9"/><circle cx="38" cy="38" r="' + r + '" fill="none" stroke="' + PN.oro + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (c * p) + ' ' + c + '" transform="rotate(-90 38 38)"/><text x="38" y="44" text-anchor="middle" font-family="Andika,sans-serif" font-weight="700" font-size="19" fill="' + PN.azul + '">' + hechas + '/' + total + '</text></svg>'; },

  detalle(n) { // el registro fino de la última clase (lo que había antes), plegado
    const k = G.d.ninos[n], x = ['preludio', 'l1'].filter(z => k.reg[z]).pop(); if (!x) return '';
    const r = k.reg[x], c = r.cnt || {}, med = (r.medido || []).map(m => m.tag + ': ' + (m.ok ? '✓' : '·') + ' ' + m.aciertos + '/' + m.total + (m.intentos > 1 ? ' (' + m.intentos + '.º intento)' : '')).join('<br>');
    return '<details class="det"><summary>Detalle de la última clase · ' + NOM_LEC[x] + ' · ' + r.fecha + '</summary>' + (n === 'sarah' && k.reto ? '<div class="fila">Reto de entrada: ' + (k.reto.do4 || '') + ' · DO encontrados ' + (k.reto.doTodos || '') + ' · ecos ' + (k.reto.ecos || '') + '</div>' : '') + (n === 'david' && k.reto && k.reto.partes ? '<div class="fila">Repaso: ' + Object.entries(k.reto.partes).map(([a, b]) => a + ' ' + (b ? '✓' : '✗')).join(' · ') + '</div>' : '') +
      '<div class="fila">Lo medido:<br>' + (med || '—') + '</div><div class="fila">Manos en las teclas: <b>' + (r.manosPct != null ? r.manosPct + ' %' : '—') + '</b> del tiempo de piano</div><div class="fila">Fallos ' + (c.fallos || 0) + ' · «toca otra cosa» ' + (c.otras || 0) + ' · quieto ' + (c.quieto || 0) + (r.aporreos && r.aporreos.length ? ' · aporreos en ' + r.aporreos.map(a => 'momento ' + (a.momento + 1)).join(', ') : '') + '</div><div class="fila">Duetos con Mozart (aciertos/notas): ' + ((r.duo || []).join(' · ') || '—') + '</div><div class="fila">Para el viernes: ¿numeró bien los dedos? ¿mano redonda en el dedo 1?</div></details>';
  },
  tarjeta(n) {
    const k = G.d.ninos[n], hoy = Dia.hoy(), sig = lecciónSiguiente(n), seq = SEC[n], hechas = seq.filter(x => k.hechas.some(h => h.id === x)).length, p = k.parcial;
    const actual = sig.ninguna ? 'Unidad 1 terminada' : sig.ya ? 'Hoy ya hizo su lección' : NOM_LEC[sig.id];
    const sub = p ? 'Quedó a medias: ' + NOM_LEC[p.tipo] + ' (momento ' + (p.idx + 1) + ')' : sig.ya ? 'Sello JSB de hoy' : sig.ninguna ? 'Nada pendiente' : 'Le toca hoy';
    return '<section class="nino" data-n="' + n + '"><header><div class="av av-' + n + '">' + NOMBRES[n][0] + '</div><div class="tt"><h2>' + NOMBRES[n] + '</h2><div class="lec"><b>' + actual + '</b> · ' + sub + '</div></div>' + '<div class="anw">' + Panel.anillo(hechas, seq.length) + '<div class="un">unidad 1</div></div></header>' +
      '<h4>Minutos de práctica · últimos 14 días</h4>' + Panel.gMinutos(n) + '<h4>Lecciones completadas y racha</h4>' + Panel.gRacha(n) + '<h4>Acierto por ejercicio · última clase</h4>' + Panel.gEjercicios(n) + '<h4>Ayudas y aporreos por clase</h4>' + Panel.gAyudas(n) + Panel.detalle(n) + '</section>';
  },
  resumen() {
    const x = new Date(Dia.hoy() + 'T12:00:00'), m = Mus.info(), disp = Entrada.dispositivos.join(', ');
    return '<div class="res"><div class="tar"><i>Hoy</i><b>' + DIAS_L[x.getDay()] + ' ' + x.getDate() + ' de ' + MESES_L[x.getMonth()] + '</b>' + (G.d.diaFijo ? '<span>día simulado</span>' : '') + '</div>' +
      '<div class="tar"><i>Piano conectado</i><b><span class="pt ' + (disp ? 'ok' : 'no') + '"></span>' + (disp || 'no detectado') + '</b><span>teclas medidas ' + G.d.calib.lo + ' a ' + G.d.calib.hi + (G.d.ajustes.teclado ? ' · teclado en pantalla' : '') + '</span></div>' +
      '<div class="tar"><i>Sonido del piano</i><b>' + (m.modo === 'mio' ? 'Mi piano (MIDI)' : 'Salamander (tablet)') + '</b><span>' + (m.ajuste === 'auto' ? 'elegido solo' : 'elegido por ti') + (m.cayo ? ' · sin salida MIDI' : '') + '</span></div></div>';
  },
  dibujar() {
    const p = V.pantalla('panel', true), sf = '<span class="sinfirmar">sin firmar</span>';
    p.innerHTML = '<div class="pn"><header class="cab"><div class="sellojsb">JSB</div><div class="tit"><h1>Panel de papá</h1><div class="psub">Mi Piano · El cuaderno de Bach' + (G.demo ? ' · <b>datos de muestra (no se guardan)</b>' : '') + '</div></div><a class="bt" id="pn-guia" href="guia/" target="_blank" rel="noopener">Ver la guía</a><button class="bt" id="pn-volver">Volver</button></header>' +
      Panel.resumen() + '<div class="ninos">' + Panel.tarjeta('sarah') + Panel.tarjeta('david') + '</div>' +
      '<h3 class="sec">Ajustes</h3><div class="aj">' + Panel.selPiano() + '<div class="grid" id="pb"></div></div>' +
      '<h3 class="sec">Créditos</h3><div class="cred"><p><b>Invención 1 en Do, BWV 772</b> · Johann Sebastian Bach (BGA, 1853) · transcripción en LilyPond de Jeff Covey, Mutopia Project · licencia CC BY-SA 3.0 ' + sf + '</p><p><b>Tema de las 12 variaciones K. 265</b> · Mozart · edición Breitkopf, 1878 ' + sf + '</p><p><b>Praeludium BWV 846a</b>: sin transcribir (en la guía en papel no suena nada).</p><p>Voces y sonidos generados con ElevenLabs. «Sin firmar» marca lo que Daniel aún no ha firmado.</p></div></div>';
    p.querySelectorAll('#sel-piano button[data-p]').forEach(x => { x.onclick = () => { Mus.poner(x.dataset.p); Panel.dibujar(); }; });
    const pb = $('#pn-prueba', p); if (pb) pb.onclick = () => Panel.probarPiano();
    $('#pn-volver', p).onclick = () => Panel.cerrar();
    p.querySelectorAll('.oir').forEach(x => { x.onclick = () => Panel.oir(x.dataset.n); });
    const b = $('#pb', p), btn = (t, f, c) => { const x = el('button', c || '', b, t); x.onclick = f; return x; };
    btn('Medir teclado', () => Panel.medir()); btn('Teclado en pantalla: ' + (G.d.ajustes.teclado ? 'sí' : 'no'), () => { G.d.ajustes.teclado = !G.d.ajustes.teclado; G.guardar(); Panel.dibujar(); });
    btn('Simular día siguiente', () => { const d = new Date(Dia.hoy() + 'T12:00:00'); d.setDate(d.getDate() + 1); Dia.fijo = G.d.diaFijo = d.toISOString().slice(0, 10); G.guardar(); lg('dia', { fijo: Dia.fijo }); Panel.dibujar(); });
    ['sarah|l1|Probar: Lección 1 de Sarah', 'david|preludio|Probar: Preludio de David', 'david|l1|Probar: Lección 1 de David'].forEach(x => { const [a, c, t] = x.split('|'); btn(t, () => { try { sessionStorage.setItem('mp-prueba', a + ':' + c); } catch (e) { } location.href = location.pathname + location.search; }).title = 'no cuenta en el progreso'; });
    btn('Borrar progreso', () => { if (confirm('¿Borrar todo el progreso de Sarah y David?')) { G.borrar(); Dia.fijo = null; Panel.dibujar(); lg('borrar', {}); } }, 'pel');
  },
  medir() {
    const p = V.pantalla('panel', true); const fila = el('div', 'fila med', $('#pb', p), '<b>Toca la tecla MÁS GRAVE del piano…</b>'); const prev = Esc.libre; let paso = 0, lo = null;
    Esc.libre = e => { if (paso === 0) { lo = e.n; paso = 1; fila.innerHTML = 'Más grave: ' + lo + '. <b>Ahora toca la más AGUDA…</b>'; } else { const hi = e.n; if (hi > lo + 24) { G.d.calib = { lo, hi }; G.guardar(); Esc.libre = prev; Panel.dibujar(); } else fila.innerHTML = 'Esa no es más aguda. Toca la más aguda.'; } };
  },
};
