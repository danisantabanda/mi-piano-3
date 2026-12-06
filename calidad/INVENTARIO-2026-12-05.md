# Inventario de calidad · Mi Piano 3 («El viaje de Bach»)

Fecha: 5 de diciembre de 2026. Arreglos según `ARREGLOS.md` (commit 0e91b0e). Donde `ARREGLOS.md` y los informes no coinciden, manda `ARREGLOS.md`.

Leyenda de estado: ✓ funciona · ✓ arreglado · ⏳ queda. En la tabla de hallazgos: Arreglado · Queda · Decisión de Dani.

## 1. Resumen

- **63 hallazgos**: 14 de menús y arranque, 13 de Belén, 8 del día y las misiones, 28 de sonido, voz, código y textos. Dos verificaciones más no eran fallo.
- **32 arreglados** (la mitad aproximadamente). Ningún fallo grave («roto») queda abierto. Lo que queda no rompe el juego: casi todo es pulido, voces por grabar o código viejo.
- **28 quedan**: sobre todo 38 voces sin audio, las guías impresas sin marca y la limpieza de código.
- **3 son decisiones de Dani**: el «+6 bpm» de «¡Otra vez! más rápido», las aldeas que siguen isométricas y los precios de los premios.
- La prueba automática de voz y texto aún se cae si el navegador está ocupado.

## 2. Inventario por área

### Arranque y menús

| Pantalla / función | Estado antes | Estado ahora |
|---|---|---|
| Selector «¿Quién toca hoy?» (retratos, logo, ⚙) | ✓ funciona | ✓ funciona |
| Elegir Sarah o David (pastilla «¡Hola, Sarah!») | ⚠ la pastilla pisaba el logo | ✓ arreglado |
| Intro de la primera vez (título, carta, Tic, traje, puerta) | ✓ funciona | ✓ funciona |
| Puerta de la intro: letrero | ⚠ solo tiene voz | ⏳ queda |
| Intro corta al empezar un día ya comenzado | ⚠ no salía el recorrido | ✓ arreglado |
| Pausa (⏸): seguir, ir a explorar Belén, ¿quién toca hoy? | ✓ funciona | ✓ funciona |
| Tienda del luthier, Vestidor, Sala de conciertos | ✗ roto: no se podían cerrar | ✓ arreglado |
| Tienda: lista de ítems | ⚠ cortada, sin pista para desplazarse | ⏳ queda |
| Botón «Instalar» (instalar la app) | ⚠ tapaba el panel de papás y era enorme en teléfono | ✓ arreglado |
| Panel de papás: Informe, Clase del viernes, Perfiles, Créditos | ✓ funciona | ✓ funciona |
| Panel de papás en teléfono pequeño (844×390) | ⚠ casi no se leía | ✓ arreglado |
| Panel de papás: Guías (4 hojas imprimibles) | ⚠ sin la marca | ⏳ queda |
| Panel de papás: Modo Papá (atajos, saltar misión, dueto) | ✓ funciona | ⏳ queda (atajos repetidos) |
| Panel de papás: Piano y voces (probar sonido, MIDI, medir) | ⚠ calibrar no responde al teclado del PC | ⏳ queda |
| Órgano del día (pantalla y pentagrama de la semana) | ⚠ sin pausa | ✓ arreglado |
| Estilo de los menús | ⚠ tres estilos distintos | ⏳ queda (el panel de papás ya sigue la marca) |
| Persistencia por jugador (Sarah y David) | ✓ funciona | ✓ funciona |

### Mundo de Belén

| Pantalla / función | Estado antes | Estado ahora |
|---|---|---|
| Caminar (teclado y cruz táctil) | ✓ funciona | ✓ funciona |
| Choques, límites del mapa y cámara | ✓ funciona | ✓ funciona |
| Burbujas que llevan al lugar | ✗ roto: no hacían nada | ✓ arreglado |
| Puertas de los 19 lugares | ✓ funciona | ✓ funciona |
| Casas del pueblo (11) | ⚠ 2 casas con la puerta inalcanzable | ✓ arreglado |
| Vecinos (rutinas y diálogos) | ✓ funciona | ✓ funciona |
| Rincones (pastor, campanas, pozo, ovejas, ronda, posada, estrella) | ✓ funciona | ✓ funciona |
| Rincón «¿subió o bajó?» (gallo) | ⚠ las cajas quedaban tapadas | ✓ arreglado |
| Tarjeta de rincón | ⚠ tapa el subtítulo de la misión | ⏳ queda |
| Notas doradas (6) | ⚠ 2 dentro de edificios, 4 se pisaban | ✓ arreglado |
| Llaves (flauta, clave de fa, instrumento, nivel 3) | ✓ funciona | ✓ funciona |
| Mapa desde arriba («revelar todo», niebla, ciudades) | ⚠ «revelar todo» no hacía nada | ✓ arreglado |
| Leyenda de la banda | ⚠ recortaba el texto | ✓ arreglado |
| Sala de conciertos: nombres de canciones | ⚠ se leía «(melodía por confirmar)» | ✓ arreglado |
| Ir a explorar Belén desde la pausa | ⚠ volvía siempre a la puerta sur | ✓ arreglado |
| Aldea «Mi aldea» y «Mi casa» | ⚠ siguen isométricas; la aldea no tiene entrada desde el mapa | ⏳ queda (decisión de Dani) |

### Juegos libres

| Pantalla / función | Estado antes | Estado ahora |
|---|---|---|
| Torre de notas (vidas; vuelve a Belén) | ✓ funciona | ✓ funciona |
| Casa del ritmo | ✓ funciona | ✓ funciona |
| Biblioteca | ✓ funciona | ✓ funciona |
| Arena del eco, Gimnasio y Kiosco | ⚠ salía «Nota nueva» siempre; los corazones quedaban tapados | ✓ arreglado |
| Museo | ✓ funciona | ✓ funciona |
| Patio, Coro, Teatro y Taller (modo libre) | ✓ funciona | ✓ funciona |
| Conservatorio (partituras) | ✓ funciona | ✓ funciona |
| Tarjeta de lugar (estrellas de nivel) | ⚠ tapadas por los botones | ✓ arreglado |
| Salir por la pausa desde las 9 paradas libres | ✓ funciona | ✓ funciona |

### El día y las misiones

| Pantalla / función | Estado antes | Estado ahora |
|---|---|---|
| Carta de Bach, Tic, traje y puerta (misión 1) | ✓ funciona | ✓ funciona |
| Recorrido y paseo entre paradas | ✓ funciona | ✓ funciona |
| Patio (respirar y tocar libre) | ✓ funciona | ✓ funciona |
| Coro: aporrear sin ayuda | ✗ roto: bucle sin fin | ✓ arreglado |
| Coro: texto «Mira, más despacito» | ⚠ igual en misiones avanzadas | ✓ arreglado |
| Salón de Bach (escucha, ritmo, tempo, banda, visita) | ✓ funciona | ✓ funciona |
| Teatro: Noche de paz (misión 5) | ⚠ terminaba en 0★ sin tocar nada | ✓ arreglado |
| Taller (inventar) | ✓ funciona | ✓ funciona |
| «¡Otra vez!» (texto del reintento) | ⚠ el mismo texto una y otra vez | ✓ arreglado |
| Órgano del día (reproducción) | ✓ funciona | ✓ funciona |
| Duelo del Conservatorio (misiones 7 y 14) | ✓ funciona | ✓ funciona |
| Cierre «misión N completa» y «explorar» | ✓ funciona | ✓ funciona |
| Cuenta «un, dos, tres, cuá» y clic | ✓ funciona | ✓ funciona |
| Mini-anuncio de cada parada | ⚠ dura 4,6 s; el proyecto dice 3 s | ⏳ queda |
| Corcheas por misión | ⚠ premio plano, sin diferencia | ⏳ queda |
| Informe de papás y pentagrama de la semana | ⚠ no revisado a fondo | ⏳ queda |

### Sonido, voz y PWA

| Pantalla / función | Estado antes | Estado ahora |
|---|---|---|
| Sonido (prueba automática: silencio, pantalla, MIDI) | ✓ funciona | ✓ funciona |
| Voces: frases con audio | ⚠ 145 de 183; 38 se ven solo como texto | ⏳ queda (grabar) |
| Voz y texto coinciden (prueba automática) | ⚠ 1 diferencia; no leía el guion 8; se cae con el navegador ocupado | ⏳ queda (la prueba aún se cae) |
| Cuenta de voz «un, dos, tres, cuá» | ✓ funciona | ✓ funciona |
| Funciona sin red (PWA, service worker, guardado) | ✓ funciona | ✓ funciona |
| Errores de consola | ✓ 0 errores | ✓ 0 errores |
| Rendimiento (60 fps en las pruebas) | ✓ funciona | ✓ funciona |

### Código y textos

| Pantalla / función | Estado antes | Estado ahora |
|---|---|---|
| Sintaxis de los 38 archivos | ✓ funciona | ✓ funciona |
| Imágenes y voces que usa el código | ✓ funciona | ✓ funciona |
| Citas bíblicas (María, sabio, pastor) | ⚠ no eran RV1960 | ✓ arreglado |
| Cita del abuelo (Lc 11:28) | ⚠ recortada | ⏳ queda (opcional) |
| Nombres de lugar en pantalla | ⚠ distintos entre pantallas y voz | ✓ arreglado |
| Frase «la negra de al lado» | ⚠ confunde figura y tecla | ✓ arreglado (en pantalla) |
| Variante «tú empiezas y Tic responde» | ✗ se anunciaba y no existía | ✓ arreglado (quitada) |
| Id de voz duplicado (bach-tempo-02) | ⚠ podía grabarse la frase equivocada | ✓ arreglado |
| Temporizadores de voz y sonido sin control de escena | ⚠ hablaban tras salir de la escena | ✓ arreglado |
| Código de Mi Piano 2 (almacén sin uso) | ⚠ usaba una clave de otro juego | ✓ arreglado |
| Fuentes del panel de papás | ⚠ no eran las de la marca | ✓ arreglado |
| Ortografía y puntuación | ✓ funciona (salvo 3 detalles) | ⏳ queda (T-01, T-06, T-08) |
| Textos de respaldo (cuando no hay voz) | ⚠ no coinciden con el guion | ⏳ queda |
| «¡Otra vez! más rápido» (+6 bpm) | ⚠ choca con «un solo tempo» | ⏳ queda (decisión de Dani) |
| Precios de premios (traje 20, instrumento 40) | ⚠ no coinciden con el proyecto | ⏳ queda (decisión de Dani) |
| Código muerto (restos de la vista isométrica) | ⚠ peso y riesgo de confusión | ⏳ queda |

## 3. Hallazgos

Los ids se repiten entre informes: el sufijo indica el área («menús», «día»). H-, T-, V-, C- y K- son únicos.

| id | Qué pasaba | Estado |
|---|---|---|
| A-01 menús | Tienda, Vestidor y Sala de conciertos no se cerraban; el niño quedaba atrapado | Arreglado |
| A-02 menús | El botón «Instalar» tapaba el panel de papás y era enorme en teléfono | Arreglado |
| A-03 menús | Panel de papás casi ilegible en teléfono (844×390) | Arreglado |
| A-04 menús | El órgano del día no tenía pausa | Arreglado |
| A-05 menús | Tres estilos de menú distintos | Queda. El panel de papás ya está en la marca; pausa, tienda, vestidor y concierto no |
| A-06 menús | Guías impresas en blanco y negro, sin muñecos ni marca | Queda. Ver «Queda para Daniel» 3 |
| A-07 menús | «¡Hola, Sarah!» pisaba el logo | Arreglado |
| A-08 menús | El mini-anuncio dura 4,6 s; el proyecto dice 3 s | Queda. Ajustar a 3 s o corregir el proyecto |
| A-09 menús | Calibrar no responde al teclado del PC, y no avisa | Queda |
| A-10 menús | Medir tocando sin control: dos pulsaciones lanzan dos tandas de clics | Queda |
| A-11 menús | Tienda: lista cortada sin pista de desplazamiento | Queda |
| A-12 menús | La intro corta no salía al empezar un día | Arreglado |
| A-13 menús | Atajos repetidos en Modo Papá | Queda |
| A-14 menús | La puerta de la intro no tiene letrero (solo voz) | Queda |
| H-01 | Tienda del luthier, Vestidor y Sala sin botón Cerrar (mismo fallo que A-01 menús) | Arreglado |
| H-02 | Tocar una burbuja no llevaba al lugar | Arreglado |
| H-03 | Casas 9 y 10 con la puerta dentro de la Arena | Arreglado |
| H-04 | Dos de las seis notas doradas dentro de edificios: imposibles de recoger | Arreglado |
| H-05 | Las estrellas de nivel quedaban tapadas por los botones de la tarjeta | Arreglado |
| H-06 | Se leía «(melodía por confirmar)» en la sala de conciertos | Arreglado |
| H-07 | «Revelar todo» no hacía nada desde el mapa | Arreglado |
| H-08 | «Nota nueva» salía siempre en Arena, Gimnasio y Kiosco | Arreglado |
| H-09 | La leyenda de la banda recortaba el texto | Arreglado |
| H-10 | Aldea y Mi casa siguen isométricas; la aldea no tiene entrada desde el mapa | Decisión de Dani. Ver «Queda para Daniel» 4 |
| H-11 | Las cajas de la nota del gallo quedaban tapadas por los botones | Arreglado |
| H-12 | «Ir a explorar Belén» dejaba en la puerta sur, no frente al edificio | Arreglado |
| H-13 | La tarjeta de rincón tapa el subtítulo de la misión y la leyenda | Queda |
| A-01 día | Aporrear en el Coro: bucle sin ayuda de Tic ni demostración | Arreglado |
| A-02 día | «¡Otra vez!» repetía el mismo texto | Arreglado |
| A-03 día | Teatro de Noche de paz terminaba en 0★ sin tocar nada | Arreglado |
| A-04 día | Caja de «¡Otra vez!» con borde y sombra fuera de marca, según el informe | No era fallo: borde grueso de tinta y sombra dura SON la marca escuela-niños |
| A-05 día | 38 voces sin audio: se ven como texto | Queda. Grabar, primero «¡Otra vez!» y «muestra» |
| A-06 día | La prueba voz-texto se cae con el navegador ocupado | Queda. La diferencia de texto y la cobertura del guion 8 ya están arregladas |
| A-07 día | Corcheas planas: 21–23 por misión, sin premio distinto | Queda |
| A-08 día | «Mira, más despacito» igual en misiones avanzadas | Arreglado |
| T-01 | «¡Shhh! más despacito»: minúscula tras el signo | Queda |
| T-02 | Cita de María (Lc 2:19) no era RV1960 | Arreglado |
| T-03 | Cita del sabio (Mt 2:2) no era RV1960 | Arreglado |
| T-04 | Cita del pastor (Lc 2:15) no era RV1960 | Arreglado |
| T-05 | Cita del abuelo (Lc 11:28) recortada | Queda. Opcional |
| T-06 | Doble espacio en «Con cariño, J. S. Bach» | Queda |
| T-07 | Nombres de lugar distintos entre pantallas y voz | Arreglado |
| T-08 | «Venid, fieles todos» frente a «Venid fieles todos» | Queda |
| T-09 | «la negra de al lado» confunde la figura con la tecla | Arreglado en pantalla. El guion de voz no aparece en los arreglos |
| T-10 | Textos de respaldo distintos del guion (octava, tú empiezas) | Queda |
| T-11 | Contador del cuco con «cin» y el dígito 4 en vez de «cuá» | Queda |
| T-12 | Sílabas no previstas en el proyecto | Arreglado |
| T-13 | Comentarios del código con la cuenta antigua | Queda |
| V-01 | Id de voz duplicado `bach-tempo-02` | Arreglado. La frase de guion-4 pasa a `bach-tempo-02b` (sin audio aún) |
| V-02 | Voces grabables que el código nunca pide (Tic, salón) | Queda |
| V-03 | Revisión de textos de bienvenida por perfil | No era fallo: el informe lo da por bien |
| V-04 | Texto de respaldo del anuncio del patio distinto del guion | Queda |
| C-01 | «+6 bpm» en «¡Otra vez! más rápido» choca con «un solo tempo» | Decisión de Dani. Ver «Queda para Daniel» 1 |
| C-02 | La variante «tú empiezas y Tic responde» se anunciaba sin implementar | Arreglado (quitada) |
| C-03 | La variante «banda» fija los acordes sin mirar la melodía | Queda |
| C-04 | Precios de premios distintos de «traje 20, instrumento 40» | Decisión de Dani. Ver «Queda para Daniel» 5 |
| C-05 | Reglas del proyecto (estrellas, fallos, duelo, tempo inicial) | No era fallo: verificado conforme |
| K-01 | Almacén muerto con la clave de Mi Piano 2 | Arreglado |
| K-02 | Funciones duplicadas: las copias viejas siguen en el código | Queda. Solo se borró un duplicado |
| K-03 | Código muerto grande (restos de la vista isométrica) | Queda. Ver «Queda para Daniel» 6 |
| K-04 | Temporizadores de voz y sonido sin control de escena | Arreglado |
| K-05 | Errores de audio y MIDI que se tragan sin registrar | Queda |
| K-06 | Fuentes del panel de papás que no son las de la marca | Arreglado |
| K-07 | El aviso de permiso MIDI puede repetirse | Queda. Validar en vivo |
| K-08 | Emoji 🔈 en un texto de la interfaz | Queda |

Conteo de la tabla: 65 entradas. 63 son hallazgos (32 arreglados, 28 quedan, 3 decisiones de Dani) y 2 son verificaciones sin fallo (V-03, C-05).

## 4. Queda para Daniel

(Copiado de `ARREGLOS.md`.)

1. «¡Otra vez! más rápido» sube +6 bpm (M6) y choca con «un solo tempo en el día» (Charla 7). Mi recomendación: cambiarla por una variación que se vea (banda/arriba) y dejar el tempo fijo.
2. 38 voces sin audio (se ven como texto): otra-vez-* (6), coro-* , salon-pregunta-01, teatro-todo-01, 9 rincon-casa-*, muestra-nota-* y sílabas de guion-8, visita-sol, bach-tempo-02b. Prioridad: otra-vez-* y muestra-*.
3. Guías imprimibles en blanco y negro sin muñecos (PROYECTO pide marca a color).
4. Mi aldea y Mi casa siguen isométricas y la aldea no tiene entrada desde el mapa.
5. Precios de modos.js no coinciden con «traje 20, instrumento 40».
6. Código muerto grande (≈20 funciones pisadas por marca5/arriba-pj, restos isométricos): limpieza aparte, sin efecto visible.
