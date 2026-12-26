/* Inicio: "Esta noche". */
CONS.pantallas.noche = async function (raiz) {
  const h = CONS.h, S = CONS.sesion;
  const [obras, intentos] = await Promise.all([CONS.bd.todos('obras'), CONS.bd.todos('intentos')]);
  intentos.sort((a, b) => a.fecha < b.fecha ? 1 : -1);
  const ultimaObra = obras.filter(o => o.abierta).sort((a, b) => a.abierta < b.abierta ? 1 : -1)[0];
  const ultimaLectura = intentos.find(i => i.primeraVista);
  const hora = new Date().getHours();
  const saludo = hora >= 5 && hora < 12 ? 'Buenos días' : hora >= 12 && hora < 19 ? 'Buenas tardes' : 'Buenas noches';

  let donde = 'Hoy empieza. Siéntate, o abre la biblioteca y trae tu primera partitura.';
  const reciente = intentos.find(i => !i.primeraVista && i.obraId && obras.some(o => o.id === i.obraId));
  if (ultimaObra) {
    const u = ultimaObra.ultimo || {};
    donde = ultimaObra.tipo === 'pdf'
      ? 'Quedaste en la página ' + (u.pagina || 1) + ' de «' + ultimaObra.nombre + '».'
      : 'Quedaste en «' + ultimaObra.nombre + '»' + (u.rango ? ', compases ' + u.rango : '') + (u.mano ? ', ' + CONS.NOMBRE_MANO[u.mano] : '') + '.';
    if (reciente && reciente.obraId === ultimaObra.id && reciente.frase) donde += ' ' + reciente.frase;
  } else if (ultimaLectura) donde = ultimaLectura.peldano ? 'La última lectura fue en el peldaño E' + ultimaLectura.peldano + '.' : 'Tu lectura continua te espera.';

  const abrirObra = () => { location.hash = ultimaObra ? (ultimaObra.tipo === 'pdf' ? 'pdf/' : 'estudio/') + ultimaObra.id : 'biblioteca'; };
  const lista = h('ol', { id: 'bloques' });
  function pintar() {
    const est = S.estado();
    lista.textContent = '';
    S.BLOQUES.forEach((b, i) => {
      let que = b.id === 'entender' ? S.idea() : b.que;
      if (b.id === 'repertorio' && ultimaObra) que = '«' + ultimaObra.nombre + '»' + (ultimaObra.ultimo && ultimaObra.ultimo.rango ? ', compases ' + ultimaObra.ultimo.rango : '') + '. ' + que;
      const acciones = h('div', { class: 'acciones' });
      if (b.id === 'leer') acciones.append(h('a', { class: 'boton chico', href: '#lectura' }, 'A primera vista'), h('a', { class: 'boton chico', href: '#biblioteca' }, 'Mikrokosmos (biblioteca)'));
      if (b.id === 'repertorio') acciones.append(h('button', { class: 'chico', onclick: abrirObra }, ultimaObra ? 'Abrir la obra' : 'Traer una obra'));
      lista.append(h('li', { class: est && est.i === i ? 'actual' : est && est.i > i ? 'pasado' : '' },
        h('span', { class: 'min' }, b.min + '′'),
        h('div', {}, h('h3', {}, b.nombre), h('p', {}, que), acciones),
        h('button', { class: 'chico fantasma ir', onclick: () => S.ir(i) }, est && est.i === i ? 'Reiniciar' : 'Empezar aquí')));
    });
    boton.textContent = est ? 'Seguir en «' + S.BLOQUES[est.i].nombre + '»' : 'Sentarme al piano';
  }
  const boton = h('button', {
    class: 'principal grande', id: 'sentarme', onclick: () => {
      CONS.audio.cargarPiano();
      const est = S.estado();
      if (!est) return S.ir(0);
      const id = S.BLOQUES[est.i].id;
      if (id === 'leer') location.hash = 'lectura'; else if (id === 'repertorio') abrirObra();
    }
  });
  raiz.append(h('div', { id: 'noche' },
    h('div', { class: 'columna' },
      h('h1', {}, saludo + ', Daniel'),
      h('p', { id: 'donde' }, donde),
      lista,
      h('div', { class: 'fila' }, boton, h('a', { class: 'boton grande', href: '#biblioteca' }, 'Abrir la biblioteca')))));
  pintar();
  return S.alCambiar(pintar);
};
