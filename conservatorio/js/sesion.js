/* La sesión de 30 minutos: cinco bloques con su cronómetro. */
CONS.sesion = (function () {
  const BLOQUES = [
    { id: 'preparar', nombre: 'Preparar', min: 3, que: 'Respirar y soltar hombros; cinco dedos sin mirar el teclado, o tocar algo tuyo.' },
    { id: 'leer', nombre: 'Leer', min: 10, que: 'Música que nunca has visto, con la cabeza fresca. Una pasada, sin volver atrás.' },
    { id: 'tecnica', nombre: 'Técnica', min: 5, que: 'Cinco dedos en el tono de tu repertorio: ligado y después picado. Escucha que suenen parejos.' },
    { id: 'repertorio', nombre: 'Repertorio', min: 9, que: 'De dos a ocho compases, bien trabajados. No la obra entera.' },
    { id: 'entender', nombre: 'Entender', min: 3, que: '' }
  ];
  const IDEAS = [
    'Busca dónde respira la frase: ¿cada dos compases o cada cuatro? Cántala y compruébalo.',
    '¿Qué se repite en lo que tocaste? Marca el patrón que vuelve, igual o en otra altura.',
    'Mira el último acorde o la última nota: ¿suena a final o a pregunta? Di por qué.',
    'Compara las dos manos: ¿van juntas, en espejo o una sostiene mientras la otra camina?',
    'Encuentra un salto en la melodía. ¿Qué intervalo es? Cántalo antes de tocarlo.',
    'Toca el bajo solo y canta la melodía. ¿Qué armonía escuchas en cada compás?',
    'Cambia una sola nota de la frase y escucha qué pierde. Esa nota está ahí por algo.'
  ];
  let e = null; // {dia, i, resta, desde, activa}
  let cambios = new Set();

  const idea = () => IDEAS[Math.floor(Date.now() / 86400000) % IDEAS.length];
  const resta = () => e.desde ? e.resta - (Date.now() - e.desde) / 1000 : e.resta;
  const guardar = () => CONS.bd.ponerAjuste('sesion', e);
  const avisar = () => { pintar(); cambios.forEach(f => f()); };

  function pintar() {
    const c = CONS.$('#cronometro');
    c.hidden = !e || !e.activa;
    if (c.hidden) return;
    const s = resta();
    CONS.$('#crono-bloque').textContent = BLOQUES[e.i].nombre;
    CONS.$('#crono-tiempo').textContent = s > 0 ? CONS.mmss(s) : '+' + CONS.mmss(-s);
    c.classList.toggle('cumplido', s <= 0);
    CONS.$('#crono-pausa').textContent = e.desde ? 'Pausa' : 'Seguir';
    CONS.$('#crono-saltar').textContent = e.i === BLOQUES.length - 1 ? 'Terminar' : 'Siguiente';
  }
  function ir(i) {
    if (i >= BLOQUES.length) { terminar(); CONS.avisar('Sesión completa. Buen descanso.'); return; }
    e = { dia: CONS.hoy(), i, resta: BLOQUES[i].min * 60, desde: Date.now(), activa: true };
    guardar(); avisar(); abrir(BLOQUES[i].id);
  }
  /* cada bloque abre lo suyo; los que no tienen pantalla se leen en «Esta noche» */
  async function abrir(id) {
    if (id === 'leer') location.hash = 'lectura/ya';
    else if (id === 'repertorio') { const o = await ultimaObra(); location.hash = o ? (o.tipo === 'pdf' ? 'pdf/' : 'estudio/') + o.id : 'biblioteca'; }
    else location.hash = 'noche';
  }
  /* la última obra abierta; las hojas de lectura que se volvieron a ver no cuentan */
  const ultimaObra = async () => (await CONS.bd.todos('obras')).filter(o => o.abierta && !o.hoja).sort((a, b) => a.abierta < b.abierta ? 1 : -1)[0];
  function terminar() { if (!e) return; e.activa = false; e.desde = null; guardar(); avisar(); }

  async function iniciar() {
    e = await CONS.bd.ajuste('sesion', null);
    if (e && e.dia !== CONS.hoy()) e = null;
    if (e && e.desde) { e.resta = resta(); e.desde = null; if (e.resta < -600) e.activa = false; }
    CONS.$('#crono-pausa').onclick = () => { if (e.desde) { e.resta = resta(); e.desde = null; } else e.desde = Date.now(); guardar(); avisar(); };
    CONS.$('#crono-mas').onclick = () => { e.resta = Math.max(0, resta()) + 60; if (e.desde) e.desde = Date.now(); guardar(); avisar(); };
    CONS.$('#crono-saltar').onclick = () => ir(e.i + 1);
    CONS.$('#crono-fin').onclick = terminar;
    setInterval(pintar, 500); pintar();
  }
  return {
    BLOQUES, idea, iniciar, ir, abrir, ultimaObra,
    /* segundos que faltan del bloque actual (negativo si ya se pasó), o null si no hay sesión */
    quedan: () => e && e.activa ? resta() : null,
    /* pasa al bloque que sigue y lo abre */
    siguiente() { if (e && e.activa) ir(e.i + 1); },
    nombreSiguiente: () => e && e.activa && BLOQUES[e.i + 1] ? BLOQUES[e.i + 1].nombre : null,
    estado: () => e && e.activa ? { i: e.i, resta: resta() } : null,
    alCambiar(f) { cambios.add(f); return () => cambios.delete(f); }
  };
})();
