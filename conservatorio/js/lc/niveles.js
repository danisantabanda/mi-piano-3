/* Lectura continua · niveles: qué permite cada nivel de cada dimensión y qué exige cada habilidad (foco).
   Las 13 dimensiones son topes independientes. El tempo va aparte. */
(function (raiz) {
  if (typeof module !== 'undefined' && module.exports) require('./nucleo.js');
  const lc = raiz.CONS.lc;
  const VERSION = '1.0.0'; // sube cuando cambie cualquier regla que altere lo generado
  const DIMENSIONES = ['melodia', 'ritmo', 'sol', 'fa', 'coordinacion', 'independencia', 'armonia', 'extension', 'desplazamientos', 'densidad', 'largo', 'tecnica', 'visual'];
  const luego = (hechos, porHacer) => ({ max: hechos.length, texto: hechos.concat(porHacer.map(t => 'Aún no: ' + t)) });
  const NIVELES = {
    melodia: luego(['Notas repetidas y grados conjuntos', 'Se añaden terceras', 'Se añaden cuartas', 'Se añaden quintas', 'Se añaden sextas', 'Se añaden séptimas y octavas'],
      ['cromatismo melódico', 'melodía con saltos compuestos', 'línea por cuartas y tritonos', 'línea atonal']),
    ritmo: luego(['Negras y blancas (y la figura que llena el compás); 4/4, 3/4 y 2/4', 'Silencios de negra y blanca con puntillo', 'Corcheas en pares', 'Negra con puntillo y corchea', 'Ligaduras y silencios de corchea (contratiempo)', 'Síncopa', 'Compás compuesto: 6/8', 'Semicorcheas y corchea con puntillo', 'Tresillos de corchea'],
      ['hemiola y bambuco (3/4 contra 6/8), swing']),
    sol: luego(['Do4 a sol4', 'Do4 a do5', 'Do4 a sol5', 'La3 a la5', 'Sol3 a do6', 'Fa3 a mi6'], ['octava alta', 'cambio de clave', 'extremos con 8va', 'todo el registro']),
    fa: luego(['Do3 a sol3', 'Sol2 a do4', 'Mi2 a re4', 'Do2 a mi4', 'La1 a sol4', 'Fa1 a la4'], ['octava baja', 'cambio de clave', 'extremos con 8vb', 'todo el registro']),
    coordinacion: luego(['Por turnos, o una mano sostiene una nota mientras la otra toca', 'Los ataques de las dos manos coinciden: paralelo, o bajo que cae con la melodía', 'Movimiento contrario; acompañamiento a tiempo', 'Una mano toca en los huecos de la otra; ataques fuera del tiempo; relevo compás a compás', 'Las dos manos se mueven con ritmo propio'],
      ['relevo dentro del pulso', 'manos cruzadas', 'dos contra tres', 'tres contra cuatro', 'polirritmia libre']),
    independencia: luego(['Mismo ritmo, o una mano con una nota por compás', 'Bajo lento propio (hasta dos ataques por compás)', 'Acompañamiento regular en negras o más largo', 'Acompañamiento en corcheas (bajo de Alberti, arpegio); la melodía puede cambiar de mano', 'Imitación entre las manos', 'Dos voces con ritmo y dirección propios'],
      ['canon estricto', 'dos voces con articulación opuesta', 'tres voces', 'invención completa']),
    armonia: luego(['Solo teclas blancas: do mayor, y centros en re, la y sol', 'Armadura de una alteración', 'Menor con sensible, modos y alteraciones accidentales', 'Armadura de dos alteraciones; dos notas a la vez en una mano', 'Armadura de tres alteraciones; acordes de tres notas', 'Dominante con séptima (forma cerrada)'],
      ['dominantes secundarias', 'modulación', 'acordes de jazz', 'politonalidad']),
    extension: luego(['Tres notas por posición', 'Cinco notas (mano quieta)', 'Seis notas', 'Siete notas', 'Una octava'], ['novena', 'décima arpegiada', 'dos octavas', 'arpegio extendido', 'todo el teclado']),
    desplazamientos: luego(['La mano no se mueve de su posición', 'Un cambio pequeño (hasta una tercera) entre frases', 'Varios cambios, hasta una quinta', 'Cambios cada dos compases, hasta una octava'], ['cambio en mitad del compás', 'saltos del bajo de stride', 'cruce sobre la otra mano', 'saltos de dos octavas', 'desplazamiento continuo', 'libre']),
    densidad: luego(['Hasta un ataque por negra', 'Hasta 5 ataques por compás de 4/4', 'Hasta 6 por 4/4', 'Hasta 8 por 4/4', 'Hasta 10 por 4/4', 'Hasta 12 por 4/4', 'Hasta 16 por 4/4'], ['tresillos de semicorchea', 'fusas', 'libre']),
    largo: luego(['4 compases', '6 u 8 compases', '12 compases', '16 compases', '24 compases'], ['32', '40', '48', '64', 'pieza completa']),
    tecnica: luego(['Sin articulación escrita', 'Ligaduras de expresión', 'Picado', 'Acento y tenuto', 'Articulación distinta en cada mano'], ['notas dobles ligadas', 'trino y mordente', 'pedal', 'voces dentro de una mano', 'libre']),
    visual: luego(['Página limpia, con el dedo de cada posición', 'Un matiz al comienzo; solo el dedo inicial', 'Sin dedos; matices por frase', 'Matices cada dos compases'], ['reguladores', 'cambios de tempo', 'enarmonías', 'tres pentagramas', 'manuscrito', 'libre'])
  };
  /* límites en números; índice = nivel */
  const dia = s => lc.leerNota(s).dia;
  const zona = l => [null].concat(l.map(p => p.split(' ').map(dia)));
  const LIM = {
    salto: [0, 1, 2, 3, 4, 5, 7],
    sol: zona(['C4 G4', 'C4 C5', 'C4 G5', 'A3 A5', 'G3 C6', 'F3 E6']),
    fa: zona(['C3 G3', 'G2 C4', 'E2 D4', 'C2 E4', 'A1 G4', 'F1 A4']),
    ventana: [0, 3, 5, 6, 7, 8],
    densidad: [0, 1, 1.25, 1.5, 2, 2.5, 3, 4],
    alteraciones: [0, 0, 1, 1, 2, 3, 3],
    largos: [null, [4], [6, 8, 8], [12], [16], [24]],
    cambio: [0, 0, 2, 4, 7],
    cambios: (nivel, compases) => [0, 0, Math.ceil(compases / 8), Math.ceil(compases / 2), compases][nivel]
  };
  /* franjas de cada pentagrama para los focos de altura: [desde, hasta] en índice diatónico (las mismas de habilidades.js) */
  const ZONAS = { 'sol.bajo': [0, dia('B3')], 'sol.centro': [dia('C4'), dia('G5')], 'sol.alto': [dia('A5'), 99], 'fa.grave': [0, dia('B2')], 'fa.centro': [dia('C3'), dia('B3')], 'fa.agudo': [dia('C4'), 99] };
  /* nivel mínimo que necesita cada foco para poder aparecer. Si la petición trae menos, SOLO esas dimensiones suben hasta aquí. */
  const FOCOS = {
    'int.repetida': {}, 'int.2': {}, 'int.3': { melodia: 2, extension: 2 }, 'int.salto': { melodia: 3, extension: 2 }, 'int.grande': { melodia: 5, extension: 4, sol: 2, fa: 2 },
    'patron.escala': { extension: 2 }, 'patron.secuencia': { extension: 2 },
    'sol.centro': {}, 'sol.bajo': { sol: 4 }, 'sol.alto': { sol: 5 }, 'fa.centro': {}, 'fa.grave': { fa: 2 }, 'fa.agudo': { fa: 4 },
    'alt.armadura': { armonia: 2, extension: 2, sol: 2, fa: 2 }, 'alt.accidental': { armonia: 3, extension: 2 }, 'pos.cambio': { desplazamientos: 3, sol: 2, fa: 2 },
    'rit.basico': {}, 'rit.silencio': { ritmo: 2 }, 'rit.corchea': { ritmo: 3, densidad: 2 }, 'rit.puntillo': { ritmo: 4 }, 'rit.ligadura': { ritmo: 5 }, 'rit.sincopa': { ritmo: 6 },
    'rit.semicorchea': { ritmo: 8, densidad: 3 }, 'rit.tresillo': { ritmo: 9, densidad: 3 }, 'rit.compuesto': { ritmo: 7, densidad: 3 },
    'man.alternas': {}, 'man.juntas': { coordinacion: 2 }, 'man.paralelo': { coordinacion: 2 }, 'man.contrario': { coordinacion: 3 }, 'man.sostenida': {}, 'man.ritmos': { coordinacion: 3, independencia: 3 },
    'arm.intervalo': { armonia: 4, extension: 2 }, 'arm.acorde': { armonia: 5, extension: 3, sol: 2, fa: 2 }, 'poli.dos-voces': { independencia: 6, extension: 5, sol: 2, fa: 2 } // dos voces dentro de una mano: una sostiene, la otra canta
  };
  const partirFoco = foco => { if (!foco) return { id: null, mano: null }; const [id, s] = String(foco).split('@'); return { id, mano: s === 'sol' || /^sol\./.test(id) ? 'd' : s === 'fa' || /^fa\./.test(id) ? 'i' : null }; };

  /* La petición tal como se cumple: niveles acotados a lo implementado, subidos solo donde el foco lo exige, y manos compatibles con el foco. */
  function efectiva(p = {}) {
    const { id, mano } = partirFoco(p.foco);
    if (id && !FOCOS[id]) throw new Error('Foco desconocido: ' + p.foco);
    let manos = p.manos || 'd';
    if (!['d', 'i', 'alternas', 'juntas'].includes(manos)) throw new Error('Manos desconocidas: ' + p.manos);
    if (mano && (manos === 'd' || manos === 'i')) manos = mano;
    if (id === 'man.alternas') manos = 'alternas';
    else if (/^man\./.test(id || '')) manos = 'juntas';
    else if (id === 'poli.dos-voces' && manos === 'alternas') manos = mano || 'd';
    const n = {}, exige = Object.assign({}, FOCOS[id]);
    if (id === 'arm.acorde' && manos !== 'juntas') Object.assign(exige, { extension: 5, sol: 2, fa: 2 });
    if (id === 'fa.agudo' && manos === 'juntas') exige.sol = 3; // que la derecha quepa encima
    DIMENSIONES.forEach(d => { n[d] = Math.max(exige[d] || 1, Math.min(NIVELES[d].max, Math.max(1, Math.round(Number((p.niveles || {})[d]) || 1)))); });
    return { niveles: n, manos, foco: id, focoMano: mano };
  }
  const CARACTERES = ['cantable', 'danza', 'pregunta-respuesta', 'marcha', 'vals', 'ritmico', 'modal', 'contrapunto'];
  Object.assign(lc, { CARACTERES, VERSION, DIMENSIONES, NIVELES, LIMITES: LIM, ZONAS, FOCOS, partirFoco, efectiva });
  if (typeof module !== 'undefined' && module.exports) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
