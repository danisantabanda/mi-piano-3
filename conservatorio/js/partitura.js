/* Puente con Verovio (LGPL, lib/verovio-toolkit-wasm.js): graba el pentagrama y saca las notas en orden de ejecución. */
CONS.partitura = (function () {
  let listo = null;

  function toolkit() {
    return listo || (listo = (async () => {
      if (!window.verovio) await CONS.cargarScript('lib/verovio-toolkit-wasm.js');
      const v = window.verovio;
      if (!v.module.calledRun) await new Promise(ok => { v.module.onRuntimeInitialized = ok; });
      return new v.toolkit();
    })().catch(e => { listo = null; throw e; }));
  }

  function texto(buf) {
    const u = new Uint8Array(buf);
    const cod = u[0] === 0xff && u[1] === 0xfe ? 'utf-16le' : u[0] === 0xfe && u[1] === 0xff ? 'utf-16be' : 'utf-8';
    return new TextDecoder(cod).decode(u);
  }

  /* archivo: ArrayBuffer (xml o mxl) o string con MusicXML */
  /* caber = {ancho, alto, pauta} en píxeles: se busca la disposición en la que las notas quedan más grandes
     sin pasarse del hueco ni de la altura de pauta pedida. El modelo sale con .anchoPx. */
  function acomodar(tk, caber, saltos) {
    const PAUTA = 72; // alto de un pentagrama de Verovio a escala 100
    let mejor = null;
    for (let w = 500; w <= 3400; w = Math.round(w * 1.13)) {
      tk.setOptions({ pageWidth: w }); tk.redoLayout();
      const svg = tk.renderToSVG(1), vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
      if (!vb || tk.getPageCount() > 1) continue;
      const lineas = (svg.match(/class="system"/g) || []).length;
      // una hoja larga puede pasarse de alto (el atril la parte en dos medias), pero cada renglón cabe en media hoja
      const alto = caber.alto / +vb[2] * (saltos && lineas > 2 ? .45 * lineas : 1);
      const f = Math.min(caber.ancho / +vb[1], alto, caber.pauta / PAUTA);
      const nota = f * (1 - .03 * (lineas - 1)); // a igualdad de tamaño, menos renglones
      if ((!mejor || nota >= mejor.nota - 1e-3) && (saltos || parejo(svg))) mejor = { nota, f, w, px: Math.floor(+vb[1] * f) };
    }
    return mejor;
  }

  async function abrir(archivo, ancho, escala, saltos, caber) {
    const tk = await toolkit();
    ancho = Math.max(600, ancho || 1300); escala = escala || 75;
    tk.setOptions({
      pageWidth: Math.round(ancho * 100 / escala), pageHeight: 60000, adjustPageHeight: true, scale: escala,
      breaks: saltos ? 'encoded' : 'auto', minLastJustification: 0.5, header: 'none', footer: 'none', svgViewBox: true, mnumInterval: 1,
      pageMarginLeft: 60, pageMarginRight: 60, pageMarginTop: 60, pageMarginBottom: 60, spacingSystem: 12
    });
    let ok;
    if (typeof archivo === 'string') ok = tk.loadData(archivo);
    else {
      const u = new Uint8Array(archivo);
      ok = (u[0] === 0x50 && u[1] === 0x4b) ? tk.loadZipDataBuffer(archivo.slice(0)) : tk.loadData(texto(archivo));
    }
    if (!ok || !tk.getPageCount()) throw new Error('El archivo no parece una partitura MusicXML válida.');
    let cabe = null;
    if (caber) {
      tk.setOptions({ scale: 100, minLastJustification: 0, pageMarginLeft: 40, pageMarginRight: 40, pageMarginTop: 40, pageMarginBottom: 40 });
      cabe = acomodar(tk, caber, saltos);
      if (cabe) { tk.setOptions({ pageWidth: cabe.w }); tk.redoLayout(); }
    }
    // que no quede un compás solo en el último renglón: se prueba con anchos un poco distintos
    if (!saltos && !cabe) {
      const base = Math.round(ancho * 100 / escala);
      for (const k of [1, .9, .82, .74, 1.15, 1]) {
        tk.setOptions({ pageWidth: Math.round(base * k) }); tk.redoLayout();
        if (parejo(tk.renderToSVG(tk.getPageCount()))) break;
      }
    }
    const svgs = [];
    for (let p = 1; p <= tk.getPageCount(); p++) svgs.push(tk.renderToSVG(p));
    const modelo = analizar(tk);
    modelo.svgs = svgs;
    if (cabe) modelo.anchoPx = cabe.px;
    if (!modelo.compases.length || !modelo.orden.some(o => o.notas.length)) throw new Error('No encontré notas en esta partitura.');
    return modelo;
  }

  /* ¿el último renglón tiene al menos la mitad de compases que el primero? */
  function parejo(svg) {
    const n = [...new DOMParser().parseFromString(svg, 'image/svg+xml').querySelectorAll('g.system')].map(s => s.querySelectorAll('g.measure').length);
    return n.length < 2 || n[n.length - 1] * 2 >= n[0];
  }

  function analizar(tk) {
    const timemap = tk.renderToTimemap({ includeMeasures: true, includeRests: true });
    const mei = new DOMParser().parseFromString(tk.getMEI(), 'application/xml');
    const id = e => e.getAttribute('xml:id');
    const compases = [], porId = new Map(), notaInfo = new Map();
    let cuenta = 4, unidad = 4, pentagramas = 1;
    const claves = {};
    for (const e of mei.getElementsByTagName('*')) {
      const n = e.localName;
      if (n === 'scoreDef' || n === 'staffDef' || n === 'meterSig') {
        const c = e.getAttribute('meter.count') || (n === 'meterSig' && e.getAttribute('count'));
        const u = e.getAttribute('meter.unit') || (n === 'meterSig' && e.getAttribute('unit'));
        if (c) cuenta = String(c).split('+').reduce((a, b) => a + Number(b), 0);
        if (u) unidad = Number(u);
        if (n === 'staffDef') {
          const k = Number(e.getAttribute('n')); pentagramas = Math.max(pentagramas, k);
          const clave = e.getAttribute('clef.shape') || (e.getElementsByTagName('clef')[0] && e.getElementsByTagName('clef')[0].getAttribute('shape'));
          if (clave && !claves[k]) claves[k] = clave;
        }
      } else if (n === 'measure') {
        porId.set(id(e), compases.length);
        compases.push({ id: id(e), n: e.getAttribute('n') || String(compases.length + 1), cuenta, unidad });
      } else if (n === 'note') {
        const st = e.closest('staff');
        notaInfo.set(id(e), { pent: Number(e.getAttribute('staff') || (st && st.getAttribute('n')) || 1) });
      }
    }
    // manos: los dos últimos pentagramas son el piano; con uno solo, decide la clave
    const mano = p => pentagramas === 1 ? (claves[1] === 'F' ? 'i' : 'd') : p === pentagramas - 1 ? 'd' : p === pentagramas ? 'i' : 'x';
    // ligaduras de prolongación: la nota de llegada no se vuelve a tocar
    const ligada = new Map();
    for (const t of mei.getElementsByTagName('tie')) {
      const a = (t.getAttribute('startid') || '').slice(1), b = (t.getAttribute('endid') || '').slice(1);
      if (a && b) ligada.set(b, a);
    }

    const orden = [], abiertas = new Map();
    let actual = null, fin = 0, tempo = 0;
    for (const ev of timemap) {
      fin = Math.max(fin, ev.qstamp);
      if (!tempo && ev.tempo) tempo = ev.tempo;
      for (const rid of ev.off || []) { const a = abiertas.get(rid); if (a) { a.nota.dur += ev.qstamp - a.desde; abiertas.delete(rid); } }
      if (ev.measureOn) {
        const base = porId.has(ev.measureOn) ? ev.measureOn : ev.measureOn.replace(/-rend\d+$/, '');
        actual = { c: porId.get(base), inicio: ev.qstamp, dur: 0, notas: [] };
        orden.push(actual);
      }
      for (const rid of ev.on || []) {
        const sufijo = (rid.match(/-rend\d+$/) || [''])[0];
        const base = sufijo ? rid.slice(0, -sufijo.length) : rid;
        const info = notaInfo.get(base); if (!info || !actual) continue;
        let raiz = base; while (ligada.has(raiz)) raiz = ligada.get(raiz);
        if (raiz !== base) {
          const previa = abiertas.get('#' + raiz + sufijo);
          if (previa) { previa.ids.push(base); abiertas.set(rid, { nota: previa.nota, desde: ev.qstamp }); continue; }
        }
        const v = tk.getMIDIValuesForElement(base);
        const nota = { q: ev.qstamp - actual.inicio, dur: 0, midi: v.pitch, mano: mano(info.pent), ids: [base] };
        actual.notas.push(nota);
        abiertas.set(rid, { nota, desde: ev.qstamp });
        abiertas.set('#' + raiz + sufijo, { ids: nota.ids, nota, desde: ev.qstamp });
      }
    }
    orden.forEach((o, i) => { o.dur = (i + 1 < orden.length ? orden[i + 1].inicio : fin) - o.inicio; });
    const conTempo = !!mei.querySelector('tempo[*|id][midi\\.bpm], scoreDef[midi\\.bpm]');
    return { compases, orden, pentagramas, tempo: conTempo ? Math.round(tempo) : 0 };
  }

  /* pone la partitura en la hoja y un fondo seleccionable detrás de cada compás */
  function pintar(hoja, modelo) {
    hoja.innerHTML = modelo.svgs.join('');
    const mapa = new Map();
    modelo.compases.forEach((c, i) => {
      const g = hoja.querySelector('g.measure[id="' + c.id + '"]'); if (!g) return;
      g.dataset.i = i; mapa.set(i, g);
      const lineas = CONS.$$(':scope > g.staff > path', g);
      let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
      (lineas.length ? lineas : [g]).forEach(p => { const b = p.getBBox(); x1 = Math.min(x1, b.x); y1 = Math.min(y1, b.y); x2 = Math.max(x2, b.x + b.width); y2 = Math.max(y2, b.y + b.height); });
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('class', 'fondo'); r.setAttribute('x', x1); r.setAttribute('y', y1 - 270);
      r.setAttribute('width', x2 - x1); r.setAttribute('height', y2 - y1 + 540);
      g.insertBefore(r, g.firstChild);
    });
    return mapa;
  }

  return { abrir, pintar };
})();
