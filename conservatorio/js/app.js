/* Arranque y cambio de pantallas (#noche, #biblioteca, #estudio/id, #pdf/id, #lectura, #registro). */
CONS.app = (function () {
  let salir = null, turno = Promise.resolve();
  function ir() {
    turno = turno.then(async () => {
      const [ruta, id] = (location.hash.slice(1) || 'noche').split('/');
      const p = CONS.pantallas[ruta] || CONS.pantallas.noche;
      if (salir) { salir(); salir = null; }
      CONS.$('#modal').hidden = true;
      const raiz = CONS.$('#pantalla'); raiz.textContent = '';
      document.body.dataset.ruta = ruta;
      CONS.$$('#menu a').forEach(a => a.classList.toggle('activo', a.dataset.ruta === ruta || (a.dataset.ruta === 'biblioteca' && (ruta === 'estudio' || ruta === 'pdf'))));
      // cada pantalla pinta en su propia caja: si se sale a medio cargar, no ensucia la siguiente
      const caja = CONS.h('div', { class: 'vista' }); raiz.append(caja);
      salir = await p(caja, id) || null;
    }).catch(e => { console.error(e); CONS.avisar('Algo falló: ' + e.message); });
    return turno;
  }
  async function iniciar() {
    // con un archivo de menos no se arranca a medias: se dice cuál faltó
    if (window.CONS_FALTAN && CONS_FALTAN.length) throw new Error('no llegó ' + CONS_FALTAN.join(', ') + '. Recarga la página.');
    await CONS.sesion.iniciar();
    await CONS.midi.iniciar();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
    window.addEventListener('hashchange', ir);
    document.addEventListener('pointerdown', () => CONS.audio.contexto(), { once: true });
    await ir();
    CONS.listo = true;
  }
  iniciar().catch(e => { console.error(e); document.body.textContent = 'No pude arrancar: ' + e.message; });
  return { ir };
})();
