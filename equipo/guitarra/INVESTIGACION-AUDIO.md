# Mi Guitarra · Investigación de audio

Fecha: 2026-12-26. Código: `oido.js` (window.Oido). Pruebas: `node probar-oido.js [sr] [semilla]`.

**Advertencia.** Todos los números son de señales sintéticas hechas en el computador. Nada se ha probado con guitarra, niño, sala, tableta ni interfaz reales. La "confianza" de la tabla es un juicio de ingeniería, no una medición en real.

## 1. Actividad → método → confianza → modo

| Actividad | Método | Confianza | Modo |
|---|---|---|---|
| Afinar una cuerda al aire (se sabe cuál) | YIN + 2.ª pasada con paso bajo | Alta, sala en silencio | **Comprobado** (el adulto gira la clavija) |
| Tocar la nota o cuerda pedida (una sola) | YIN, mediana de tramos, caída de volumen | Media-alta. Comprueba la altura, **no la cuerda física ni el dedo** | **Comprobado**; si "no_seguro", otra vez o el adulto |
| Contar golpes / seguir el pulso | Flujo espectral | Media. Falla con toques muy suaves; la voz también dispara | **Comprobado con reservas**: audífonos y sin cantar |
| Ritmo "a tiempo" | Ataques menos latencia calibrada | Media-baja sin calibrar cada aparato | Orientativo (estrellas), nunca "mal" |
| Acorde La / Mi / Mim | Chroma contra posiciones abiertas | Media-baja. Mim es el más dudoso | **Comprobado solo el "sí"**; un "no" o "?" lo confirma el adulto |
| Que suenen limpias todas las cuerdas del acorde | Arpegiar y verificar una por una | Media (no implementado como función) | Con reservas |
| Dirección del rasgueo (abajo/arriba) | No implementado | Baja con micrófono | **Lo confirma el adulto** |
| Postura, dedos, púa, mano derecha | El audio no lo ve | Nula | **Lo confirma el adulto** |
| Acorde y voz a la vez; dos guitarras; hermano hablando | Sin separación de fuentes | Nula a baja | **Lo confirma el adulto** |

Regla para la app: el micrófono puede **premiar**, no debe **castigar**. "no_seguro" nunca se muestra al niño como error.

## 2. Qué dicen las fuentes

**f0.** YIN (de Cheveigné y Kawahara, 2002) y MPM (McLeod) son los métodos clásicos en el dominio del tiempo, suficientes para una cuerda sola. CREPE es una red neuronal (MIT, entrada a 16 kHz): más pesada y con modelo que descargar; no se justifica aquí. Se escribió YIN propio, sin dependencias. No revisé patentes.

**Acordes.** Chroma más plantillas es el método sencillo conocido. Basic Pitch (Spotify, Apache-2.0) transcribe polifonía en el navegador, pero exige TensorFlow.js y modelo, remuestrea a 22 050 Hz y su repositorio no promete tiempo real; candidato a evaluar después, con grabaciones reales.

**Dirección del rasgueo.** Un trabajo de 2025 (CRNN, tres guitarristas) obtiene con micrófono F1 de alrededor de 85 % para abajo y 77-81 % para arriba en su mejor combinación (no pude leer los encabezados de la tabla; la asignación de columnas es mi lectura). Necesita red entrenada y datos; no eran niños. Por eso no se hace.

### Licencias

| Pieza | Licencia | ¿Usable? |
|---|---|---|
| `oido.js` | propio, sin dependencias | Sí |
| pitchy (MPM) | 0BSD; desde v4 solo módulo ES | Sí, no hace falta |
| CREPE | MIT | Sí, pesado |
| basic-pitch-ts | Apache-2.0 (la página menciona GPL sin explicarlo: revisar antes) | Con revisión |
| Essentia / Essentia.js | **AGPL-3.0** (modelos CC BY-NC-SA) | **No** |
| aubio | **GPL** | **No** |

## 3. Separar la guitarra de la voz y del acompañamiento

- Pedir `echoCancellation`, `noiseSuppression` y `autoGainControl` en `false`: están pensados para voz y deforman o bajan una guitarra. `oido.js` los pide, aplica `applyConstraints` (en Safari hizo falta para el eco) y devuelve en `avisos` lo que el navegador no respetó.
- **Audífonos con cable** si hay acompañamiento. Es la única separación fiable. Bluetooth no: añade latencia y el micrófono del auricular cambia a calidad de llamada.
- Sin audífonos: el acompañamiento calla mientras se escucha al niño (turnos "yo toco, tú repites"). La cancelación de eco (`{eco:true}`) es el último recurso.
- Voz: no se separa. Pedir "sin cantar" en las actividades comprobadas.
- Interfaz de audio: la mejor señal (cable o micrófono cercano). Falta un selector de entrada (`deviceId`), no incluido.

## 4. iPad / iOS Safari y latencia

- Llamar `Oido.abrir()` desde un toque; exige https o localhost.
- Al abrir el micrófono, iOS puede bajar o degradar el audio que la página reproduce (WebKit 236219 y 311451, abiertos). `navigator.audioSession.type='play-and-record'` ayuda a veces; `oido.js` lo intenta.
- iOS 27.0/27.0.1: chasquidos al reproducir con el micrófono abierto y eco **activado** (WebKit 326286); con eco apagado no, pero el sonido sale bajo por el auricular. Un usuario reporta arreglo en 27.2, sin confirmar. **Probar en el iPad de la casa antes de diseñar actividades con acompañamiento.**
- Hay reportes antiguos de filtrado del micrófono en Safari (WebKit 179411).
- Latencia: no encontré medidas fiables de iPad ni Android. Como referencia, en un MacBook 2016 el ida y vuelta fue 55-67 ms por defecto y 14-19 ms afinado (Kaufman). `outputLatency` es solo una estimación. A esto se suman bloques de 1024 muestras (~21 ms) y el detector (en síntesis ~15 ms en notas, 35-47 ms en rasgueos, contados desde la primera cuerda). Por eso hay que medir en cada aparato.

## 5. Calibración (propuesta para la app)

1. **Silencio, 2 s:** `Oido.calibrar(mic.ultimo(2*sr), sr)`. Guardar por aparato y repetir si cambia la sala. Si el ruido es alto (rms > ~0,02), avisar al adulto.
2. **Nivel:** el niño toca 3 veces su toque más suave; si no se detectan 3, acercar la tableta (30-50 cm, micrófono hacia la boca de la guitarra) o subir `sensibilidad`.
3. **Latencia:** 8 clics y el adulto toca encima; la mediana del desfase es la corrección. Con altavoz sin audífonos el clic entra al micrófono: separar ambos casos. (La calibración de latencia no está en `oido.js`.)
4. **Afinar siempre antes** de comprobar acordes. Afinador: tolerancia ±8 cents; verificación: ±40.

## 6. Límites conocidos (salen en las pruebas)

- Una voz que se apaga cantando la nota pasa como cuerda correcta (60/60).
- Voz o cuerda vecina sonando junto a la nota correcta: la mitad de las veces responde "no" (un falso error). Pedir una cuerda sola, apagando las demás.
- El detector de ataques cuenta sílabas cantadas. No cuenta palmadas sintéticas; no se probó voz hablada real.
- Toques suaves se pierden, todos con sala ruidosa (rms 0,03).
- `comprobarAcorde` dice "no" a una voz sola o a una cuerda La sola (cierto que no es Mi, pero el niño no tocó un acorde). La app solo debe llamarlo tras un rasgueo.
- Mim con Karplus-Strong: "sí" solo 15-21 de 25; el resto "no_seguro".
- El afinador con señal muy débil (amplitud 0,01) yerra ~3 cents (no llega a hacer la 2.ª pasada).
- Los umbrales del detector de ataques se ajustaron contra estas mismas señales sintéticas: los números salen optimistas.
- "Caída de volumen" supone que la cuerda decae; con ganancia automática no respetada podría rechazar notas buenas.

## 7. Reutilizable de otros repos (revisado en solo lectura)


## 8. Siguiente paso imprescindible

Grabar en el aparato real, con la guitarra real: 6 cuerdas al aire (×5), La/Mi/Mim bien y mal tocados (×10), rasgueos a pulso, sala en silencio, voz y acompañamiento. Pasar esos WAV por las mismas funciones (aceptan `Float32Array`) y reajustar umbrales antes de que la app diga "bien" a un niño.

## Fuentes

- YIN: https://cagnazzo.wp.imt.fr/files/2013/05/2002_JASA_YIN.pdf
- McLeod (MPM): https://www.cs.otago.ac.nz/graphics/Geoff/tartini/papers/Philip_McLeod_PhD.pdf
- pitchy: https://github.com/ianprime0509/pitchy
- CREPE: https://github.com/marl/crepe
- Basic Pitch: https://github.com/spotify/basic-pitch-ts
- Essentia.js: https://mtg.github.io/essentia.js/ · licencias: https://essentia.upf.edu/licensing_information.html
- aubio: https://aubio.org/
- Rasgueo: https://arxiv.org/html/2508.07973v1
- WebKit: https://bugs.webkit.org/show_bug.cgi?id=179411 · =236219 · =311451 · =326286 (misma dirección)
- outputLatency: https://developer.mozilla.org/docs/Web/API/AudioContext/outputLatency
- Latencia en navegador: https://jefftkaufman.substack.com/p/browser-audio-latency
