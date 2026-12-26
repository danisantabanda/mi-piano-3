/* Historial por día y por obra; copia de seguridad (exportar / importar). */
CONS.copia = {
  b64(buf) { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); },
  buf(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; },
  async armar(conArchivos) {
    const obras = (await CONS.bd.todos('obras')).map(o => Object.assign({}, o, { archivo: conArchivos ? CONS.copia.b64(o.archivo) : null }));
    return { app: 'conservatorio', version: 1, fecha: new Date().toISOString(), obras, intentos: await CONS.bd.todos('intentos'), ajustes: (await CONS.bd.todos('ajustes')).filter(a => ['lectura', 'vistos'].includes(a.clave)) };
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
      else if (a.clave === 'lectura') await CONS.bd.ponerAjuste('lectura', a.valor);
    }
    return { obras, intentos };
  }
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
  const nombreDe = i => i.obraId ? i.obra : 'Lectura a primera vista';
  const obras = [...new Set(intentos.map(nombreDe))];
  const filtro = h('select', { id: 'filtro', onchange: () => listar() }, h('option', { value: '' }, 'Todas las obras'), ...obras.map(o => h('option', { value: o }, o)));
  const lista = h('div', { id: 'historial' });
  raiz.append(h('div', { id: 'registro' },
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
    h('p', { class: 'suave' }, 'Vive solo en este navegador. Exporta una copia de vez en cuando. La primera vista y lo estudiado se cuentan aparte.'),
    lista,
    h('p', { class: 'creditos' }, 'Piano: Salamander Grand Piano de Alexander Holm (CC BY 3.0). Pentagrama: ',
      h('a', { href: 'lib/LICENCIA-verovio.txt', target: '_blank' }, 'Verovio (LGPL-3.0)'), '. Visor: ',
      h('a', { href: 'lib/LICENCIA-pdfjs.txt', target: '_blank' }, 'PDF.js (Apache 2.0)'), '.')));

  function listar() {
    lista.textContent = '';
    const ver = intentos.filter(i => !filtro.value || nombreDe(i) === filtro.value);
    if (!ver.length) { lista.append(h('p', { class: 'vacio' }, 'Todavía no hay intentos.')); return; }
    const dias = new Map();
    ver.forEach(i => { const d = CONS.hoy(new Date(i.fecha)); if (!dias.has(d)) dias.set(d, []); dias.get(d).push(i); });
    for (const [, del] of dias) {
      const vista = del.filter(i => i.primeraVista).length;
      lista.append(h('section', {}, h('h2', {}, CONS.fechaLarga(del[0].fecha)),
        h('p', { class: 'suave' }, del.length + (del.length === 1 ? ' intento' : ' intentos') + ' · ' + vista + ' a primera vista · ' + (del.length - vista) + ' de estudio'),
        h('table', {}, h('tr', {}, ...['Hora', 'Obra', 'Compases', 'Mano', 'Modo', 'Notas bien / mal', 'Desvío', 'Paradas', ''].map(t => h('th', {}, t))),
          ...del.map(i => h('tr', { class: 'intento' }, h('td', {}, CONS.hora(i.fecha)), h('td', {}, i.obra + (i.semilla !== undefined ? ' · semilla ' + i.semilla : '')), h('td', {}, i.compases), h('td', {}, CONS.NOMBRE_MANO[i.mano] || ''), h('td', {}, CONS.NOMBRE_MODO[i.modo] + (i.tempo ? ' · ♩ ' + i.tempo : '')), h('td', {}, i.bien === null ? '—' : i.bien + ' / ' + i.mal), h('td', {}, i.desvioMs === null ? '—' : i.desvioMs + ' ms'), h('td', {}, i.paradas === null ? '—' : String(i.paradas)), h('td', { class: 'suave' }, i.frase || ''))))));
    }
  }
  listar();
};
