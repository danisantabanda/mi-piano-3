/* El atril: lo que él VE y OYE durante la lectura continua. Es solo vista: no evalúa, no elige ejercicio y no guarda nada.
   Uso, órdenes y reglas: atril.md. Las frases con voz están en frases.js (CONS.FRASES). */
CONS.atril = (function () {
  const h = CONS.h, espera = ms => new Promise(r => setTimeout(r, ms));
  const FIGURA = { 2: '𝅗𝅥', 4: '♩', 8: '♪' };
  /* pausa: se contesta con las teclas blancas, en cualquier octava */
  const MENU = [[0, 'DO', 'seguir', 'Seguir'], [2, 'RE', 'lento', 'Más despacio'], [4, 'MI', 'rapido', 'Más rápido'], [5, 'FA', 'mirar-mas', 'Más tiempo para mirar'], [7, 'SOL', 'mirar-menos', 'Menos tiempo'], [9, 'LA', 'voz', 'Voz'], [11, 'SI', 'terminar', 'Terminar por hoy']];

  function abrir(raiz, { alOrden = () => { }, extremos = null, voz = true, bpm = 60, segundos = 15 } = {}) {
    const hoja = h('div', { class: 'at-hoja' }), pie = h('div', { class: 'at-pie' }), velo = h('div', { class: 'at-velo', hidden: true });
    const caja = h('div', { class: 'atril' }, h('div', { class: 'at-mesa' }, hoja), pie, velo);
    raiz.append(caja);
    let fase = '', pausado = false, vivo = true, copias = new Map(), manos = null, previo = null;
    let adelantar = null, tocadas = 0, despertar = null, aprende = null, usa = null;
    let fuente = null, hablando = 0; const dichas = [], sonidos = new Map();

    /* ---------- voz ---------- */
    async function sonido(id) {
      if (!sonidos.has(id)) sonidos.set(id, fetch('voces/lectura/' + id + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => CONS.audio.contexto().decodeAudioData(b)).catch(() => null));
      return sonidos.get(id);
    }
    function callar() { hablando++; if (fuente) { try { fuente.stop(); } catch (e) { } fuente = null; } }
    async function decir(ids, cara) {
      callar(); const mio = hablando;
      for (const id of ids) {
        const b = await sonido(id); if (!b || mio !== hablando || !vivo) continue;
        const c = CONS.audio.contexto(), s = c.createBufferSource(), a = c.createAnalyser(), d = new Uint8Array(256);
        s.buffer = b; s.connect(a); a.connect(c.destination); a.fftSize = 256; fuente = s;
        const boca = setInterval(() => { // la boca sigue el volumen de la voz
          a.getByteTimeDomainData(d); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x - 128));
          if (cara) cara.dataset.boca = m > 34 ? 2 : m > 9 ? 1 : 0;
        }, 70);
        await new Promise(ok => { s.onended = ok; s.start(); setTimeout(ok, b.duration * 1000 + 400); });
        clearInterval(boca); if (cara) cara.dataset.boca = 0;
        if (mio === hablando) await espera(90);
      }
    }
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

    async function mirar({ pintar, bpm: b, compas = [4, 4], segundos: s, rotulo = '', notas = null }) {
      if (b) bpm = b; if (s) segundos = s; usa = notas; callar();
      hoja.classList.add('sale'); await espera(hoja.childElementCount ? 280 : 0);
      if (!vivo) return { motivo: 'salir', segundos: 0, toco: 0 };
      acomodar(pintar); void hoja.offsetWidth; hoja.classList.remove('sale');
      const hilo = h('i', {}), num = h('b', {}, String(segundos));
      poner('mirar', h('div', { class: 'at-dato' }, h('span', { class: 'at-compas' }, h('b', {}, compas[0]), h('b', {}, compas[1])), h('span', { class: 'at-tempo' }, (FIGURA[compas[1]] || '♩') + ' = ' + bpm)),
        h('div', { class: 'at-hilo' }, hilo), h('div', { class: 'at-queda' }, num, h('small', {}, 's')), puntas(rotulo));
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
      const cara = h('div', { class: 'at-cara', 'data-boca': 0 });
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

    /* ---------- pausa y cierre ---------- */
    function pausa(motivo) {
      if (pausado || !vivo) return; pausado = true; callar();
      const teclas = MENU.map(([pc, nota, orden, dice]) => h('button', { class: 'at-tecla', 'data-orden': orden, onclick: () => ordenar(orden) }, h('span', {}, orden === 'voz' ? (voz ? 'Sin voz' : 'Con voz') : dice), h('b', {}, nota)));
      velo.replaceChildren(h('div', { class: 'at-pausa' }, h('h2', {}, motivo === 'silencio' ? texto('x-nooi') : 'Pausa'), h('p', { class: 'at-ajuste' }), h('div', { class: 'at-teclado' }, teclas), h('p', { class: 'at-nota' }, 'Contesta con el piano, en cualquier octava.')));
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
      alOrden(o, { bpm, segundos, voz });
    }

    async function cerrar({ hojas, minutos, frase = '', frases = [] }) {
      const ids = ['x-fin', ...frases, 'x-descansa'];
      hoja.classList.add('sale'); await espera(280); hoja.textContent = ''; pie.textContent = ''; fase = 'cerrar'; caja.dataset.fase = 'cerrar';
      velo.replaceChildren(h('div', { class: 'at-cierre' }, h('div', { class: 'at-cara', 'data-boca': 0 }), h('h2', {}, texto('x-fin')),
        h('p', { class: 'at-cuentas' }, h('b', {}, hojas), hojas === 1 ? ' hoja nueva' : ' hojas nuevas', h('i', {}), h('b', {}, minutos), minutos === 1 ? ' minuto' : ' minutos'),
        h('p', { class: 'at-frase' }, frase || frases.map(texto).join(' '))));
      velo.hidden = false; if (voz) await decir(ids, CONS.$('.at-cara', velo));
    }

    /* una sola vez: cuáles son las puntas de SU teclado */
    function aprender() {
      hoja.textContent = ''; let grave = null; extremos = null;
      const p = h('p', {}, 'Toca la tecla más grave de tu piano.');
      poner('aprender', p, h('small', {}, 'Con ella pausas cuando quieras, sin levantarte.'));
      return new Promise(ok => { aprende = n => {
        if (grave === null) { grave = n; p.textContent = 'Ahora, la más aguda.'; pie.querySelector('small').textContent = 'Con ella empiezas sin esperar el tiempo.'; return; }
        if (n <= grave + 11) return; // tiene que quedar claro cuál es cuál
        aprende = null; extremos = { grave, aguda: n }; ok(extremos);
      }; });
    }

    /* ---------- piano y teclado del computador ---------- */
    const quitar = CONS.midi.escuchar(ev => {

      if (ev.tipo !== 'on' || !vivo) return;
      if (aprende) return aprende(ev.midi);
      if (pausado) { const o = MENU.find(m => m[0] === ev.midi % 12); if (o) ordenar(o[2]); return; }
      const g = extremos && ev.midi === extremos.grave, a = extremos && ev.midi === extremos.aguda;
      const tocando = fase === 'contar' || fase === 'tocar';
      if (g && !(tocando && usa && usa[0] <= ev.midi + 2)) return void pausa();
      if (a && adelantar) return adelantar();
      if (fase === 'mirar') tocadas++;
    });
    function tecla(e) {
      if (e.repeat || !vivo) return;
      if (e.code === 'Space') { e.preventDefault(); if (pausado) ordenar('seguir'); else pausa(); }
      else if (e.code === 'Escape') { e.preventDefault(); if (pausado) ordenar('terminar'); else pausa(); }
      else if (e.code === 'Enter' && adelantar && !pausado) { e.preventDefault(); adelantar(); }
    }
    document.addEventListener('keydown', tecla);
    let luz = null; // la pantalla no se apaga mientras el atril está abierto
    const despierta = () => { if (vivo && navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then(l => { if (vivo) luz = l; else l.release(); }, () => { }); };
    despierta(); document.addEventListener('visibilitychange', despierta);

    function salir() {
      vivo = false; callar(); quitar(); document.removeEventListener('keydown', tecla); document.removeEventListener('visibilitychange', despierta);
      if (luz) luz.release(); if (despertar) despertar(); caja.remove();
    }
    const completa = () => (caja.requestFullscreen ? caja.requestFullscreen().catch(() => { }) : null);
    return { mirar, contar, pulso, compas, comentar, pausa, seguir, cerrar, salir, aprender, completa, decir: ids => voz ? decir(ids, null) : Promise.resolve(), get extremos() { return extremos; }, get bpm() { return bpm; }, get segundos() { return segundos; }, get voz() { return voz; }, get pausado() { return pausado; } };
  }
  return { abrir };
})();
