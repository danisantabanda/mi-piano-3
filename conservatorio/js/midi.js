/* Teclado MIDI (Web MIDI) y, solo para probar, el teclado del computador. */
CONS.midi = (function () {
  const oyentes = new Set();
  let acceso = null, elegido = null, error = '';
  const TECLAS = { KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11, KeyK: 12, KeyO: 13, KeyL: 14, KeyP: 15, Semicolon: 16 };
  let octava = 60; const bajadas = new Map();

  function emitir(ev) {
    if (CONS.$('#midi-suena').checked) { if (ev.tipo === 'on') CONS.audio.teclaAbajo(ev.midi, ev.vel); else CONS.audio.teclaArriba(ev.midi); }
    oyentes.forEach(f => f(ev));
  }
  function mensaje(m) {
    const [st, n, v] = m.data, tipo = st & 0xf0, t = m.timeStamp || performance.now();
    if (tipo === 0x90 && v > 0) emitir({ tipo: 'on', midi: n, vel: v, t });
    else if (tipo === 0x80 || (tipo === 0x90 && v === 0)) emitir({ tipo: 'off', midi: n, t });
  }
  const entradas = () => acceso ? [...acceso.inputs.values()].filter(i => i.state !== 'disconnected') : [];
  const hayMidi = () => entradas().length > 0;

  function conectar() {
    const lista = entradas(), sel = CONS.$('#midi-dispositivo');
    if (acceso) acceso.inputs.forEach(i => { i.onmidimessage = null; });
    const actual = lista.find(i => i.id === elegido) || lista.find(i => i.name === elegido) || lista[0];
    if (actual) actual.onmidimessage = mensaje;
    sel.textContent = '';
    if (!lista.length) sel.append(CONS.h('option', {}, 'Sin teclado MIDI'));
    lista.forEach(i => sel.append(CONS.h('option', { value: i.id, selected: i === actual }, i.name || 'Teclado MIDI')));
    sel.disabled = !lista.length;
    CONS.$('#midi-punto').className = actual ? 'on' : '';
    const aviso = CONS.$('#midi-aviso');
    aviso.hidden = !!actual;
    aviso.textContent = (error || 'No hay ningún teclado MIDI conectado.') + ' Conéctalo y se reconoce solo. Para probar (no para estudiar) sirve el teclado del computador: A S D F G H J K son DO a DO; W E T Y U las negras; Z y X cambian de octava.';
  }

  async function iniciar() {
    elegido = await CONS.bd.ajuste('midi', null);
    CONS.$('#midi-suena').checked = await CONS.bd.ajuste('midiSuena', true);
    CONS.$('#midi-suena').addEventListener('change', e => CONS.bd.ponerAjuste('midiSuena', e.target.checked));
    CONS.$('#midi-dispositivo').addEventListener('change', e => { elegido = e.target.value; CONS.bd.ponerAjuste('midi', elegido); conectar(); });
    document.addEventListener('keydown', tecla); document.addEventListener('keyup', tecla);
    conectar();
    if (!navigator.requestMIDIAccess) { error = 'Este navegador no tiene Web MIDI (usa Chrome).'; conectar(); return; }
    navigator.requestMIDIAccess().then(a => { acceso = a; a.onstatechange = conectar; conectar(); },
      () => { error = 'Chrome no dio permiso para usar MIDI (revísalo en el candado de la barra de direcciones).'; conectar(); });
  }

  function tecla(e) {
    if (hayMidi() || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const abajo = e.type === 'keydown';
    if (abajo && !e.repeat && (e.code === 'KeyZ' || e.code === 'KeyX')) { octava = Math.max(24, Math.min(96, octava + (e.code === 'KeyZ' ? -12 : 12))); CONS.avisar('Teclado del computador: desde DO' + (octava / 12 - 1)); return; }
    if (!(e.code in TECLAS)) return;
    e.preventDefault();
    if (abajo) { if (e.repeat) return; const n = octava + TECLAS[e.code]; bajadas.set(e.code, n); emitir({ tipo: 'on', midi: n, vel: 80, t: performance.now() }); }
    else if (bajadas.has(e.code)) { emitir({ tipo: 'off', midi: bajadas.get(e.code), t: performance.now() }); bajadas.delete(e.code); }
  }

  return { iniciar, hayMidi, escuchar(f) { oyentes.add(f); return () => oyentes.delete(f); } };
})();
