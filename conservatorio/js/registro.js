/* Historial por día y por obra; copia de seguridad (exportar / importar). */
CONS.copia = {
  b64(buf) { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); },
  buf(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; },
  async armar(conArchivos) {
    const obras = (await CONS.bd.todos('obras')).map(o => Object.assign({}, o, { archivo: conArchivos ? CONS.copia.b64(o.archivo) : null }));
    return { app: 'conservatorio', version: 1, fecha: new Date().toISOString(), obras, intentos: await CONS.bd.todos('intentos'), ajustes: (await CONS.bd.todos('ajustes')).filter(a => ['lectura', 'vistos', 'vozMaestros'].includes(a.clave)) };
  },
  /* suma a lo que hay; no borra nada */
  async cargar(d) {
    if (!d || d.app !== 'conservatorio' || !Array.isArray(d.intentos) || !Array.isArray(d.obras)) throw new Error('Ese archivo no es una copia del Conservatorio.');
    let obras = 0, intentos = 0;
    for (const o of d.obras) {
      const actual = await CONS.bd.leer('obras', o.id);
      const archivo = o.archivo ? CONS.copia.buf(o.archivo) : actual && actual.archivo;
      if (!archivo) continue;
      await CONS.bd.guardar('obras', Object.assign({}, actual, o, { archivo })); obras++;
    }
    for (const i of d.intentos) { if (!i || !i.id || !i.fecha) continue; if (!await CONS.bd.leer('intentos', i.id)) intentos++; await CONS.bd.guardar('intentos', i); }
    for (const a of d.ajustes || []) {
      if (a.clave === 'vistos') await CONS.bd.ponerAjuste('vistos', [...new Set([...(await CONS.bd.ajuste('vistos', [])), ...a.valor])]);
      else if (a.clave === 'lectura' || a.clave === 'vozMaestros') await CONS.bd.ponerAjuste(a.clave, a.valor);
    }
    return { obras, intentos };
  }
};

/* hojas de lectura (de la más nueva a la más vieja) agrupadas por sentada; las que no traen «sentada» se juntan si pasaron menos de 20 minutos */
CONS.sentadas = function (hojas) {
  const grupos = [];
  for (const i of hojas) {
    const g = grupos[grupos.length - 1], ant = g && g.hojas[g.hojas.length - 1];
    const juntas = ant && (i.sentada || ant.sentada ? i.sentada === ant.sentada : new Date(ant.fecha) - new Date(i.fecha) < 20 * 60000);
    if (juntas) g.hojas.push(i); else grupos.push({ hojas: [i] });
  }
  grupos.forEach(g => { g.minutos = Math.max(1, Math.round((new Date(g.hojas[0].fecha) - new Date(g.hojas[g.hojas.length - 1].fecha)) / 60000) + 1); });
  return grupos;
};

/* vuelve a abrir una hoja leída, en Estudio: ya no es primera vista. Se guarda como obra aparte (hoja: true), fuera de la Biblioteca. */
CONS.verHoja = async function (i) {
  const id = 'hoja-' + i.id;
  if (!await CONS.bd.leer('obras', id)) {
    const d = new Date(i.fecha), xml = CONS.lc.aXML(i.ejercicio);
    await CONS.bd.guardar('obras', {
      id, hoja: true, tipo: 'xml', archivo: new TextEncoder().encode(xml).buffer, creada: new Date().toISOString(), nota: '', pendientes: [], ultimo: { tempo: i.tempo },
      nombre: 'Hoja del ' + d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' }) + ', ' + CONS.hora(i.fecha), autor: 'Lectura continua · ya vista, para estudiar'
    });
  }
  location.hash = 'estudio/' + id;
};

CONS.pantallas.registro = async function (raiz) {
  const h = CONS.h;
  const intentos = (await CONS.bd.todos('intentos')).sort((a, b) => a.fecha < b.fecha ? 1 : -1);
  const conArchivos = h('input', { type: 'checkbox', id: 'con-archivos', checked: true });
  const entrada = h('input', {
    type: 'file', id: 'importar', accept: '.json', hidden: true, onchange: async () => {
      try {
        const r = await CONS.copia.cargar(JSON.parse(await entrada.files[0].text()));
        CONS.avisar('Copia importada: ' + r.obras + ' obras y ' + r.intentos + ' intentos nuevos.');
        CONS.app.ir();
      } catch (e) { CONS.avisar(e.message); }
    }
  });
  const nombreDe = i => i.obraId ? i.obra : 'Lectura continua';
  const obras = [...new Set(intentos.map(nombreDe))];
  const filtro = h('select', { id: 'filtro', onchange: () => listar() }, h('option', { value: '' }, 'Todas las obras'), ...obras.map(o => h('option', { value: o }, o)));
  const lista = h('div', { id: 'historial' });
  raiz.append(h('div', { class: 'cuarto' }, h('div', { id: 'registro' },
    h('div', { class: 'cabecera' }, h('h1', {}, 'Registro'), filtro,
      h('button', {
        id: 'exportar', onclick: async () => {
          const blob = new Blob([JSON.stringify(await CONS.copia.armar(conArchivos.checked))], { type: 'application/json' });
          const a = h('a', { href: URL.createObjectURL(blob), download: 'conservatorio-copia-' + CONS.hoy() + '.json' });
          document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        }
      }, 'Exportar copia'),
      h('label', { class: 'suave' }, conArchivos, ' con las partituras'),
      h('button', { id: 'boton-importar', onclick: () => entrada.click() }, 'Importar copia'), entrada),
    h('p', { class: 'suave' }, 'Vive solo en este navegador. Exporta una copia de vez en cuando. La lectura y lo estudiado se cuentan aparte.'),
    lista,
    h('p', { class: 'creditos' }, 'Piano: Salamander Grand Piano de Alexander Holm (CC BY 3.0). Pentagrama: ',
      h('a', { href: 'lib/LICENCIA-verovio.txt', target: '_blank' }, 'Verovio (LGPL-3.0)'), '. Visor: ',
      h('a', { href: 'lib/LICENCIA-pdfjs.txt', target: '_blank' }, 'PDF.js (Apache 2.0)'), '.'))));

  const TITULOS = ['Hora', 'Obra', 'Compases', 'Mano', 'Modo', 'Notas bien / mal', 'Desvío', 'Paradas', ''];
  const fila = i => h('tr', { class: 'intento' }, h('td', {}, CONS.hora(i.fecha)), h('td', {}, i.obra), h('td', {}, i.compases), h('td', {}, CONS.NOMBRE_MANO[i.mano] || ''),
    h('td', {}, CONS.NOMBRE_MODO[i.modo] + (i.tempo ? ' · ♩ ' + i.tempo : '')), h('td', {}, i.bien === null ? '—' : i.bien + ' / ' + i.mal), h('td', {}, i.desvioMs === null ? '—' : i.desvioMs + ' ms'), h('td', {}, i.paradas === null ? '—' : String(i.paradas)), h('td', { class: 'suave' }, i.frase || ''));
  const tabla = lista => h('table', {}, h('tr', {}, ...TITULOS.map(t => h('th', {}, t))), ...lista.map(fila));
  const hojas = lista => h('table', {}, h('tr', {}, ...['Hora', 'Compases', 'Mano', 'Tempo', 'Notas bien / mal', 'Comentario', ''].map(t => h('th', {}, t))),
    ...lista.map(i => h('tr', { class: 'intento' }, h('td', {}, CONS.hora(i.fecha)), h('td', {}, i.compases), h('td', {}, CONS.NOMBRE_MANO[i.mano] || ''), h('td', {}, i.tempo ? '♩ ' + i.tempo : ''), h('td', {}, i.bien + ' / ' + i.mal),
      h('td', { class: 'suave' }, (i.primeraVista ? '' : 'La tanteaste antes de empezar. ') + (i.frase || '')),
      h('td', {}, i.ejercicio ? h('button', { class: 'chico ver-hoja', onclick: () => CONS.verHoja(i) }, 'Ver la hoja') : null))));
  /* una sentada de lectura: una línea que se abre y muestra sus hojas */
  function sentada(s) {
    const n = s.hojas.length, firmes = s.hojas.filter(i => i.completo && i.paradas === 0).length;
    const pulso = firmes === n ? (n === 1 ? 'el pulso, firme' : 'el pulso, firme en todas') : firmes ? 'el pulso, firme en ' + firmes + ' de ' + n : n === 1 ? 'el pulso se soltó' : 'el pulso se soltó en todas';
    return h('details', { class: 'sentada' }, h('summary', {}, h('b', {}, 'Lectura continua'), ' ' + CONS.hora(s.hojas[n - 1].fecha) + ' · ' + n + (n === 1 ? ' hoja' : ' hojas') + ' · ' + s.minutos + ' min · ' + pulso), hojas(s.hojas));
  }

  function listar() {
    lista.textContent = '';
    const ver = intentos.filter(i => !filtro.value || nombreDe(i) === filtro.value);
    if (!ver.length) { lista.append(h('p', { class: 'vacio' }, 'Todavía no hay intentos.')); return; }
    const dias = new Map();
    ver.forEach(i => { const d = CONS.hoy(new Date(i.fecha)); if (!dias.has(d)) dias.set(d, []); dias.get(d).push(i); });
    for (const [, del] of dias) {
      const leidas = del.filter(i => i.modo === 'vista'), estudio = del.filter(i => i.modo !== 'vista');
      lista.append(h('section', {}, h('h2', {}, CONS.fechaLarga(del[0].fecha)),
        h('p', { class: 'suave' }, [leidas.length ? leidas.length + (leidas.length === 1 ? ' hoja leída' : ' hojas leídas') : '', estudio.length ? estudio.length + (estudio.length === 1 ? ' pasada de estudio' : ' pasadas de estudio') : ''].filter(Boolean).join(' · ')),
        leidas.some(i => i.lc) ? h('p', {}, h('a', { class: 'le-reporte', href: '#reporte/' + CONS.hoy(new Date(del[0].fecha)) }, 'Ver el reporte de la lectura')) : null, ...CONS.sentadas(leidas).map(sentada), estudio.length ? tabla(estudio) : null));
    }
  }
  listar();
};
