/* Visor de PDF (PDF.js, Apache 2.0) con metrónomo y notas. No corrige: es para leer del libro. */
CONS.pantallas.pdf = async function (raiz, id) {
  const h = CONS.h;
  const obra = await CONS.bd.leer('obras', id);
  if (!obra) { location.hash = 'biblioteca'; return; }
  await CONS.bd.cambiarObra(id, { abierta: new Date().toISOString() });
  const u = obra.ultimo || {};
  const est = { pagina: u.pagina || 1, dos: u.dos !== false, tempo: u.tempo || 72, pulsos: u.pulsos || 4, ancho: !!u.ancho };
  let pdf = null, metro = null, salio = false, turno = 0;

  const hojas = h('div', { id: 'paginas' }, h('p', { class: 'cargando' }, 'Abriendo el PDF…'));
  const num = h('input', { type: 'number', id: 'pdf-pagina', min: 1, onchange: () => ir(Number(num.value)) });
  const total = h('span', { id: 'pdf-total' });
  const luces = h('span', { id: 'luces' });
  const nota = h('textarea', { id: 'nota', rows: 8, placeholder: 'Tus notas sobre este libro: número, digitación, lo que pesa…', onchange: () => CONS.bd.cambiarObra(id, { nota: nota.value }) });
  nota.value = obra.nota || '';
  const bMetro = h('button', { id: 'pdf-metro', class: 'principal', onclick: alternarMetro }, 'Metrónomo');
  const tempo = h('input', { type: 'number', id: 'tempo', min: 30, max: 240, value: est.tempo, onchange: () => { est.tempo = Math.max(30, Math.min(240, Number(tempo.value) || 72)); tempo.value = est.tempo; if (metro) metro.poner(est.tempo, est.pulsos); guardar(); } });
  const pulsos = h('select', { id: 'pulsos', onchange: () => { est.pulsos = Number(pulsos.value); if (metro) metro.poner(est.tempo, est.pulsos); pintarLuces(); guardar(); } },
    ...[2, 3, 4, 5, 6].map(n => h('option', { value: n, selected: n === est.pulsos }, n + ' pulsos')));
  const bDos = h('button', { id: 'pdf-dos', onclick: () => { est.dos = !est.dos; guardar(); pintar(); } }, 'Dos páginas');
  const bAncho = h('button', { id: 'pdf-ancho', onclick: () => { est.ancho = !est.ancho; guardar(); pintar(); } }, 'Ajustar al ancho');

  raiz.append(h('div', { id: 'visor' },
    h('div', { class: 'titulo' }, h('h1', {}, obra.nombre), h('span', {}, 'PDF · lectura sin corrección')),
    hojas,
    h('aside', { id: 'lado' },
      h('section', {}, h('h2', {}, 'Pulso'), h('div', { class: 'fila' }, h('label', { class: 'tempo' }, '♩ = ', tempo), pulsos), h('div', { class: 'fila' }, bMetro, luces)),
      h('section', {}, h('h2', {}, 'Tus notas'), nota),
      h('section', {}, h('h2', {}, 'Registro'), h('button', { id: 'anotar', onclick: anotar }, 'Anotar lo que trabajé'))),
    h('div', { id: 'herramientas' },
      h('div', { class: 'grupo' }, h('button', { id: 'pdf-antes', onclick: () => paso(-1) }, '‹ Anterior'), h('label', { class: 'tempo' }, 'Página ', num, total), h('button', { id: 'pdf-despues', onclick: () => paso(1) }, 'Siguiente ›')),
      h('div', { class: 'grupo' }, bDos, bAncho))));

  function guardar() { CONS.bd.cambiarObra(id, { ultimo: Object.assign({}, est) }); }
  function pintarLuces() { luces.textContent = ''; for (let i = 0; i < est.pulsos; i++) luces.append(h('i', {})); }
  function alternarMetro() {
    if (metro) { metro.parar(); metro = null; CONS.$$('i', luces).forEach(i => i.classList.remove('on')); }
    else metro = CONS.audio.metronomo(est.tempo, est.pulsos, n => CONS.$$('i', luces).forEach((i, k) => i.classList.toggle('on', k === n)));
    bMetro.classList.toggle('activo', !!metro); bMetro.textContent = metro ? 'Parar metrónomo' : 'Metrónomo';
  }
  async function anotar() {
    const v = await CONS.preguntar({ titulo: 'Anotar lo que trabajé', campos: [{ id: 'que', nombre: 'Número o compases', valor: '' }, { id: 'como', nombre: 'Cómo salió (una frase)', valor: '' }], aceptar: 'Guardar' });
    if (!v) return;
    await CONS.bd.registrar({ obraId: id, obra: obra.nombre, compases: v.que || ('página ' + est.pagina), mano: 'a', modo: 'libre', tempo: est.tempo, primeraVista: false, bien: null, mal: null, desvioMs: null, paradas: null, completo: true, frase: v.como });
    CONS.avisar('Anotado en el registro.');
  }
  const porVista = () => est.dos && !est.ancho ? 2 : 1;
  function ir(p) { if (!pdf) return; est.pagina = Math.max(1, Math.min(pdf.numPages, p || 1)); guardar(); pintar(); }
  const paso = d => ir(est.pagina + d * porVista());

  async function pintar() {
    if (!pdf) return;
    const mio = ++turno;
    bDos.classList.toggle('activo', est.dos); bAncho.classList.toggle('activo', est.ancho);
    num.value = est.pagina; total.textContent = ' de ' + pdf.numPages;
    const lista = [];
    for (let p = est.pagina; p < est.pagina + porVista() && p <= pdf.numPages; p++) lista.push(p);
    const lienzos = [];
    const W = hojas.clientWidth - 20, H = hojas.clientHeight - 20;
    for (const p of lista) {
      const pag = await pdf.getPage(p), base = pag.getViewport({ scale: 1 });
      const escala = est.ancho ? W / base.width : Math.min(H / base.height, (W / porVista() - 8) / base.width);
      const vp = pag.getViewport({ scale: escala * devicePixelRatio });
      const c = h('canvas', { width: Math.floor(vp.width), height: Math.floor(vp.height) });
      c.style.width = Math.floor(vp.width / devicePixelRatio) + 'px';
      await pag.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      lienzos.push(c);
      if (mio !== turno || salio) return;
    }
    hojas.textContent = ''; hojas.append(...lienzos); hojas.scrollTop = 0; hojas.dataset.pagina = est.pagina;
  }
  function teclas(e) {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !CONS.$('#modal').hidden) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); paso(1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); paso(-1); }
  }
  document.addEventListener('keydown', teclas);
  let tR; const alRedimensionar = () => { clearTimeout(tR); tR = setTimeout(pintar, 200); };
  window.addEventListener('resize', alRedimensionar);
  pintarLuces();

  try {
    const lib = await import('../lib/pdf.min.js');
    lib.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.min.js', document.baseURI).href;
    pdf = await lib.getDocument({ data: new Uint8Array(obra.archivo.slice(0)), isEvalSupported: false }).promise;
    if (est.pagina > pdf.numPages) est.pagina = 1;
    await pintar();
  } catch (e) { hojas.textContent = ''; hojas.append(h('p', { class: 'cargando' }, 'No pude abrir este PDF: ' + e.message)); }

  return () => { salio = true; if (metro) metro.parar(); document.removeEventListener('keydown', teclas); window.removeEventListener('resize', alRedimensionar); if (pdf) pdf.destroy(); };
};
