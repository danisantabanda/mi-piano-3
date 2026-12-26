/* Biblioteca: las obras de Daniel. Los archivos se quedan en IndexedDB, en este equipo. */
CONS.pantallas.biblioteca = async function (raiz) {
  const h = CONS.h;
  const estante = h('div', { id: 'estante' });
  const entrada = h('input', { type: 'file', id: 'traer', accept: '.musicxml,.xml,.mxl,.pdf', multiple: true, hidden: true, onchange: () => traer([...entrada.files]) });
  const caja = h('div', {
    id: 'biblioteca',
    ondragover: e => { e.preventDefault(); },
    ondrop: e => { e.preventDefault(); traer([...e.dataTransfer.files]); }
  },
    h('div', { class: 'cabecera' }, h('h1', {}, 'Biblioteca'),
      h('button', { class: 'principal', onclick: () => entrada.click() }, 'Traer partituras'), entrada),
    h('p', { class: 'suave' }, 'MusicXML (.musicxml, .xml, .mxl) para estudiar con corrección; PDF para leer con metrónomo y notas. También puedes arrastrarlas aquí. Se guardan solo en este equipo; nada se sube.'),
    estante);
  raiz.append(caja);

  async function traer(archivos) {
    let n = 0;
    for (const f of archivos) {
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      if (!['musicxml', 'xml', 'mxl', 'pdf'].includes(ext)) { CONS.avisar('«' + f.name + '» no es MusicXML ni PDF.'); continue; }
      const datos = await f.arrayBuffer();
      let nombre = f.name.replace(/\.[^.]+$/, ''), autor = '';
      if (ext !== 'pdf' && ext !== 'mxl') {
        const doc = new DOMParser().parseFromString(new TextDecoder().decode(datos), 'application/xml');
        const t = doc.querySelector('work > work-title, movement-title'), a = doc.querySelector('creator[type="composer"]');
        if (t && t.textContent.trim()) nombre = t.textContent.trim();
        if (a) autor = a.textContent.trim();
      }
      await CONS.bd.guardar('obras', { id: CONS.uid(), nombre, autor, tipo: ext === 'pdf' ? 'pdf' : 'xml', archivo: datos, nombreArchivo: f.name, creada: new Date().toISOString(), nota: '', pendientes: [] });
      n++;
    }
    entrada.value = '';
    if (n) CONS.avisar(n === 1 ? 'Una obra en la biblioteca.' : n + ' obras en la biblioteca.');
    listar();
  }

  async function listar() {
    const obras = (await CONS.bd.todos('obras')).filter(o => !o.hoja).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { numeric: true }));
    estante.textContent = '';
    if (!obras.length) estante.append(h('p', { class: 'vacio' }, 'Todavía no hay obras. Trae la primera desde tu equipo.'));
    for (const o of obras) {
      estante.append(h('article', { class: 'lomo' + (o.terminada ? ' terminada' : ''), 'data-nombre': o.nombre },
        h('a', { class: 'abrir', href: '#' + (o.tipo === 'pdf' ? 'pdf/' : 'estudio/') + o.id },
          h('b', {}, o.nombre), h('small', {}, (o.autor ? o.autor + ' · ' : '') + (o.tipo === 'pdf' ? 'PDF' : 'Partitura') + (o.abierta ? ' · abierta el ' + new Date(o.abierta).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }) : ''))),
        h('button', {
          class: 'chico', onclick: async () => { await CONS.bd.cambiarObra(o.id, { terminada: !o.terminada }); listar(); }
        }, o.terminada ? 'Quitar filo dorado' : 'Terminada'),
        h('button', {
          class: 'chico renombrar', onclick: async () => {
            const v = await CONS.preguntar({ titulo: 'Renombrar', valor: o.nombre });
            if (v && v.trim()) { await CONS.bd.cambiarObra(o.id, { nombre: v.trim() }); listar(); }
          }
        }, 'Renombrar'),
        h('button', {
          class: 'chico borrar', onclick: async () => {
            if (await CONS.preguntar({ titulo: 'Borrar «' + o.nombre + '»', texto: 'Se borra el archivo de esta app (no el de tu equipo). El historial de estudio se conserva.', aceptar: 'Borrar' })) { await CONS.bd.borrar('obras', o.id); listar(); }
          }
        }, 'Borrar')));
    }
  }
  await listar();
};
