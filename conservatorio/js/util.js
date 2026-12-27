/* El Conservatorio · utilidades. Todo cuelga de window.CONS */
const CONS = window.CONS = { pantallas: {} };

CONS.$ = (s, r = document) => r.querySelector(s);
CONS.$$ = (s, r = document) => [...r.querySelectorAll(s)];

/* crea elementos: h('div', {class:'x', onclick}, hijo, 'texto') */
CONS.h = function (tag, attrs, ...hijos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'value') e.value = v;
    else if (k === 'checked') e.checked = !!v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of hijos.flat()) if (c !== null && c !== undefined && c !== false) e.append(c);
  return e;
};

CONS.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
CONS.hoy = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
CONS.fechaLarga = iso => new Date(iso).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
CONS.hora = iso => new Date(iso).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
CONS.mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
CONS.NOMBRE_MANO = { d: 'mano derecha', i: 'mano izquierda', a: 'las dos manos' };
CONS.NOMBRE_MODO = { paso: 'a mi paso', tempo: 'a tempo', vista: 'a primera vista', libre: 'libre (PDF)' };

// Verovio pesa 8 MB: si la descarga se corta, se intenta otra vez antes de rendirse.
CONS.cargarScript = function (src) {
  const intentar = n => new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = n ? src + (src.includes('?') ? '&' : '?') + 'reintento=' + n : src;
    s.onload = ok; s.onerror = () => { s.remove(); mal(new Error('No se pudo cargar ' + src)); };
    document.head.appendChild(s);
  }).catch(async e => {
    if (n >= 2) {
      const causa = await fetch(src, { cache: 'reload' }).then(async r => r.status + ', ' + (await r.arrayBuffer()).byteLength + ' bytes', x => x.message);
      throw new Error(e.message + ' [' + causa + ']');
    } return new Promise(r => setTimeout(r, 1000 + 2000 * n)).then(() => intentar(n + 1)); });
  return intentar(0);
};

CONS.avisar = function (texto) {
  const a = CONS.$('#avisito'); a.textContent = texto; a.hidden = false;
  clearTimeout(CONS._avisoT); CONS._avisoT = setTimeout(() => { a.hidden = true; }, 3500);
};

/* ventana propia para preguntar; devuelve el valor o null */
CONS.preguntar = function ({ titulo, texto, valor, campos, aceptar = 'Aceptar' }) {
  const h = CONS.h, m = CONS.$('#modal'), caja = CONS.$('#modal-caja');
  return new Promise(res => {
    const cerrar = v => { m.hidden = true; caja.textContent = ''; res(v); };
    const entradas = (campos || (valor !== undefined ? [{ id: 'valor', valor }] : [])).map(c =>
      h('label', {}, c.nombre || '', h('input', { type: 'text', id: 'modal-' + c.id, value: c.valor || '', 'data-id': c.id })));
    const form = h('form', {
      onsubmit: ev => {
        ev.preventDefault();
        if (campos) cerrar(Object.fromEntries(CONS.$$('input', form).map(i => [i.dataset.id, i.value])));
        else cerrar(valor !== undefined ? CONS.$('input', form).value : true);
      }
    }, h('h2', {}, titulo), texto ? h('p', {}, texto) : null, ...entradas,
      h('div', { class: 'fila' }, h('button', { type: 'submit', class: 'principal', id: 'modal-ok' }, aceptar),
        h('button', { type: 'button', onclick: () => cerrar(null) }, 'Cancelar')));
    caja.textContent = ''; caja.append(form); m.hidden = false;
    (CONS.$('input', form) || CONS.$('#modal-ok')).focus();
  });
};
