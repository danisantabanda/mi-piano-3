/* IndexedDB "conservatorio": obras (con su archivo), intentos y ajustes. Nada sale de este equipo. */
CONS.bd = (function () {
  let promesa;
  function abrir() {
    return promesa || (promesa = new Promise((ok, mal) => {
      const r = indexedDB.open('conservatorio', 1);
      r.onupgradeneeded = () => {
        r.result.createObjectStore('obras', { keyPath: 'id' });
        r.result.createObjectStore('intentos', { keyPath: 'id' });
        r.result.createObjectStore('ajustes', { keyPath: 'clave' });
      };
      r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error);
    }));
  }
  async function op(tienda, modo, fn) {
    const db = await abrir();
    return new Promise((ok, mal) => {
      const t = db.transaction(tienda, modo), r = fn(t.objectStore(tienda));
      t.oncomplete = () => ok(r && r.result); t.onerror = () => mal(t.error); t.onabort = () => mal(t.error);
    });
  }
  const api = {
    leer: (t, id) => op(t, 'readonly', s => s.get(id)),
    todos: t => op(t, 'readonly', s => s.getAll()),
    guardar: (t, v) => op(t, 'readwrite', s => s.put(v)),
    borrar: (t, id) => op(t, 'readwrite', s => s.delete(id)),
    async ajuste(clave, porDefecto) { const v = await api.leer('ajustes', clave); return v ? v.valor : porDefecto; },
    ponerAjuste: (clave, valor) => api.guardar('ajustes', { clave, valor }),
    /* cambia solo unos campos de una obra sin pisar el resto */
    async cambiarObra(id, cambios) { const o = await api.leer('obras', id); if (!o) return; Object.assign(o, cambios); await api.guardar('obras', o); return o; },
    async registrar(intento) {
      const v = Object.assign({ id: CONS.uid(), fecha: new Date().toISOString() }, intento);
      await api.guardar('intentos', v); return v;
    }
  };
  return api;
})();
