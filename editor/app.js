// Editor de clases v0 · SOLO LECTURA. Gestos: arrastre del cabezal en la regla (desde 4 px),
// zoom con Ctrl+rueda y botones, desplazamiento horizontal, clic en un clip para elegirlo.
import { Historial } from './historial.js';

const PISTAS = [
  ['escenario', 'Escenario', '#8a7bb0'], ['personaje', 'Personaje', '#e695b4'], ['voz', 'Voz', '#e3b64c'],
  ['musica_sfx', 'Música · sfx', '#76b8f0'], ['texto_guia', 'Texto guía', '#c9a978'], ['teclado', 'Teclado', '#7fc48e'],
  ['actividad', 'Actividad', '#e0743a'], ['espera', 'Espera', '#9a93a8'], ['dibujo', 'Dibujo', '#5fc4b8'],
  ['plantilla', 'Plantilla', '#c9971a'], ['otros', 'Otros', '#7c7367'],
];
const COLOR = Object.fromEntries(PISTAS.map(p => [p[0], p[2]]));
const PX_MIN = 4, PX_MAX = 60, UMBRAL_ARRASTRE = 4, ELASTICA_DEFECTO = 6, ESCENA_MINIMA = 10;

const $ = id => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const fmt = t => { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); };
const aviso = txt => { $('pie').textContent = txt; };

const E = { clase: null, voces: {}, escenas: [], i: 0, pxs: 14, t: 0, sel: null, vista: [], total: ESCENA_MINIMA, h: new Historial() };

async function json(ruta) {
  const r = await fetch(ruta);
  if (!r.ok) throw new Error(ruta + ' → ' + r.status);
  return r.json();
}

async function cargar() {
  const id = new URLSearchParams(location.search).get('clase') || 'u01-l002';
  const base = '../clases/' + id + '/';
  E.clase = await json(base + 'clase.json');
  E.voces = await json(base + 'voces.json');
  E.escenas = await Promise.all(E.clase.escenas.map(n => json(base + 'escenas/' + n + '.json')));
  E.escenas.forEach((e, k) => { e._id = E.clase.escenas[k]; e._vista = calcularVista(e); });
  $('cCod').textContent = E.clase.codigo; $('cTit').textContent = E.clase.titulo; $('cVer').textContent = 'v' + E.clase.version + ' · esquema ' + E.clase.esquema;
  pintarSelector(); pintarTira(); irEscena(0);
}

// ---- tiempos de lo que se dibuja (el JSON no se toca) ----
function etiqueta(c) {
  const v = c.v1 || {};
  switch (c.pista) {
    case 'voz': { const x = E.voces[c.voz]; return x ? x.texto : (c.voz || 'voz'); }
    case 'teclado': { const d = v.demo; return d ? 'demo · ' + d.notas.length + ' notas · ' + d.bpm + ' bpm' : 'teclado'; }
    case 'actividad': return (v.ej && v.ej.tag) || c.tipo || 'actividad';
    case 'espera': return 'espera' + (c.dur ? ' ' + c.dur + ' s' : '');
    case 'personaje': return Object.keys(v).map(k => k + (v[k] && v[k].pose ? ': ' + v[k].pose : '')).join(' · ') || 'personaje';
    case 'texto_guia': return v.hojaHtml ? 'hoja «' + v.hojaHtml + '»' : v.quitaHoja ? 'quita la hoja' : 'texto guía';
    case 'plantilla': return c.plantilla || 'plantilla';
    default: return Object.keys(v).join(' · ') || c.pista;
  }
}

function calcularVista(e) {
  const lista = []; let cursor = 0, fin = 0;
  for (const c of e.clips) {
    const sinTiempo = c.inicio == null;
    const ini = sinTiempo ? cursor : c.inicio;
    let dur = c.dur, estimada = !!c.dur_estimada;
    if (c.elastica && (dur == null)) { dur = c.espera_max_seg || ELASTICA_DEFECTO; estimada = true; }
    if (dur == null) dur = 0;
    lista.push({ c, ini, dur, elastica: !!c.elastica, estimada, sinTiempo, pista: PISTAS.some(p => p[0] === c.pista) ? c.pista : 'otros' });
    if (!sinTiempo) { cursor = Math.max(cursor, ini + dur); fin = Math.max(fin, ini + dur); }
  }
  const total = Math.max(fin, ESCENA_MINIMA);
  if (e.escenario) lista.unshift({ c: { pista: 'escenario', id: '(escenario)', v1: e.escenario, _sintetico: true }, ini: 0, dur: total, elastica: false, estimada: false, sinTiempo: false, pista: 'escenario' });
  return { lista, total, sinTiempos: fin === 0 };
}

// ---- selector y tira ----
function pintarSelector() {
  const s = $('selEscena'); s.textContent = '';
  E.escenas.forEach((e, k) => { const o = el('option', '', (k + 1) + ' · ' + e.nombre); o.value = k; s.appendChild(o); });
  s.onchange = () => irEscena(+s.value);
}
function pintarTira() {
  const t = $('tira'); t.textContent = '';
  E.escenas.forEach((e, k) => {
    const b = el('button', 'esc'); b.dataset.i = k;
    b.append(el('span', 'n', 'e' + String(k + 1).padStart(2, '0') + ' · ' + e.tipo), el('b', '', e.nombre));
    const v = e._vista; b.append(el('small', '', v.sinTiempos ? 'sin tiempos · ' + e.clips.length : fmt(v.total) + ' · ' + e.clips.length));
    const mini = el('div', 'mini');
    v.lista.filter(x => x.pista !== 'escenario' && x.dur > 0).forEach(x => { const i = el('i'); i.style.left = (x.ini / v.total * 100) + '%'; i.style.width = Math.max(1, x.dur / v.total * 100) + '%'; mini.appendChild(i); });
    b.appendChild(mini); b.onclick = () => irEscena(k); t.appendChild(b);
  });
}

function irEscena(k) {
  E.i = k; E.sel = null; E.t = 0; E.h.vaciar();
  const e = E.escenas[k]; E.vista = e._vista.lista; E.total = e._vista.total;
  $('selEscena').value = k;
  document.querySelectorAll('.esc').forEach(b => b.classList.toggle('aqui', +b.dataset.i === k));
  $('tcTotal').textContent = 'de ' + fmt(E.total) + (e._vista.sinTiempos ? ' · esta escena aún no tiene tiempos (se muestran como marcas)' : '');
  pintarLinea(); pintarInspector(); aviso('Escena ' + (k + 1) + ': ' + e.nombre);
}

// ---- línea de tiempo ----
function pasoRegla() { for (const s of [1, 2, 5, 10, 15, 30, 60]) if (s * E.pxs >= 56) return s; return 60; }

function pintarLinea() {
  const px = E.pxs, W = Math.ceil((E.total + 4) * px);
  const lienzo = $('lienzo'); lienzo.textContent = ''; lienzo.style.width = W + 'px';
  const reg = el('div', 'regla'); reg.id = 'regla'; const p = pasoRegla();
  for (let s = 0; s * px <= W; s += p / 5 >= 1 ? p / 5 : 1) {
    const mayor = Math.abs(s % p) < 1e-6;
    if (!mayor && p / 5 < 1 && s % 1) continue;
    const i = el('i', mayor ? 'g' : ''); i.style.left = (s * px) + 'px'; reg.appendChild(i);
    if (mayor) { const sp = el('span', '', fmt(s).replace('.0', '')); sp.style.left = (s * px) + 'px'; reg.appendChild(sp); }
  }
  lienzo.appendChild(reg);
  const et = $('etiquetas'); et.textContent = ''; et.appendChild(el('div', 'cab', 'segundos'));
  for (const [id, nombre, col] of PISTAS) {
    const fila = el('div', 'pista'); fila.dataset.pista = id;
    const e1 = el('div', 'et'); const sw = el('i'); sw.style.background = col; e1.append(sw, el('span', '', nombre)); et.appendChild(e1);
    for (const x of E.vista.filter(x => x.pista === id)) fila.appendChild(pintarClip(x));
    lienzo.appendChild(fila);
  }
  const cab = el('div', 'cabezal'); cab.id = 'cabezal'; lienzo.appendChild(cab);
  moverCabezal(E.t); $('zVal').textContent = px.toFixed(0) + ' px/s';
}

function pintarClip(x) {
  const b = el('button', 'clip' + (x.elastica ? ' elastica' : '') + (x.estimada && !x.elastica ? ' estimada' : '') + (x.dur === 0 ? ' instante' : '') + (x.sinTiempo ? ' sintiempo' : '') + (E.sel === x.c ? ' sel' : ''));
  b.style.left = (x.ini * E.pxs) + 'px'; b.style.width = Math.max(x.dur * E.pxs, 8) + 'px'; b.style.background = COLOR[x.pista];
  b.textContent = x.dur === 0 ? '' : etiqueta(x.c); b.title = etiqueta(x.c);
  b.dataset.id = x.c.id; b.dataset.pista = x.pista; b.onclick = ev => { ev.stopPropagation(); elegir(x); };
  return b;
}

function elegir(x) {
  E.sel = x.c;
  document.querySelectorAll('.clip').forEach(b => b.classList.toggle('sel', b.dataset.id === x.c.id));
  pintarInspector(x); aviso('Elegido: ' + etiqueta(x.c));
}

// ---- inspector (solo lectura) ----
function pintarInspector(x) {
  const ins = $('inspector'); ins.textContent = '';
  if (!x) { ins.append(el('h3', '', 'Inspector'), el('div', 'vacio', 'Elige un clip de la línea de tiempo para ver sus campos. Esta versión es de solo lectura.')); return; }
  const c = x.c;
  ins.appendChild(el('h3', '', PISTAS.find(p => p[0] === x.pista)[1]));
  const chips = el('div'); chips.append(el('span', 'chip', c.id || '—'));
  if (x.elastica) chips.append(el('span', 'chip ac', 'elástica')); if (x.estimada) chips.append(el('span', 'chip ac', 'duración estimada')); if (x.sinTiempo) chips.append(el('span', 'chip', 'sin tiempos en el JSON'));
  ins.appendChild(chips);
  const campo = (n, v, txt) => { if (v === undefined) return; const d = el('div', 'campo'); d.appendChild(el('label', '', n)); d.appendChild(el('div', 'val' + (txt ? ' txt' : ''), v === null ? 'null' : String(v))); ins.appendChild(d); };
  campo('Qué es', etiqueta(c), true);
  if (c.pista === 'voz' && E.voces[c.voz]) { const v = E.voces[c.voz]; campo('Voz', c.voz + ' · ' + v.quien + ' · ' + v.estado); campo('Archivo', v.archivo); }
  campo('Inicio (s)', c.inicio == null ? '— (colocado a continuación)' : c.inicio);
  campo('Duración (s)', c.dur === undefined ? '—' : c.dur === null ? 'null (elástica) · dibujada ' + x.dur + ' s' : c.dur);
  campo('Elástica', c.elastica); campo('Duración estimada', c.dur_estimada); campo('Espera máx. (s)', c.espera_max_seg);
  campo('Fijo', c.fijo); campo('Paso', c.paso); campo('Después de', c.despues_de); campo('Anclado a', c.ancla && (c.ancla.a + ' · desfase ' + c.ancla.desfase));
  campo('Tipo', c.tipo);
  campo('Contenido (v1)', JSON.stringify(c.v1, null, 1));
}

// ---- cabezal y regla ----
function moverCabezal(t) {
  E.t = Math.max(0, Math.min(E.total, t));
  const c = $('cabezal'); if (c) c.style.left = (E.t * E.pxs) + 'px';
  $('tc').textContent = fmt(E.t);
}
function tiempoDeX(clientX) { const r = $('pistas').getBoundingClientRect(); return (clientX - r.left + $('pistas').scrollLeft) / E.pxs; }

function ordenCabezal(antes, despues) {
  return { nombre: 'Mover el cabezal', deshacer: () => moverCabezal(antes), rehacer: () => moverCabezal(despues) };
}

function registrarCabezal(antes, despues) { if (antes !== despues) E.h.registrar(ordenCabezal(antes, despues)); }

// Un arrastre entero (o un clic) en la regla = un solo paso del historial = un Ctrl+Z.
let arrastre = null;
$('lienzo').addEventListener('pointerdown', ev => {
  if (ev.button !== 0 || !ev.target.closest('.regla')) return;
  arrastre = { x0: ev.clientX, activo: false, antes: E.t };
  ev.currentTarget.setPointerCapture(ev.pointerId);
});
$('lienzo').addEventListener('pointermove', ev => {
  if (!arrastre) return;
  if (!arrastre.activo && Math.abs(ev.clientX - arrastre.x0) >= UMBRAL_ARRASTRE) arrastre.activo = true; // empieza a los 4 px
  if (arrastre.activo) moverCabezal(tiempoDeX(ev.clientX));
});
function soltar(ev) {
  if (!arrastre) return;
  const a = arrastre; arrastre = null;
  if (!a.activo) moverCabezal(tiempoDeX(ev.clientX)); // clic suelto en la regla
  registrarCabezal(a.antes, E.t);
}
$('lienzo').addEventListener('pointerup', soltar);
$('lienzo').addEventListener('pointercancel', () => { if (arrastre) { moverCabezal(arrastre.antes); arrastre = null; } });

// ---- zoom y desplazamiento ----
function ponerZoom(px, anclaX) { // anclaX: x en pantalla que queda quieto
  const nuevo = Math.max(PX_MIN, Math.min(PX_MAX, px)); if (nuevo === E.pxs) return;
  const cont = $('pistas'), r = cont.getBoundingClientRect(), x = anclaX - r.left, t = (x + cont.scrollLeft) / E.pxs;
  E.pxs = nuevo; pintarLinea(); cont.scrollLeft = t * nuevo - x;
}
const centro = () => { const r = $('pistas').getBoundingClientRect(); return r.left + r.width / 2; };
$('zMas').onclick = () => ponerZoom(E.pxs * 1.25, centro());
$('zMenos').onclick = () => ponerZoom(E.pxs / 1.25, centro());
$('zAjusta').onclick = () => { const w = $('pistas').clientWidth - 24; E.pxs = 0; ponerZoom(Math.max(PX_MIN, w / (E.total + 1)), centro()); $('pistas').scrollLeft = 0; };
$('pistas').addEventListener('wheel', ev => {
  if (ev.ctrlKey) { ev.preventDefault(); ponerZoom(E.pxs * (ev.deltaY < 0 ? 1.15 : 1 / 1.15), ev.clientX); }
  else if (ev.shiftKey) { ev.preventDefault(); $('pistas').scrollLeft += ev.deltaY || ev.deltaX; }
}, { passive: false });
$('pistas').addEventListener('click', ev => { if (ev.target.classList.contains('pista')) { E.sel = null; document.querySelectorAll('.clip.sel').forEach(b => b.classList.remove('sel')); pintarInspector(); } });

// ---- teclado y historial ----
function actualizarHistorial() { $('bDesh').disabled = !E.h.puedeDeshacer; $('bReh').disabled = !E.h.puedeRehacer; }
E.h.alCambiar(actualizarHistorial);
const deshacer = () => { const n = E.h.deshacer(); aviso(n ? 'Deshecho: ' + n : 'Nada que deshacer'); };
const rehacer = () => { const n = E.h.rehacer(); aviso(n ? 'Rehecho: ' + n : 'Nada que rehacer'); };
$('bDesh').onclick = deshacer; $('bReh').onclick = rehacer;
document.addEventListener('keydown', ev => {
  if (ev.target.closest('select')) return;
  const k = ev.key.toLowerCase();
  if ((ev.ctrlKey || ev.metaKey) && k === 'z') { ev.preventDefault(); ev.shiftKey ? rehacer() : deshacer(); }
  else if ((ev.ctrlKey || ev.metaKey) && k === 'y') { ev.preventDefault(); rehacer(); }
  else if (k === 'home') { ev.preventDefault(); cabezalA(0); }
  else if (k === 'arrowright') { ev.preventDefault(); cabezalA(E.t + (ev.shiftKey ? .1 : 1)); }
  else if (k === 'arrowleft') { ev.preventDefault(); cabezalA(E.t - (ev.shiftKey ? .1 : 1)); }
});
function cabezalA(t) { const a = E.t; moverCabezal(t); registrarCabezal(a, E.t); }

cargar().catch(err => { console.error(err); aviso('No se pudo cargar la clase: ' + err.message); $('cTit').textContent = 'Error'; });
