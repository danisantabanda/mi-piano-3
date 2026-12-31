/* Bartók acompaña las piezas de Mikrokosmos en el Estudio: una o dos preguntas antes y, al terminar, una frase o ninguna.
   Nunca habla mientras Daniel toca. Cada frase exige un hecho: de la partitura (forma) o de las pasadas guardadas (despues). */
CONS.bartok = (function () {
  const h = CONS.h, es = obra => /mikrokosmos/i.test([obra.nombre, obra.nombreArchivo].join(' '));

  /* ---------- la partitura: qué se puede decir de ella sin mentir ---------- */
  function forma(modelo) {
    const manos = { d: [], i: [] }, compases = { d: [], i: [] };
    let q = 0;
    modelo.orden.forEach(o => {
      ['d', 'i'].forEach(m => {
        const suyas = o.notas.filter(n => n.mano === m).sort((a, b) => a.q - b.q || a.midi - b.midi);
        suyas.forEach(n => manos[m].push({ q: q + n.q, dur: n.dur, midi: n.midi, c: o.c }));
        if (!compases[m].some(x => x.c === o.c)) compases[m].push({ c: o.c, notas: suyas });
      });
      q += o.dur;
    });
    const { d, i } = manos, cerca = (a, b) => Math.abs(a - b) < .01;
    const iguales = (a, b) => cerca(a.q, b.q) && cerca(a.dur, b.dur);
    // al unísono: el mismo ritmo y la misma melodía, a una distancia fija de octavas
    const lejos = d.length && i.length ? d[0].midi - i[0].midi : 0;
    let juntas = 0;
    if (lejos && lejos % 12 === 0) while (juntas < Math.min(d.length, i.length) && iguales(d[juntas], i[juntas]) && d[juntas].midi - i[juntas].midi === lejos) juntas++;
    const unisono = juntas > 3 && juntas === d.length && juntas === i.length;
    const separan = !unisono && juntas > 3 && d[juntas] && i[juntas] && d[juntas].c > d[0].c;
    // una sigue a la otra: entra después con el mismo ritmo y el mismo dibujo
    const dibujo = v => v.slice(0, 6).map((n, k) => [Math.round((n.q - v[0].q) * 100), k ? Math.sign(n.midi - v[k - 1].midi) : 0].join()).join(' ');
    const sigue = d.length > 5 && i.length > 5 && !cerca(d[0].q, i[0].q) && dibujo(d) === dibujo(i);
    // se repite: dos compases de la misma mano con las mismas notas y el mismo ritmo
    const repite = ['d', 'i'].some(m => {
      const vistos = new Set();
      return compases[m].some(c => {
        if (c.notas.length < 2) return false;
        const k = c.notas.map(n => [n.q, n.dur, n.midi].join()).join(' ');
        return vistos.has(k) || !vistos.add(k);
      });
    });
    return { unisono, separan: !!separan, sigue, repite };
  }

  /* ---------- las pasadas ---------- */
  const dia = i => CONS.hoy(new Date(i.fecha));
  const limpia = i => i.completo && !i.mal && i.bien > 0 && !(i.modo === 'tempo' && (i.paradas || fueraDeRitmo(i)));
  const fueraDeRitmo = i => i.modo === 'tempo' && i.bien > 0 && i.porCompas.reduce((s, c) => s + c.ritmoMal, 0) / i.bien > .2;

  /* suyas: pasadas de esta obra; todas: las de cualquier pieza de Mikrokosmos */
  function antes({ suyas, todas, forma: f, ahora = new Date() }) {
    if (!todas.length) return ['bk-empezar', 'bk-mira'];
    const ultima = suyas.length ? suyas[suyas.length - 1] : null;
    if (ultima && ahora - new Date(ultima.fecha) > 2 * 864e5) return ['bk-dias'];
    const ruedas = [
      f.repite ? ['bk-mira', 'bk-repite'] : ['bk-mira', 'bk-frases'],
      f.unisono ? ['bk-unisono'] : f.separan ? ['bk-separan'] : f.sigue ? ['bk-sigue'] : null,
      ['bk-alta', 'bk-descansa'],
      f.repite ? ['bk-repite', 'bk-cambia'] : null,
      f.repite ? ['bk-frases'] : null,
      ['bk-dentro']
    ].filter(Boolean);
    return ruedas[suyas.length % ruedas.length];
  }

  /* suyas incluye la pasada que acaba de terminar, de última. Devuelve {id, compas} o null */
  function despues({ suyas, todo }) {
    const p = suyas[suyas.length - 1], total = p.bien + p.mal, hoy = suyas.filter(i => dia(i) === dia(p));
    if (!p.completo || !total) return null;
    if (limpia(p)) {
      const entera = p.modo === 'tempo' && p.mano === 'a' && todo;
      if (entera && suyas.some(i => i !== p && dia(i) !== dia(p) && i.modo === 'tempo' && i.mano === 'a' && i.compases === p.compases && limpia(i))) return { id: 'bk-ya' };
      const id = ['bk-bien', 'bk-cantar', 'bk-sinmirar', 'bk-leyendo'][hoy.filter(limpia).length - 1];
      return id ? { id } : null;
    }
    if (p.mal) {
      const peor = p.porCompas.slice().sort((a, b) => b.mal - a.mal)[0];
      const flojas = hoy.slice(-3);
      if (flojas.length === 3 && flojas.every(i => i.completo && i.mal / (i.bien + i.mal) > .25)) return { id: 'bk-vuelve' };
      if (p.porCompas.length > 1 && peor.mal > 1 && peor.mal / p.mal >= .6) return { id: 'bk-pedazo', compas: peor.n };
      if (p.modo === 'tempo' && p.mal / total > .25) return { id: 'bk-despacio' };
      return null;
    }
    return fueraDeRitmo(p) ? { id: 'bk-largo' } : null;
  }

  /* ---------- en la pantalla ---------- */
  async function sentar(obra) {
    const maestros = CONS.maestros(), dichas = new Set();
    let voz = await CONS.bd.ajuste('vozMaestros', true), espera = null, vivo = true;
    const cara = h('div', { class: 'at-cara', 'data-quien': 'bartok', role: 'img', 'aria-label': 'Béla Bartók' });
    const texto = h('p', { id: 'bartok-dice', 'aria-live': 'polite' });
    const boton = h('button', { id: 'bartok-voz', class: 'chico fantasma', onclick: () => { voz = !voz; CONS.bd.ponerAjuste('vozMaestros', voz); if (!voz) callar(); rotulo(); } });
    const rotulo = () => { boton.textContent = voz ? 'Voz encendida' : 'Voz apagada'; boton.setAttribute('aria-pressed', String(voz)); };
    rotulo();
    const elem = h('section', { id: 'bartok' }, cara, h('div', {}, texto, boton));

    function callar() { clearTimeout(espera); maestros.callar(); }
    function decir(ids, { compas, hablar = true, pausa = 0 } = {}) {
      callar(); if (!vivo) return;
      texto.textContent = ids.map(id => CONS.FRASES[id]).join(' ') + (compas ? ' Compás ' + compas + '.' : '');
      elem.dataset.frases = ids.join(' ');
      // sin un clic previo el navegador no deja sonar: queda escrito
      if (voz && hablar && navigator.userActivation.hasBeenActive) espera = setTimeout(() => maestros.decir(ids, cara), pausa);
    }
    const pasadas = async () => (await CONS.bd.todos('intentos')).sort((a, b) => a.fecha < b.fecha ? -1 : 1);
    const quitar = CONS.midi.escuchar(ev => { if (ev.tipo === 'on') callar(); }); // si toca, él se calla

    return {
      elem, callar,
      async llegar(modelo) {
        const obras = new Set((await CONS.bd.todos('obras')).filter(es).map(o => o.id));
        const todas = (await pasadas()).filter(i => obras.has(i.obraId));
        decir(antes({ todas, suyas: todas.filter(i => i.obraId === obra.id), forma: forma(modelo) }));
      },
      /* al elegir una mano o un pedazo; cada cosa, una vez por visita */
      eligio(id) { if (dichas.has(id)) return; dichas.add(id); decir([id]); },
      /* si va a repetir, la frase queda solo escrita: la voz no alcanza a caber */
      async termino({ todo, repite }) {
        const f = despues({ suyas: (await pasadas()).filter(i => i.obraId === obra.id), todo });
        if (f) decir([f.id], { compas: f.compas, hablar: !repite, pausa: 700 });
        else { callar(); texto.textContent = ''; elem.dataset.frases = ''; }
      },
      cerrar() { vivo = false; callar(); quitar(); maestros.cerrar(); }
    };
  }
  return { es, forma, antes, despues, sentar };
})();
