/* El atril: lo que él VE y OYE durante la lectura continua. Es solo vista: no evalúa, no elige ejercicio y no guarda nada.
   Uso, órdenes y reglas: atril.md. Las frases con voz están en frases.js (CONS.FRASES). */
CONS.atril = (function () {
  const h = CONS.h, espera = ms => new Promise(r => setTimeout(r, ms));
  /* la figura del tempo, dibujada: en letra sale diminuta o no sale */
  function figura(unidad, puntillo) {
    const t = document.createElement('template');
    t.innerHTML = `<svg class="at-fig" viewBox="0 0 ${unidad === 8 || puntillo ? 24 : 15} 34" aria-hidden="true"><ellipse cx="7" cy="28" rx="5.6" ry="4" transform="rotate(-20 7 28)" stroke-width="1.8"${unidad === 2 ? ' fill="none"' : ''}/><path d="M12.4 27V2" fill="none" stroke-width="1.8"/>${unidad === 8 ? '<path d="M12.4 2c1 6 8 7 6 15c-1-5-4-6-6-7z" stroke="none"/>' : ''}${puntillo ? '<circle cx="19" cy="28" r="2" stroke="none"/>' : ''}</svg>`;
    return t.content.firstChild;
  }
  /* pausa: se contesta con las teclas blancas, en cualquier octava */
  const MENU = [[0, 'DO', 'seguir', 'Seguir'], [2, 'RE', 'lento', 'Más despacio'], [4, 'MI', 'rapido', 'Más rápido'], [5, 'FA', 'mirar-mas', 'Más tiempo para mirar'], [7, 'SOL', 'mirar-menos', 'Menos tiempo'], [9, 'LA', 'voz', 'Voz'], [11, 'SI', 'terminar', 'Terminar por hoy']];

  function abrir(raiz, { alOrden = () => { }, extremos = null, voz = true, bpm = 60, segundos = 15, reloj = null, sigue = null, tamano = 2 } = {}) {
    const hoja = h('div', { class: 'at-hoja' }), pie = h('div', { class: 'at-pie' }), velo = h('div', { class: 'at-velo', hidden: true });
    const caja = h('div', { class: 'atril' }, h('div', { class: 'at-mesa' }, hoja), pie, velo);
    raiz.append(caja);
    let ultimo = null;
    const letra = h('div', { class: 'at-tamano' }, h('span', {}, 'Tamaño'), h('button', { 'data-tam': '-1', title: 'Más pequeña (tecla -)', onclick: e => { e.currentTarget.blur(); graduar(-1); } }, '−'), h('button', { 'data-tam': '1', title: 'Más grande (tecla +)', onclick: e => { e.currentTarget.blur(); graduar(1); } }, '+'));
    caja.append(letra);
    /* el piano de la app se calla si ya está sonando por fuera (ECOSET), para no oírlo doble */
    const casilla = () => CONS.$('#midi-suena');
    const mio = h('button', { class: 'at-mio', title: 'Que la app suene lo que tocas', onclick: e => { e.currentTarget.blur(); piano(); } });
    const rotular = () => { mio.textContent = casilla() && casilla().checked ? 'Piano de la app: sí' : 'Piano de la app: no'; };
    function piano() { const c = casilla(); if (!c) return; c.checked = !c.checked; c.dispatchEvent(new Event('change')); if (!c.checked) CONS.audio.callar(); rotular(); }
    rotular(); letra.prepend(mio);
    function graduar(d) { const t = Math.max(0, Math.min(4, tamano + d)); if (t === tamano) return; tamano = t; alOrden('tamano', { tamano }); }
    const repintar = () => { if (vivo && ultimo && fase === 'mirar') acomodar(ultimo); };
    let fase = '', pausado = false, vivo = true, copias = new Map(), manos = null, previo = null;
    let cumplido = false, quieto = false, cierre = null, adelantar = null, tocadas = 0, despertar = null, aprende = null, usa = null;
    const dichas = [];

    const voces = CONS.maestros(), { callar, decir } = voces;
    const texto = id => (CONS.FRASES || {})[id] || '';

    /* ---------- hoja ---------- */
    function marcar(i, clase, si) { (copias.get(i) || []).forEach(g => g.classList.toggle(clase, si)); }
    function anotar(donde) { CONS.$$('g.measure', donde).forEach(g => { const i = Number(g.dataset.i); if (!copias.has(i)) copias.set(i, []); copias.get(i).push(g); }); }

    /* Si cabe, la hoja entera. Si no, dos medias páginas: al entrar a la de abajo, la de arriba ya cambia por lo que sigue. */
    function acomodar(pintar) {
      copias = new Map(); manos = null; previo = null; hoja.textContent = ''; hoja.className = 'at-hoja'; hoja.style.width = '';
      pintar(hoja);
      const alto = caja.querySelector('.at-mesa').clientHeight - 24, ancho = caja.clientWidth - 72;
      const natural = hoja.offsetHeight, k = alto / natural;
      if (k >= .78 || CONS.$$('g.system', hoja).length < 3) { if (k < 1) hoja.style.width = Math.floor(Math.min(hoja.offsetWidth, ancho) * k) + 'px'; anotar(hoja); return; }
      const svg = CONS.$$(':scope > svg', hoja), mitad = Math.floor(alto / 2) - 8, piezas = [];
      svg.forEach(s => {
        const cr = s.getBoundingClientRect(), sis = CONS.$$('g.system', s).map(g => { const r = g.getBoundingClientRect(); return { a: r.top - cr.top, b: r.bottom - cr.top, c: CONS.$$('g.measure', g).map(m => Number(m.dataset.i)) }; });
        let act = null;
        sis.forEach((x, n) => {
          const a = n ? (sis[n - 1].b + x.a) / 2 : 0, b = n + 1 < sis.length ? (x.b + sis[n + 1].a) / 2 : cr.height;
          if (act && b - act.a <= mitad) { act.b = b; act.c.push(...x.c); } else piezas.push(act = { s, a, b, c: [...x.c], w: cr.width });
        });
      });
      const hacer = p => {
        const s = p.s.cloneNode(true); s.setAttribute('viewBox', `0 ${p.a} ${p.w} ${p.b - p.a}`);
        const dentro = p.s.cloneNode(true); dentro.setAttribute('width', p.w); dentro.setAttribute('height', p.s.getBoundingClientRect().height); dentro.removeAttribute('style');
        s.textContent = ''; s.append(dentro); s.style.height = Math.min(p.b - p.a, mitad) + 'px';
        CONS.$$('g.measure', dentro).forEach(g => { if (!p.c.includes(Number(g.dataset.i))) g.remove(); });
        return s;
      };
      piezas.forEach(p => { p.el = hacer(p); });
      hoja.textContent = ''; hoja.classList.add('medias');
      const A = h('div', { class: 'at-media' }), B = h('div', { class: 'at-media' }); A.style.height = B.style.height = mitad + 'px';
      hoja.append(A, B); piezas.forEach(p => anotar(p.el));
      manos = { piezas, lados: [A, B], puesta: [0, 1] };
      A.append(piezas[0].el); if (piezas[1]) B.append(piezas[1].el);
    }
    /* si la ventana cambia de tamaño con la hoja puesta, la hoja se encoge entera: nunca se corta ni tapa el pie */
    function ceder() {
      const mesa = caja.querySelector('.at-mesa');
      const k = Math.min(1, (mesa.clientHeight - 24) / (hoja.offsetHeight || 1), (mesa.clientWidth - 24) / (hoja.offsetWidth || 1));
      hoja.style.scale = k < .995 ? k.toFixed(3) : '';
    }
    const mira = new ResizeObserver(ceder); mira.observe(caja.querySelector('.at-mesa')); mira.observe(hoja);
    async function voltear(i) {
      if (!manos) return;
      const p = manos.piezas.findIndex(x => x.c.includes(i)), lado = p % 2, otro = 1 - lado;
      if (manos.puesta[otro] === p + 1 || !manos.piezas[p + 1]) return;
      manos.puesta[otro] = p + 1; const m = manos.lados[otro];
      m.classList.add('cambia'); await espera(260); m.replaceChildren(manos.piezas[p + 1].el); m.classList.remove('cambia');
    }

    /* ---------- pie: todo pasa siempre en el mismo sitio ---------- */
    function poner(nombre, ...hijos) { fase = nombre; caja.dataset.fase = nombre; pie.replaceChildren(h('div', { class: 'at-' + nombre }, ...hijos)); }
    const puntas = medio => h('div', { class: 'at-puntas' }, h('span', {}, h('i', {}), 'la más grave: pausa'), h('em', {}, medio), h('span', {}, 'la más aguda: ya', h('i', {})));

    /* el reloj de la sesión nunca corta: cuando se cumple, se dice una sola vez */
    function aviso() {
      const q = reloj && reloj(); if (cumplido || q === null || q === undefined || q > 0) return '';
      cumplido = true; const s = sigue && sigue(); return 'Se cumplió el tiempo de leer. Sigue cuanto quieras' + (s ? ', o termina para pasar a ' + s + '.' : '.');
    }

    async function mirar({ pintar, bpm: b, compas = [4, 4], segundos: s, rotulo = '', notas = null }) {
      if (b) bpm = b; if (s) segundos = s; usa = notas; callar();
      hoja.classList.add('sale'); await espera(hoja.childElementCount ? 280 : 0);
      if (!vivo) return { motivo: 'salir', segundos: 0, toco: 0 };
      ultimo = pintar; acomodar(pintar); void hoja.offsetWidth; hoja.classList.remove('sale');
      const hilo = h('i', {}), num = h('b', {}, String(segundos));
      poner('mirar', h('div', { class: 'at-dato' }, h('span', { class: 'at-compas' }, h('b', {}, compas[0]), h('b', {}, compas[1])), h('span', { class: 'at-tempo' }, compas[1] === 8 && compas[0] % 3 === 0 ? figura(4, true) : figura(compas[1]), '= ' + bpm)),
        h('div', { class: 'at-hilo' }, hilo), h('div', { class: 'at-queda' }, num, h('small', {}, 's')), puntas(aviso() || rotulo));
      tocadas = 0; let pasado = 0, antes = performance.now(), motivo = 'tiempo', ya = false; const total = segundos * 1000;
      adelantar = () => { ya = true; };
      while (vivo && !ya && pasado < total) {
        await espera(50); const t = performance.now(); if (!pausado) pasado += t - antes; antes = t;
        hilo.style.transform = 'scaleX(' + Math.max(0, 1 - pasado / total).toFixed(4) + ')';
        num.textContent = Math.max(0, Math.ceil((total - pasado) / 1000));
      }
      adelantar = null; if (!vivo) motivo = 'salir'; else if (ya) motivo = 'tecla';
      return { motivo, segundos: Math.round(pasado / 1000), toco: tocadas };
    }

    function contar(n, de = 4) {
      if (fase !== 'contar') poner('contar', ...Array.from({ length: de }, (_, i) => h('b', {}, String(i + 1))));
      CONS.$$('.at-contar b', pie).forEach((e, i) => { e.classList.toggle('on', i === n - 1); e.classList.toggle('ya', i < n - 1); });
    }
    function pulso(n, de) {
      caja.classList.toggle('mudo', !CONS.audio.vivo());
      if (fase !== 'tocar' || CONS.$$('.at-tocar i', pie).length !== de) poner('tocar', ...Array.from({ length: de }, () => h('i', {})));
      CONS.$$('.at-tocar i', pie).forEach((e, i) => e.classList.toggle('on', i === n));
    }
    function compas(i) { if (previo !== null && previo !== i) marcar(previo, 'oculto', true); previo = i; marcar(i, 'oculto', false); voltear(i); }

    /* frases: ids de CONS.FRASES (con voz) o {texto} (solo escrito). pesos: {compás: 0..1} */
    async function comentar({ frases = [], pesos = {}, minimo = 3200 } = {}) {
      if (!vivo) return;
      if (manos) { // hoja larga: se devuelve al pedazo que más costó
        const peor = Object.keys(pesos).sort((x, y) => pesos[y] - pesos[x])[0];
        let p = Math.max(0, manos.piezas.findIndex(x => x.c.includes(Number(peor === undefined ? previo : peor)))); p = Math.min(p, manos.piezas.length - 2);
        manos.lados.forEach((m, i) => m.replaceChildren(manos.piezas[p + i].el)); manos.puesta = [p, p + 1];
      }
      copias.forEach((l, i) => { marcar(i, 'oculto', false); marcar(i, 'pesado', pesos[i] > 0); l.forEach(g => g.style.setProperty('--peso', (.16 + .4 * (pesos[i] || 0)).toFixed(2))); });
      const lineas = frases.slice(0, 3).map(f => typeof f === 'string' ? { id: f, t: texto(f) } : { t: f.texto }).filter(f => f.t);
      const cara = h('div', { class: 'at-cara', 'data-boca': 0, 'data-quien': voces.quien(lineas.length && lineas[0].id) });
      poner('comentar', cara, h('p', {}, lineas.map(f => f.t).join(' ')));
      // no repite en voz alta lo que ya dijo hace poco; escrito sale siempre
      const nuevas = voz ? lineas.filter(f => f.id && !dichas.includes(f.id)).map(f => f.id) : [];
      dichas.push(...nuevas); while (dichas.length > 6) dichas.shift();
      cara.classList.toggle('callada', !nuevas.length);
      let listo = false; adelantar = () => { listo = true; callar(); };
      const leer = Math.max(minimo, 1200 + lineas.reduce((s, f) => s + f.t.length, 0) * 48);
      const t0 = performance.now(), hablar = decir(nuevas, cara).then(() => espera(300));
      await Promise.race([Promise.all([hablar, espera(leer)]), (async () => { while (!listo && vivo) await espera(50); })()]);
      while (pausado && vivo) await espera(80);
      adelantar = null; return Math.round(performance.now() - t0);
    }

    /* la pequeña lección: qué mejoró, por qué pasa y para qué sirve. Pasa sola; la aguda la pasa ya, la grave la deja quieta */
    async function leccion({ dato, porque, paraque, pintar = null }) {
      if (!vivo) return; callar();
      hoja.classList.add('sale'); await espera(hoja.childElementCount ? 280 : 0); if (!vivo) return;
      copias = new Map(); manos = null; previo = null; hoja.className = 'at-hoja sale'; hoja.style.width = '';
      const trozo = h('div', { class: 'at-trozo' });
      hoja.replaceChildren(h('div', { class: 'at-leccion' }, pintar ? trozo : null, h('div', {}, h('h2', {}, dato), h('dl', {}, h('dt', {}, 'Por qué'), h('dd', {}, porque), h('dt', {}, 'Para qué'), h('dd', {}, paraque)))));
      if (pintar) { // el compás, agrandado hasta llenar su lado de la tarjeta
        pintar(trozo); CONS.$$('g.mNum', trozo).forEach(e => e.remove());
        const v = trozo.querySelector('svg'), g = v && v.querySelector('g.system');
        if (g) {
          const c = v.getBoundingClientRect(), b = g.getBoundingClientRect(), zoom = c.width / v.clientWidth || 1, ancho = trozo.clientWidth - parseFloat(getComputedStyle(trozo).paddingRight);
          const f = Math.min(ancho / (b.width / zoom), caja.clientHeight * .36 / (b.height / zoom), 3), px = n => (n / zoom * f).toFixed(1) + 'px';
          trozo.replaceChildren(h('div', { style: 'position:relative;overflow:hidden;margin:auto;width:' + px(b.width) + ';height:' + px(b.height) }, v));
          v.style.cssText = 'position:absolute;max-width:none;width:' + px(c.width) + ';left:' + px(c.left - b.left) + ';top:' + px(c.top - b.top);
        }
      }
      void hoja.offsetWidth; hoja.classList.remove('sale');
      const hilo = h('i', {}), nota = h('small', {}, 'La más aguda la pasa. La más grave la deja quieta.');
      poner('leccion', h('div', { class: 'at-cara callada' }), h('div', { class: 'at-tiempo' }, h('div', { class: 'at-hilo' }, hilo), nota));
      let listo = false, pasado = 0, antes = performance.now(); quieto = false; adelantar = () => { listo = true; };
      const total = Math.min(16000, Math.max(9000, 3500 + (dato + porque + paraque).length * 62));
      while (vivo && !listo && pasado < total) {
        await espera(50); const t = performance.now(); if (!quieto && !pausado) pasado += t - antes; antes = t;
        hilo.style.transform = 'scaleX(' + Math.max(0, 1 - pasado / total).toFixed(4) + ')';
        if (quieto) nota.textContent = 'Aquí se queda. La más aguda la pasa.';
      }
      adelantar = null; quieto = false;
    }

    /* ---------- pausa y cierre ---------- */
    function pausa(motivo) {
      if (pausado || !vivo) return; pausado = true; callar();
      const teclas = MENU.map(([pc, nota, orden, dice]) => h('button', { class: 'at-tecla', 'data-orden': orden, onclick: () => ordenar(orden) }, h('span', {}, orden === 'voz' ? (voz ? 'Sin voz' : 'Con voz') : dice), h('b', {}, nota)));
      velo.replaceChildren(h('div', { class: 'at-pausa' }, h('h2', {}, motivo === 'silencio' ? texto('x-nooi') : 'Pausa'), h('p', { class: 'at-ajuste' }), h('div', { class: 'at-teclado' }, teclas), h('p', { class: 'at-nota' }, 'Contesta con el piano, en cualquier octava. Tamaño de la hoja: DO♯ más pequeña, RE♯ más grande. FA♯ pone o calla el piano de la app.'), motivo === 'silencio' ? h('div', {}, h('p', { class: 'at-nota' }, 'Si tocaste y no te oí, otro programa puede tener tomado el teclado. Toca y mira si llega.'), CONS.midi.panel()) : null));
      velo.hidden = false; ajuste(); if (voz && motivo === 'silencio') decir(['x-nooi']);
      if (motivo !== 'silencio') alOrden('pausa'); caja.classList.add('en-pausa');
      return new Promise(r => { despertar = r; });
    }
    function ajuste() { const p = CONS.$('.at-ajuste', velo); if (p) p.textContent = '♩ = ' + bpm + '   ·   ' + segundos + ' s para mirar'; }
    function seguir() { if (!pausado) return; pausado = false; velo.hidden = true; caja.classList.remove('en-pausa'); if (despertar) { despertar(); despertar = null; } }
    function ordenar(o) {
      if (o === 'lento') bpm = Math.max(30, bpm - 4); else if (o === 'rapido') bpm = Math.min(200, bpm + 4);
      else if (o === 'mirar-mas') segundos = Math.min(120, segundos + 5); else if (o === 'mirar-menos') segundos = Math.max(5, segundos - 5);
      else if (o === 'voz') { voz = !voz; const e = CONS.$('[data-orden=voz] span', velo); if (e) e.textContent = voz ? 'Sin voz' : 'Con voz'; }
      ajuste(); if (o === 'seguir' || o === 'terminar') seguir();
      if (o === 'terminar' && adelantar) adelantar();
      alOrden(o, { bpm, segundos, voz });
    }

    /* el cierre es el reporte de la jornada (js/reporte.js) y espera la respuesta: 'mas', 'siguiente' (si hay sesión en marcha) o 'fin'.
       MI oye la mejor hoja y no cierra. A los cuatro minutos sin tocar nada se cierra solo */
    async function cerrar() {
      const prox = sigue && sigue(); let R = null, t = 0;
      hoja.classList.add('sale'); await espera(280); hoja.textContent = ''; pie.textContent = ''; fase = 'cerrar'; caja.dataset.fase = 'cerrar';
      return new Promise(async ok => {
        const listo = v => { if (!cierre) return; clearTimeout(t); callar(); if (v === 'oir') { esperar(); R.oir(); return; } cierre = null; R.callar(); ok(v); };
        const esperar = () => { t = setTimeout(() => listo('fin'), 240000); };
        const fin = prox ? 'siguiente' : 'fin';
        R = await CONS.reporte.armar({ dia: CONS.hoy(), teclas: [['DO', 'Leer otro rato', () => listo('mas')], ['SI', prox ? 'Seguir con ' + prox : 'Listo por hoy', () => listo(fin)]] });
        if (!R || !vivo) return ok('fin');
        cierre = { opciones: [[0, 'DO', 'mas'], [4, 'MI', 'oir'], [11, 'SI', fin]], listo }; esperar();
        velo.replaceChildren(R.caja); velo.hidden = false; await R.listo();
        if (voz && cierre) decir(prox ? [] : ['x-fin', 'x-descansa'], null);
      });
    }

    /* una sola vez: cuáles son las puntas de SU teclado */
    function aprender() {
      hoja.textContent = ''; let grave = null; extremos = null;
      const p = h('p', {}, 'Toca la tecla más grave de tu piano.');
      let listo = null;
      // sin piano no se queda atrapado: puede seguir sin este paso o salir
      const dejar = salida => { aprende = null; extremos = null; if (salida) ordenar('terminar'); listo(null); };
      poner('aprender', p, h('small', {}, 'Con ella pausas cuando quieras, sin levantarte.'), CONS.midi.panel(),
        h('div', { class: 'midi-botones' }, h('button', { class: 'chico', 'data-aprender': 'saltar', onclick: () => dejar(false) }, 'Seguir sin este paso'),
          h('button', { class: 'chico', 'data-aprender': 'salir', onclick: () => dejar(true) }, 'Salir')));
      return new Promise(ok => { listo = ok; aprende = n => {
        if (grave === null) { grave = n; p.textContent = 'Ahora, la más aguda.'; pie.querySelector('small').textContent = 'Con ella empiezas sin esperar el tiempo.'; return; }
        if (n <= grave + 11) return; // tiene que quedar claro cuál es cuál
        aprende = null; extremos = { grave, aguda: n }; ok(extremos);
      }; });
    }

    /* ---------- piano y teclado del computador ---------- */
    const quitar = CONS.midi.escuchar(ev => {

      if (ev.tipo !== 'on' || !vivo) return;
      if (aprende) return aprende(ev.midi);
      if (cierre) { const o = cierre.opciones.find(m => m[0] === ev.midi % 12); if (o) cierre.listo(o[2]); return; }
      if (pausado) { if (ev.midi % 12 === 6) return piano(); if (ev.midi % 12 === 1 || ev.midi % 12 === 3) return graduar(ev.midi % 12 === 1 ? -1 : 1); const o = MENU.find(m => m[0] === ev.midi % 12); if (o) ordenar(o[2]); return; }
      const g = extremos && ev.midi === extremos.grave, a = extremos && ev.midi === extremos.aguda;
      const tocando = fase === 'contar' || fase === 'tocar';
      if (g && fase === 'leccion') { quieto = true; return; }
      if (g && !(tocando && usa && usa[0] <= ev.midi + 2)) return void pausa();
      if (a && adelantar) return adelantar();
      if (fase === 'mirar') tocadas++;
    });
    function tecla(e) {
      if (e.repeat || !vivo) return;
      if (cierre) { if (e.code === 'Escape' || (e.code === 'Enter' && !e.target.closest('button'))) { e.preventDefault(); cierre.listo(cierre.opciones[1][2]); } return; }
      if (e.key === '+' || e.key === '-') { e.preventDefault(); graduar(e.key === '+' ? 1 : -1); }
      else if (e.code === 'Space') { e.preventDefault(); if (pausado) ordenar('seguir'); else pausa(); }
      else if (e.code === 'Escape') { e.preventDefault(); if (pausado) ordenar('terminar'); else pausa(); }
      else if (e.code === 'Enter' && adelantar && !pausado) { e.preventDefault(); adelantar(); }
    }
    document.addEventListener('keydown', tecla);
    let luz = null; // la pantalla no se apaga mientras el atril está abierto
    const despierta = () => { if (vivo && navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then(l => { if (vivo) luz = l; else l.release(); }, () => { }); };
    despierta(); document.addEventListener('visibilitychange', despierta);

    function salir() {
      vivo = false; mira.disconnect(); voces.cerrar(); quitar(); document.removeEventListener('keydown', tecla); document.removeEventListener('visibilitychange', despierta);
      if (cierre) cierre.listo('fin'); if (luz) luz.release(); if (despertar) despertar(); caja.remove();
    }
    const completa = () => (caja.requestFullscreen ? caja.requestFullscreen().catch(() => { }) : null);
    return { repintar, mirar, contar, pulso, compas, comentar, leccion, pausa, seguir, cerrar, salir, aprender, completa, decir: ids => voz ? decir(ids, null) : Promise.resolve(), get extremos() { return extremos; }, get bpm() { return bpm; }, get segundos() { return segundos; }, get voz() { return voz; }, get pausado() { return pausado; } };
  }
  return { abrir };
})();
