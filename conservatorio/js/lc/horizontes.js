/* Lectura continua · horizontes: cómo se ve y suena lo que leerá Daniel hoy, y en 1, 3, 6, 12, 18 y 24 meses.
   Música original escrita para esta app (nada citado de Bartók ni de ningún método). Orientan; no son plazos.
   lc.HORIZONTES = [{ cuando, que, ejercicios: [ejercicio, ...] }]  (formato de ejercicio: ver nucleo.js)

   Escritura corta de una voz (se convierte aquí mismo al formato de nucleo.js):
     compases separados por «|», eventos por espacio. Evento = alturas (unidas por +) o «r» de silencio, figura y marcas.
     figuras: w redonda, h blanca, q negra, e corchea, s semicorchea, t corchea de tresillo; un punto detrás = puntillo
     marcas:  ~ se liga · ( abre fraseo · ) cierra · ! staccato · _ tenuto · > acento · :3 dedo · @mp dinámica */
(function (raiz) {
  const enNode = typeof module !== 'undefined' && module.exports;
  const lc = enNode ? require('./nucleo.js') : raiz.CONS.lc;

  const FIG = { w: 48, h: 24, q: 12, e: 6, s: 3, t: 4 };
  const ART = { '!': 'stacc', _: 'ten', '>': 'accent' };
  function evento(t) {
    const m = /^(r|[A-G][b#]*\d(?:\+[A-G][b#]*\d)*)([whqest])(\.?)(.*)$/.exec(t);
    if (!m) throw new Error('Evento mal escrito: ' + t);
    const e = { d: FIG[m[2]] * (m[3] ? 1.5 : 1) };
    if (m[1] !== 'r') e.n = m[1].split('+');
    const resto = m[4].replace(/@(mp|mf|p|f)/, (_, d) => { e.din = d; return ''; }).replace(/:([1-5])/, (_, d) => { e.dedo = Number(d); return ''; });
    for (const s of resto) {
      if (s === '~') e.lig = true;
      else if (s === '(') e.fraseo = 'ini';
      else if (s === ')') e.fraseo = 'fin';
      else if (ART[s]) e.art = ART[s];
      else throw new Error('Marca desconocida «' + s + '» en ' + t);
    }
    return e;
  }
  const voz = (pent, mano, txt) => ({ pent, mano, compases: txt.split('|').map(c => c.trim().split(/\s+/).map(evento)) });

  const DIMS = ['melodia', 'ritmo', 'sol', 'fa', 'coordinacion', 'independencia', 'armonia', 'extension', 'desplazamientos', 'densidad', 'largo', 'tecnica', 'visual'];  // las mismas de niveles.js; el tempo va aparte
  const niveles = txt => { const n = txt.split(' ').map(Number), p = {}; DIMS.forEach((d, i) => { p[d] = n[i]; }); return p; };

  const MANOS = o => { const m = new Set(o.voces.map(v => v.mano)); return m.size < 2 ? o.voces[0].mano : o.alternas ? 'alternas' : 'juntas'; };
  let cuenta = 0;
  function ej(o) {
    return {
      version: 1, semilla: 9000 + (++cuenta), titulo: o.titulo, caracter: o.caracter,
      compas: o.compas, armadura: o.armadura || 0, modo: o.modo, tempo: o.tempo, compases: o.voces[0].compases.length,
      claves: o.claves || { 1: 'G', 2: 'F' }, voces: o.voces, params: { manos: MANOS(o), niveles: niveles(o.niveles) }, habilidades: o.habilidades, razon: o.razon
    };
  }

  lc.HORIZONTES = [
    {
      cuando: 'Hoy',
      que: 'Lee cada clave por separado, con cinco notas por mano, y pasa la mirada de una a otra sin perder el pulso. Todavía no hay que juntar: se trata de no parar y de ver grupos en vez de notas.',
      ejercicios: [
        ej({
          titulo: 'Pregunta y respuesta', alternas: true, caracter: 'Tranquilo, conversado', compas: [4, 4], modo: 'mayor', tempo: 60,
          voces: [
            voz(1, 'd', 'E4q(@mf:3 F4q G4h) | rw | E4q( F4q D4h) | rw'),
            voz(2, 'i', 'rw | G3q(:1 F3q E3h) | rw | F3q( D3q C3h)')
          ],
          niveles: '2 1 1 1 1 1 1 2 1 1 1 2 2', habilidades: ['sol.centro', 'fa.centro', 'int.2', 'int.3', 'man.alternas'],
          razon: 'La izquierda contesta al revés lo que dijo la derecha: la mirada cambia de clave en cada compás.'
        }),
        ej({
          titulo: 'La izquierda canta', caracter: 'Sereno, como un cello', compas: [3, 4], modo: 'menor', tempo: 60, claves: { 1: 'F' },
          voces: [voz(1, 'i', 'A2q(@mf:5 B2q C3q | E3h D3q) | C3q( D3q B2q | A2h.)')],
          niveles: '2 2 1 2 1 1 1 2 1 1 1 2 2', habilidades: ['fa.centro', 'fa.grave', 'int.2', 'patron.escala'],
          razon: 'Clave de fa sola y con la melodía: es la que más atención pide ahora.'
        })
      ]
    },
    {
      cuando: '1 mes',
      que: 'Lee las dos claves a la vez cuando las manos dicen lo mismo, y empieza a sostener una nota mientras la otra mano sigue. Un error ya no lo detiene.',
      ejercicios: [
        ej({
          titulo: 'Juntas y luego no', caracter: 'Antiguo, a media voz', compas: [4, 4], modo: 'dorico', tempo: 60,
          voces: [
            voz(1, 'd', 'D4q(@mp:1 E4q F4h) | A4q( G4q E4h) | F4q( G4q A4q F4q | E4h D4h)'),
            voz(2, 'i', 'D3q(:5 E3q F3h) | A3q( G3q E3h) | D3w | A3h( D3h)')
          ],
          niveles: '4 1 2 2 2 2 1 2 1 1 1 2 2', habilidades: ['int.2', 'int.3', 'man.juntas', 'man.paralelo', 'man.sostenida'],
          razon: 'Dos compases al unísono dan confianza; en el tercero la izquierda se queda y hay que leer dos cosas.'
        })
      ]
    },
    {
      cuando: '3 meses',
      que: 'Una mano sostiene mientras la otra se mueve, y se turnan ese papel. Entran la negra con puntillo, una alteración escrita y una frase completa de ocho compases.',
      ejercicios: [
        ej({
          titulo: 'Tarde de lluvia', caracter: 'Cantado, con un poco de nostalgia', compas: [3, 4], modo: 'menor', tempo: 66,
          voces: [
            voz(1, 'd', 'E5q.(@mp:5 D5e C5q | B4h C5q) | A4q.( B4e D5q | B4h.) | E5q.( D5e C5q | B4q C5q D5q) | C5q( A4q B4q | A4h.)'),
            voz(2, 'i', 'A2h.:4 | G#2h A2q | D3h. | E3q( D3q B2q) | A2h. | G#2h. | A2h E3q | A2h.')
          ],
          niveles: '4 4 3 2 3 2 3 3 2 2 2 2 2', habilidades: ['rit.corchea', 'rit.puntillo', 'man.sostenida', 'man.contrario', 'alt.accidental'],
          razon: 'El ritmo con puntillo vuelve tres veces: si lo ve como un grupo, queda atención para la izquierda y su sol sostenido.'
        })
      ]
    },
    {
      cuando: '6 meses',
      que: 'Lee dos líneas distintas a la vez: arriba un motivo que cambia de sitio, abajo un bajo que camina. Ya hay armadura, corcheas, una nota ligada que se adelanta y cambios de posición.',
      ejercicios: [
        ej({
          titulo: 'El bajo que baja', caracter: 'Amable, andando', compas: [4, 4], armadura: 1, modo: 'mayor', tempo: 66,
          voces: [
            voz(1, 'd', 'D5q(@mf:4 B4e C5e D5q A4q) | B4q( G4e A4e B4h) | E5q( C5e D5e~ D5q B4q | C5q B4e A4e A4h) | D5q( B4e C5e D5q A4q) | B4q( G4e A4e B4q D5q | E5q D5e C5e A4q F#4q | G4w)'),
            voz(2, 'i', 'G3h(:1 F#3h | E3h D3h | C3h B2h | A2h D3q F#3q) | G3h( F#3h | E3h D3h | C3h D3h | B2q D3q G2h)')
          ],
          niveles: '4 5 3 2 4 4 2 4 3 4 2 2 2', habilidades: ['rit.corchea', 'rit.ligadura', 'patron.escala', 'alt.armadura', 'pos.cambio', 'man.ritmos'],
          razon: 'El bajo baja por grados y el motivo se repite más abajo: dos patrones, no treinta notas.'
        })
      ]
    },
    {
      cuando: '12 meses',
      que: 'Dos mundos que piden ojos distintos: dos voces independientes que se imitan y se retrasan, y una melodía con acompañamiento de vals que se lee por acordes. Puede con ocho compases sin parar y con una pieza sencilla que nunca oyó.',
      ejercicios: [
        ej({
          titulo: 'Dos que se persiguen', caracter: 'Con calma, las dos voces igual de vivas', compas: [4, 4], armadura: -1, modo: 'menor', tempo: 60,
          voces: [
            voz(1, 'd', 'A4q(@mf D5e E5e F5q D5q) | C#5q( D5q A4e Bb4e A4q) | C5q( F5e G5e A5q F5q) | E5q.( D5e C#5h) | D5h(~ D5q C5q~ | C5q Bb4q~ Bb4q A4q~ | A4q G4q F4q E4e C#4e | D4w)'),
            voz(2, 'i', 'rw | A2q( D3e E3e F3q D3q) | E3q( F3q D3e Bb2e G2q) | A2h( A3q G3q) | F3e( G3e A3e F3e E3h) | D3e( E3e F3e D3e C3h) | Bb2e( C3e D3e Bb2e A2h) | D3e( F3e A3e F3e D3h)')
          ],
          niveles: '4 5 4 2 5 6 3 5 3 4 2 2 3', habilidades: ['rit.corchea', 'rit.ligadura', 'rit.puntillo', 'man.ritmos', 'man.sostenida', 'alt.accidental'],
          razon: 'La izquierda repite la entrada de la derecha. Desde el compás 5 arriba se retiene y abajo camina: así empieza la lectura para Bach.'
        }),
        ej({
          titulo: 'Vals de la ventana', caracter: 'Vals lento, con balanceo', compas: [3, 4], armadura: 1, modo: 'menor', tempo: 84,
          voces: [
            voz(1, 'd', 'G5h(@mp F#5e E5e | F#5h B4q) | B4q( D5q G5q | E5h.) | A5h(@mf G5e F#5e | G5q E5q B4q) | C5h(@mp B4e A4e | G4h.)'),
            voz(2, 'i', 'E3q_ G3+B3q! G3+B3q! | D#3q_ F#3+B3q! F#3+B3q! | D3q_ G3+B3q! G3+B3q! | C#3q_ E3+A3q! E3+A3q! | C3q_ E3+A3q! E3+A3q! | B2q_ E3+G3q! E3+G3q! | B2q_ D#3+A3q! D#3+A3q! | E3q_ G3+B3h')
          ],
          niveles: '4 3 4 2 3 3 4 5 4 2 2 4 3', habilidades: ['arm.intervalo', 'man.juntas', 'pos.cambio', 'alt.accidental', 'int.salto'],
          razon: 'El bajo baja por semitonos (mi, re sostenido, re, do sostenido, do, si): si lo descubre antes de empezar, la mano ya sabe adónde va.'
        })
      ]
    },
    {
      cuando: '18 meses',
      que: 'Lee la síncopa que ya siente: el bambuco en 3/4, con el primer tiempo callado abajo y el acento adelantado arriba. Y lee tres voces, dos de ellas en la misma mano.',
      ejercicios: [
        ej({
          titulo: 'Camino del solar', caracter: 'Bambuco, cantado y sin correr', compas: [3, 4], modo: 'menor', tempo: 92,
          voces: [
            voz(1, 'd', 're@mf E4e( A4e C5q> B4e) | re G#4e( B4e D5q> C5e) | re C5e( E5e A5q> G5e | F5e E5e D5h) | re D5e( F5e A5q> F5e | E5e D5e C5q A4q) | re G#4e( B4e D5e> B4e A4e~ | A4h.)'),
            voz(2, 'i', 'rq A2q! E3q_ | rq B2q! E3q_ | rq C3q! A2q_ | rq D3q! F3q_ | rq D3q! A2q_ | rq E3q! C3q_ | rq E3q! G#2q_ | rq C3q! A2q_')
          ],
          niveles: '4 10 4 2 5 5 3 5 4 3 2 5 2', habilidades: ['rit.silencio', 'rit.sincopa', 'rit.ligadura', 'rit.corchea', 'man.ritmos', 'alt.accidental'],
          razon: 'Aquí el oído ayuda y engaña: hay que comprobar que la síncopa se leyó y no que se adivinó. La última nota se adelanta y cruza la barra.'
        }),
        ej({
          titulo: 'Coral para tres', caracter: 'Sostenido, como un coro pequeño', compas: [4, 4], armadura: -2, modo: 'mayor', tempo: 56,
          voces: [
            voz(1, 'd', 'D5q.(@mp Eb5e F5h | D5w) | Bb4q.( C5e D5h | C5w) | D5q.(@mf Eb5e F5h | Eb5q D5q C5h | Bb4h A4h | Bb4w)'),
            voz(1, 'd', 'Bb4h C5h | Bb4h A4q F4q | G4h F4h | G4q Bb4q~ Bb4q A4q | Bb4h D5h | Bb4h G4h | F4h F4q Eb4q | D4w'),
            voz(2, 'i', 'Bb3h A3h | G3h F3h | Eb3h D3h | Eb3h F3h | Bb3h Ab3h | G3h Eb3h | F3h F2h | Bb2w')
          ],
          niveles: '3 5 3 3 4 9 5 6 3 3 2 9 2', habilidades: ['poli.dos-voces', 'man.sostenida', 'alt.armadura', 'rit.ligadura', 'rit.puntillo'],
          razon: 'Se lee el bajo y la melodía, y la voz de en medio se encuentra por distancia. En el compás 4 se retrasa: hay que sostenerla con el dedo.'
        })
      ]
    },
    {
      cuando: '24 meses',
      que: 'Lee semicorcheas por grupos en dos voces que se reparten el mismo motivo, camino de las Invenciones. Y lee una balada de jazz escrita: séptimas, cromatismos y acordes que caen fuera del tiempo.',
      ejercicios: [
        ej({
          titulo: 'Pequeña invención', caracter: 'Claro y animado, sin prisa', compas: [4, 4], armadura: 1, modo: 'mayor', tempo: 60,
          voces: [
            voz(1, 'd', 'G5e@mf D5s C5s B4e G4e A4s B4s C5s A4s D5q | B4q D5e G5e F#5q. E5e | D5e A4s G4s F#4e D4e E4s F#4s G4s E4s A4q | G4q B4e E5e D#5q. F#5e | E5e C5s B4s A4e B4e C5h | D5e B4s A4s G4e A4e B4h | C5e A4s G4s F#4e A4e G4s A4s B4s G4s A4e F#4e | G4w'),
            voz(2, 'i', 'rw | G3e D3s C3s B2e G2e A2s B2s C3s A2s D3q | F#3q D3q C#3q D3q | E3e B2s A2s G2e E2e F#2s G2s A2s F#2s B2q | C3q A2q A3e F#3s E3s D3e A2e | B2q G2q G3e E3s D3s C3e G2e | C3q D3e C3e B2q D3q | G3e D3s C3s B2e D3e G2h')
          ],
          niveles: '6 8 3 3 6 7 8 6 5 7 2 1 1', habilidades: ['rit.semicorchea', 'patron.escala', 'alt.accidental', 'man.ritmos', 'pos.cambio', 'int.grande'],
          razon: 'Un solo motivo, en sol, en re y en mi menor, y luego partido en pedazos entre las manos. Quien lo reconoce lee la mitad.'
        }),
        ej({
          titulo: 'Balada de medianoche', caracter: 'Balada de jazz, corcheas con un poco de swing', compas: [4, 4], armadura: -1, modo: 'mayor', tempo: 66,
          voces: [
            voz(1, 'd', 're@mp D5e( F5e D5e Bb4q A4e Bb4e | A4q. G4e~ G4h) | re C5e( E5e C5e A4q G4e A4e | Eb5q. D5e~ D5h) | re@mf Bb4e( D5e F5e A5q G5e F5e | E5e Db5e Bb4e G4e~ G4q Ab4q | A4q. C5e~ C5e Bb4e Ab4e F4e | G4q.@p A4e~ A4h)'),
            voz(2, 'i', 'G2+F3q. F3+Bb3e~ F3+Bb3h | C3q. E3+Bb3e~ E3+Bb3h | F2+E3q. E3+A3e~ E3+A3h | D3q. F#3+C4e~ F#3+C4h | G2+F3h F3+Bb3h | C3h E3+Bb3h | F2+E3h Bb2+Ab3h | F2+C3w')
          ],
          niveles: '7 6 4 3 4 4 9 5 4 4 2 2 3', habilidades: ['rit.sincopa', 'rit.ligadura', 'rit.silencio', 'arm.intervalo', 'alt.accidental', 'alt.armadura'],
          razon: 'Dos, cinco, uno en fa, con dominantes alteradas. Lo sabe tocar de oído; aquí lo lee, y la mano izquierda se lee como forma de acorde.'
        })
      ]
    }
  ];

  if (enNode) module.exports = lc.HORIZONTES;
})(typeof window !== 'undefined' ? window : globalThis);
