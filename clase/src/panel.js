'use strict';
// =====================================================================
//  PANEL DE PAPÁ: sello JSB 3 s → resumen, una tarjeta por niño con gráficas SVG hechas por código, ajustes y créditos.
//  Los datos salen de G.d.ninos[n].sesiones (nucleo.js · Hist). Con ?demo=1 se siembran 14 días ficticios solo en memoria.
// =====================================================================
const PN = { azul: '#1d3a8a', oro: '#c9971a', sello: '#8a1414', verde: '#4f8a5b', verde2: '#9cc4a0', tinta: '#3b2412', rejilla: '#e6dcbf', suave: '#8a7a5a', pista: '#efe5c6' };
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], DIAS_L = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const fMas = (f, d) => { const x = new Date(f + 'T12:00:00'); x.setDate(x.getDate() + d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const fCorta = f => { const x = new Date(f + 'T12:00:00'); return x.getDate() + ' ' + MESES[x.getMonth()]; };
const SEC = { get sarah() { return secuenciaDe('sarah'); }, get david() { return secuenciaDe('david'); } }; // las lecciones de la unidad 1 de cada niño
// nombre de una clase como la llama Daniel: «U.C · Nombre» (clases/indice.json, que build-clase mete en window.INDICE_CLASES); las de la fábrica que no estén allí usan su nombre
const nomLec = tipo => {
  if (tipo === 'preludio') return 'Preludio';
  const D = tipo && Fabrica.DATOS[tipo], id = D ? D.id : tipo === 'l1' ? 'u01-l001' : null, ix = id && (window.INDICE_CLASES || {})[id];
  return ix ? ix.codigo + ' · ' + ix.nombre : D ? (D.titulo || D.nombre) : tipo === 'l1' ? 'Lección 1' : String(tipo || '');
};
const pnT = (x, y, t, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-family="Andika,sans-serif" font-size="' + (o.s || 12) + '" font-weight="' + (o.w || 400) + '" fill="' + (o.c || PN.suave) + '" text-anchor="' + (o.a || 'middle') + '">' + t + '</text>'; };

const Panel = {
  // con el panel abierto no debe asomar nada de lo de atrás (el letrero «Toca la nota DO», avisos, el piano de la portada)
  tapa(si) { ['portada', 'quien', 'retomar', 'logo'].forEach(n => { const x = V.pantallas[n]; if (x) x.style.visibility = si ? 'hidden' : ''; }); if (V.avisoE) V.avisoE.style.visibility = si ? 'hidden' : ''; const b = document.getElementById('btn-teclado-pantalla'); if (b) b.style.visibility = si ? 'hidden' : ''; if (V.toque) V.toque.style.visibility = si ? 'hidden' : ''; },
  abrir() {
    if (C.panel) return; C.panel = true; Panel.tab = 'semana'; Panel.det = null; V.pantalla('panel', true); V.sello.style.visibility = 'hidden'; Panel.tapa(true); Panel.dibujar(); lg('panel', {}); if (C.clase && !C.pausa) { Pausa.abrir('panel', { tecla: false }); V.pantalla('pausa', false); }
  },
  cerrar() { C.panel = false; V.pantalla('panel', false); V.sello.style.visibility = ''; Panel.tapa(false); if (C.pausa && C.pausa.motivo === 'panel') { Pausa.otra(); } },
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
  // minutos de práctica por día, últimos 14 días (barras redondeadas, hoy en oro, promedio punteado)
  gMinutos(n) {
    const d = Panel.minPorDia(n, 14), W = 560, H = 150, x0 = 34, y0 = 16, x1 = W - 4, y1 = H - 26, mx = Math.max(20, Math.ceil(Math.max(...d.map(x => x.min)) / 10) * 10);
    if (!d.some(x => x.min > 0)) return Panel.vacio(W, H, 'Todavía no hay clases guardadas');
    let g = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="gr" role="img" aria-label="Minutos de práctica por día, últimos 14 días">';
    [0, .5, 1].forEach(k => { const y = y1 - k * (y1 - y0); g += '<path d="M' + x0 + ' ' + y + 'H' + x1 + '" stroke="' + PN.rejilla + '" stroke-width="1"' + (k ? ' stroke-dasharray="3 4"' : '') + '/>' + pnT(x0 - 6, y + 5, Math.round(mx * k), { a: 'end', s: 14 }); });
    const bw = (x1 - x0) / d.length, dc = d.filter(x => x.min > 0), prom = dc.length ? dc.reduce((a, x) => a + x.min, 0) / dc.length : 0, yp = y1 - prom / mx * (y1 - y0);
    d.forEach((x, i) => { const cx = x0 + bw * (i + .5), h = x.min / mx * (y1 - y0), hoy = i === d.length - 1;
      if (x.min > 0) g += '<rect x="' + (cx - bw * .32) + '" y="' + (y1 - h) + '" width="' + bw * .64 + '" height="' + h + '" rx="5" fill="' + (hoy ? PN.oro : PN.azul) + '"><title>' + fCorta(x.f) + ' · ' + x.min + ' min</title></rect>';
      else g += '<circle cx="' + cx + '" cy="' + (y1 - 3) + '" r="2" fill="' + PN.rejilla + '"/>';
      if (i % 3 === (d.length - 1) % 3) g += pnT(cx, H - 6, fCorta(x.f).replace(' ', '&nbsp;'), { s: 14 });
    });
    g += '<path d="M' + x0 + ' ' + yp + 'H' + x1 + '" stroke="' + PN.sello + '" stroke-width="1.6" stroke-dasharray="2 5" stroke-linecap="round"/>' + '<rect x="' + (x1 - 168) + '" y="' + (yp - 22) + '" width="168" height="20" rx="10" fill="#fffcf0" fill-opacity=".92"/>' + pnT(x1 - 6, yp - 8, 'promedio ' + Math.round(prom) + ' min por clase', { a: 'end', s: 14, c: PN.sello, w: 700 });
    return g + '</svg>';
  },
  // los 4 ejercicios más flojos de la última clase: barras horizontales finas, con «oír cómo lo tocó»
  flojos(n) {
    const ss = Panel.sesiones(n), u = ss[ss.length - 1]; if (!u || !(u.ejercicios || []).length) return '<div class="vacio">Sin ejercicios medidos todavía</div>';
    const k = G.d.ninos[n], hayGrab = !!(k.grab && k.grab.length);
    const L = u.ejercicios.map(e => ({ e, p: e.total ? e.ok / e.total : 1, bien: e.ok >= e.total })).sort((a, b) => a.p - b.p).slice(0, 4);
    return L.map(({ e, p, bien }) => '<div class="ej' + (bien ? '' : ' mal') + '"><span class="et" title="' + e.tag + '">' + e.tag + '</span><span class="barra"><i style="width:' + Math.max(p ? 6 : 0, p * 100) + '%"></i></span><b>' + e.ok + '/' + e.total + '</b>' + (!bien && hayGrab ? '<button class="oir" data-n="' + n + '" title="oír cómo lo tocó" aria-label="oír cómo lo tocó">&#9654; oír</button>' : '<em></em>') + '</div>').join('');
  },
  // (d) ayudas y aporreos por clase: barras apiladas pequeñas (últimas 10 clases)
  gAyudas(n) {
    const ss = Panel.sesiones(n).slice(-10); if (!ss.length) return Panel.vacio(400, 70, 'Sin clases todavía');
    const W = 400, H = 120, x0 = 8, y1 = H - 24, y0 = 8, S = ss.map(s => [s.ayudas ? s.ayudas.demos || 0 : 0, s.ayudas ? s.ayudas.tic || 0 : 0, s.aporreos || 0]), mx = Math.max(3, ...S.map(a => a[0] + a[1] + a[2])), cols = [PN.azul, PN.oro, PN.sello], nom = ['Bach demostró', 'Tic tocó contigo', 'aporreos'];
    let g = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="gr" role="img" aria-label="Ayudas y aporreos por clase">', bw = Math.min(24, 250 / (ss.length * 1.5));
    g += '<path d="M' + x0 + ' ' + y1 + 'H' + (x0 + ss.length * bw * 1.5) + '" stroke="' + PN.rejilla + '"/>';
    ss.forEach((s, i) => { let y = y1; const cx = x0 + 6 + i * bw * 1.5; S[i].forEach((v, j) => { if (!v) return; const h = v / mx * (y1 - y0); y -= h; g += '<rect x="' + cx + '" y="' + y + '" width="' + bw + '" height="' + (h - 1) + '" rx="3" fill="' + cols[j] + '"><title>' + fCorta(s.fecha) + ' · ' + nom[j] + ': ' + v + '</title></rect>'; }); g += pnT(cx + bw / 2, H - 5, fCorta(s.fecha).split(' ')[0], { s: 14 }); });
    const lx = 232; nom.forEach((t, j) => { g += '<rect x="' + lx + '" y="' + (20 + j * 24) + '" width="12" height="12" rx="3" fill="' + cols[j] + '"/>' + pnT(lx + 20, 31 + j * 24, t, { a: 'start', s: 14, c: PN.tinta }); });
    return g + '</svg>';
  },
  anillo(hechas, total) { const r = 24, c = 2 * Math.PI * r, p = total ? Math.min(1, hechas / total) : 0;
    return '<svg viewBox="0 0 64 64" class="anillo" role="img" aria-label="Unidad 1: ' + hechas + ' de ' + total + '"><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="' + PN.pista + '" stroke-width="8"/><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="' + PN.oro + '" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + (c * p) + ' ' + c + '" transform="rotate(-90 32 32)"/><text x="32" y="38" text-anchor="middle" font-family="Andika,sans-serif" font-weight="700" font-size="16" fill="' + PN.azul + '">' + hechas + '/' + total + '</text></svg>'; },

  detalle(n) { // el registro fino de la última clase, para el panel lateral
    const k = G.d.ninos[n], x = ['preludio', 'l1'].concat(Object.keys(LECCIONES).filter(z => !['preludio', 'l1'].includes(z))).filter(z => k.reg[z]).pop(); if (!x) return '<div class="fila">Todavía no hay una clase guardada.</div>';
    const r = k.reg[x], c = r.cnt || {}, med = (r.medido || []).map(m => m.tag + ': ' + (m.ok ? '✓' : '·') + ' ' + m.aciertos + '/' + m.total + (m.intentos > 1 ? ' (' + m.intentos + '.º intento)' : '')).join('<br>');
    return '<div class="fila"><b>' + nomLec(x) + ' · ' + r.fecha + '</b></div>' + (n === 'sarah' && k.reto ? '<div class="fila">Reto de entrada: ' + (k.reto.do4 || '') + ' · DO encontrados ' + (k.reto.doTodos || '') + ' · ecos ' + (k.reto.ecos || '') + '</div>' : '') + (n === 'david' && k.reto && k.reto.partes ? '<div class="fila">Repaso: ' + Object.entries(k.reto.partes).map(([a, b]) => a + ' ' + (b ? '✓' : '✗')).join(' · ') + '</div>' : '') +
      '<div class="fila">Lo medido:<br>' + (med || '—') + '</div><div class="fila">Manos en las teclas: <b>' + (r.manosPct != null ? r.manosPct + ' %' : '—') + '</b> del tiempo de piano</div><div class="fila">Fallos ' + (c.fallos || 0) + ' · «toca otra cosa» ' + (c.otras || 0) + ' · quieto ' + (c.quieto || 0) + (r.aporreos && r.aporreos.length ? ' · aporreos en ' + r.aporreos.map(a => 'momento ' + (a.momento + 1)).join(', ') : '') + '</div><div class="fila">Duetos con Mozart (aciertos/notas): ' + ((r.duo || []).join(' · ') || '—') + '</div><div class="fila">Para el viernes: ¿numeró bien los dedos? ¿mano redonda en el dedo 1?</div>';
  },
  lateral(n) {
    return '<aside class="lat" role="dialog" aria-label="Detalle de ' + NOMBRES[n] + '"><div class="lat-h"><h2>' + NOMBRES[n] + '</h2><button id="pn-lat-x">Cerrar</button></div><h4>Ayudas y aporreos por clase</h4>' + Panel.gAyudas(n) + '<h4>Última clase</h4>' + Panel.detalle(n) + '</aside>';
  },
  tarjeta(n) {
    const k = G.d.ninos[n], sig = lecciónSiguiente(n), seq = SEC[n], hechas = seq.filter(x => k.hechas.some(h => h.id === x)).length, p = k.parcial, d = Panel.minPorDia(n, 14);
    const sem = d.slice(7).reduce((a, x) => a + x.min, 0), ant = d.slice(0, 7).reduce((a, x) => a + x.min, 0), dif = Math.round(sem - ant), r = d.slice(7).filter(x => x.min > 0).length;
    const ss = Panel.sesiones(n), u = ss[ss.length - 1];
    const actual = sig.ninguna ? 'Unidad 1 terminada' : sig.ya ? 'Hoy ya hizo su lección' : nomLec(sig.id);
    const sub = p ? 'a medias, momento ' + (p.idx + 1) : sig.ya ? 'Sello JSB de hoy' : sig.ninguna ? 'nada pendiente' : 'le toca hoy';
    const ay = u ? 'Ayudas: Bach ' + ((u.ayudas || {}).demos || 0) + ' · Tic ' + ((u.ayudas || {}).tic || 0) + ' · aporreos ' + (u.aporreos || 0) + (u.vozFalla ? ' · la voz de Bach falló ' + u.vozFalla + ' veces: revisa el volumen o la conexión' : '') : 'Ayudas: todavía sin clases';
    return '<section class="nino" data-n="' + n + '"><header><div class="av av-' + n + '">' + NOMBRES[n][0] + '</div><div class="tt"><h2>' + NOMBRES[n] + '</h2><div class="lec"><b>' + actual + '</b> · ' + sub + '</div></div><div class="anw">' + Panel.anillo(hechas, seq.length) + '<div class="un">unidad 1</div></div></header>' +
      '<div class="c1"><div class="cifras"><div><b>' + Math.round(sem) + '</b><span>min esta semana' + (u || ant ? ' <em class="' + (dif < 0 ? 'baja' : 'sube') + '">' + (dif >= 0 ? '+' : '−') + Math.abs(dif) + '</em>' : '') + '</span></div><div><b class="' + (r ? 'oro' : 'apag') + '">' + r + '</b><span>' + (r === 1 ? 'clase esta semana' : 'clases esta semana') + '</span></div><div><b>' + k.hechas.length + '</b><span>' + (k.hechas.length === 1 ? 'lección completa' : 'lecciones completas') + '</span></div></div>' +
      '<h4>Notas al piano · 7 días</h4>' + Panel.notas(n) + '<h4>Minutos · últimos 14 días</h4>' + Panel.gMinutos(n) + '</div>' +
      '<div class="c2"><h4>Última clase' + (u ? ' · ' + fCorta(u.fecha) : '') + '</h4><div class="flojos">' + Panel.flojos(n) + '</div><div class="ayu"><span>' + ay + '</span><button class="ver" data-n="' + n + '">Ver detalle</button></div></div></section>';
  },
  // del registro de notas: tocadas, solas (sin luz), con ayuda, nuevas y «a reforzar». Solo lo ve papá.
  notas(n) {
    const s = Registro.semana(n), nom = x => NOMBRE[x % 12];
    return '<div class="flojos"><span>Tocadas <b>' + s.tocadas + '</b> · solas <b>' + s.solasOk + ' de ' + s.solas + '</b> · con ayuda <b>' + s.ayudadas + '</b><br>Nuevas: ' + (s.nuevas.map(nom).join(', ') || 'ninguna todavía') + ' · A reforzar: ' + (s.aReforzar.map(nom).join(', ') || 'nada') + '</span></div>';
  },
  chips() {
    const x = new Date(Dia.hoy() + 'T12:00:00'), m = Mus.info(), disp = Entrada.dispositivos.join(', ');
    return '<div class="pchips"><span class="pchip"><i>Hoy</i> ' + DIAS_L[x.getDay()] + ' ' + x.getDate() + ' ' + MESES[x.getMonth()] + (G.d.diaFijo ? ' (simulado)' : '') + '</span><span class="pchip"><i>Piano</i> <span class="pt ' + (disp ? 'ok' : 'no') + '"></span>' + (disp || 'no detectado') + '</span><span class="pchip"><i>Sonido</i> ' + (m.modo === 'mio' ? 'Mi piano (MIDI)' : 'Salamander (tablet)') + '</span></div>';
  },
  tab: 'semana', det: null,
  dibujar() {
    const p = V.pantalla('panel', true), sf = '<span class="sinfirmar">sin firmar</span>', T = Panel.tab;
    const cred = '<details class="cred"><summary>Créditos</summary><p><b>Invención 1 en Do, BWV 772</b> · Johann Sebastian Bach (BGA, 1853) · transcripción en LilyPond de Jeff Covey, Mutopia Project · licencia CC BY-SA 3.0 ' + sf + '</p><p><b>Tema de las 12 variaciones K. 265</b> · Mozart · edición Breitkopf, 1878 ' + sf + '</p><p><b>Praeludium BWV 846a</b>: sin transcribir (en la guía en papel no suena nada).</p><p>Voces y sonidos generados con ElevenLabs. «Sin firmar» marca lo que Daniel aún no ha firmado.</p></details>';
    p.innerHTML = '<div class="pn"><header class="cab"><div class="sellojsb">JSB</div><div class="tit"><h1>Panel de papá</h1>' + (G.demo ? '<div class="psub"><b>datos de muestra (no se guardan)</b></div>' : '') + '</div>' +
      '<nav class="pest" role="tablist"><button role="tab" id="pn-t-semana" class="' + (T === 'semana' ? 'on' : '') + '" aria-selected="' + (T === 'semana') + '">Esta semana</button><button role="tab" id="pn-t-ajustes" class="' + (T === 'ajustes' ? 'on' : '') + '" aria-selected="' + (T === 'ajustes') + '">Ajustes</button></nav>' +
      '<a class="bt" id="pn-guia" href="guia/" target="_blank" rel="noopener">Ver la guía</a><button class="bt" id="pn-volver">Volver</button></header>' +
      (T === 'semana' ? Panel.chips() + '<div class="ninos">' + Panel.tarjeta('sarah') + Panel.tarjeta('david') + '</div>' + (Panel.det ? '<div class="vel"></div>' + Panel.lateral(Panel.det) : '')
        : '<div class="aj"><div class="colA">' + Panel.selPiano() + '</div><div class="colB"><div class="herr"><h3>Herramientas</h3><div class="grid" id="pb"></div></div><div class="zona"></div></div></div>') + '</div>';
    p.querySelectorAll('#sel-piano button[data-p]').forEach(x => { x.onclick = () => { Mus.poner(x.dataset.p); Panel.dibujar(); }; });
    const pb = $('#pn-prueba', p); if (pb) pb.onclick = () => Panel.probarPiano();
    $('#pn-volver', p).onclick = () => Panel.cerrar();
    $('#pn-t-semana', p).onclick = () => { Panel.tab = 'semana'; Panel.dibujar(); }; $('#pn-t-ajustes', p).onclick = () => { Panel.tab = 'ajustes'; Panel.det = null; Panel.dibujar(); };
    p.querySelectorAll('.oir').forEach(x => { x.onclick = () => Panel.oir(x.dataset.n); });
    p.querySelectorAll('.ver').forEach(x => { x.onclick = () => { Panel.det = x.dataset.n; Panel.dibujar(); }; });
    const lx = $('#pn-lat-x', p); if (lx) { lx.onclick = () => { Panel.det = null; Panel.dibujar(); }; $('.vel', p).onclick = lx.onclick; }
    if (T !== 'ajustes') return;
    const b = $('#pb', p), btn = (t, f, c) => { const x = el('button', c || '', b, t); x.onclick = f; return x; };
    btn('Medir teclado', () => Panel.medir()); btn('Teclado en pantalla: ' + (G.d.ajustes.teclado ? 'sí' : 'no'), () => { G.d.ajustes.teclado = !G.d.ajustes.teclado; G.guardar(); Panel.dibujar(); });
    btn('Simular día siguiente', () => { const d = new Date(Dia.hoy() + 'T12:00:00'); d.setDate(d.getDate() + 1); Dia.fijo = G.d.diaFijo = d.toISOString().slice(0, 10); G.guardar(); lg('dia', { fijo: Dia.fijo }); Panel.dibujar(); });
    ['sarah', 'david'].flatMap(a => secuenciaDe(a).map(c => a + '|' + c + '|Probar: ' + (c === 'preludio' ? 'Preludio' : /^p\d+$/.test(c) ? 'Preludio ' + c.slice(1) : 'Lección ' + c.replace(/^l/, '')) + ' de ' + NOMBRES[a])).forEach(x => { const [a, c, t] = x.split('|'); btn(t, () => { try { sessionStorage.setItem('mp-prueba', a + ':' + c); } catch (e) { } location.href = location.pathname + location.search; }).title = 'no cuenta en el progreso'; });
    btn('Guardar copia de las notas', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(Registro.copia())], { type: 'application/json' })); a.download = 'mi-piano-notas-' + Dia.hoy() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
    btn('Unir copia de las notas', () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => { try { alert('Se unieron ' + Registro.unir(JSON.parse(await i.files[0].text())) + ' ejercicios nuevos.'); Panel.dibujar(); } catch (e) { alert('Ese archivo no es una copia de las notas.'); } }; i.click(); });
    const z = $('.zona', p); z.innerHTML = ''; const bp = el('button', 'pel', z, 'Borrar progreso'); bp.onclick = () => { if (confirm('¿Borrar todo el progreso de Sarah y David?')) { G.borrar(); Dia.fijo = null; Panel.dibujar(); lg('borrar', {}); } }; z.insertAdjacentHTML('beforeend', cred);
  },
  medir() {
    const p = V.pantalla('panel', true); const fila = el('div', 'fila med', $('#pb', p), '<b>Toca la tecla MÁS GRAVE del piano…</b>'); const prev = Esc.libre; let paso = 0, lo = null;
    Esc.libre = e => { if (paso === 0) { lo = e.n; paso = 1; fila.innerHTML = 'Más grave: ' + lo + '. <b>Ahora toca la más AGUDA…</b>'; } else { const hi = e.n; if (hi > lo + 24) { G.d.calib = { lo, hi }; G.guardar(); Esc.libre = prev; Panel.dibujar(); } else fila.innerHTML = 'Esa no es más aguda. Toca la más aguda.'; } };
  },
};
