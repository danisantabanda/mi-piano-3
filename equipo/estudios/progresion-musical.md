---
name: progresion-musical
description: Qué toca, qué logra y cuánto toca el niño de la 0.1 a la 1.2; criterio de «lograda» y «dominada»
---
# Progresión musical: 0.1 → 0.8 → 1.1 → 1.2
Pedagogía, 23-dic-2026. Versión del criterio: **`prog-1`**. **[E]** = evidencia, **[C]** = contado en las escenas, **[J]** = juicio nuestro, se ajusta al ver tocar a los niños.
Manda sobre los números de `preludio-*.md` y `clase-2.md`. No cambia la 1.1 aprobada.

**Daniel, 23-dic:** (1) lo que crece son las notas **tocadas solas**, y el total nunca baja del de la primera clase (leído como la 1.1, ≈295; aplica desde la 1.2); (2) si no logra, repite **una o hasta dos veces** y avanza; (3) en las primeras clases **no aparece Bach, solo Tic**. Propuesta de Pedagogía: **Bach entra en la 0.5**, con el primer nombre (DO).

## 1. Criterio de progresión: siete preguntas por clase
| Qué se mira | Regla [J] |
|---|---|
| Notas tocadas | En los Preludios sube el total. **Desde la 1.2 suben las notas solas** y el total no baja de ≈295 (Daniel). Se cuenta la pulsación pedida, sin repeticiones por error ni teclas de control |
| Notas nuevas | Máx. 1 nota **con nombre** por clase. Se toca varias clases antes de nombrarla |
| Conocidas reforzadas | Al empezar, 1 o 2 cosas de ayer **sin luz ni muestra**. Al menos la mitad de la clase usa material conocido |
| Coordinación y continuidad | La **cadena**: notas seguidas correctas sin parar más de 4 s. 4 en la 0.1, 24 en la 0.8, 49 en la 1.1 |
| Dificultad | Sube **una sola cosa** cada vez: más notas, menos luz, pulso, salto o fuerza |
| Secuencias | 1 nota → 2 iguales → 2 vecinas → 3 vecinas → 3 con salto → 5 dedos → frase → canción |
| Dominio | Lo define §2. La cantidad tocada nunca lo prueba |

**Pulso [E]:** los niños de 2 a 7 años tocan solos a unos 400–500 ms por golpe (120–150 por minuto), y siguen un pulso externo solo si se parece al suyo; frenar les cuesta más ([Frontiers in Psychology 2014](https://www.frontiersin.org/articles/10.3389/fpsyg.2014.01346/full)). Tic a 60 el primer día es difícil, no fácil. **[J]** En la 0.1 Tic sigue a David, y baja poco a poco hasta 60 en la 0.8.

## 2. Tocada, lograda, dominada
### 2.1 Tres clases de prueba
| Prueba | Qué vio el niño | Sirve para |
|---|---|---|
| **Con luz** | La tecla azul | Contar «tocada». Nunca prueba que sepa la nota |
| **Eco** | A Bach tocarla; en el eco **la tecla de Bach también se enciende** [C] | Probar la habilidad «eco». Nunca prueba el nombre |
| **Sola** | Nada: se la pide la voz («Toca RE»), la casita o la partitura | La única que prueba la nota |

### 2.2 Los tres estados
- **Tocada:** sonó. Cuenta siempre, también con luz.
- **Lograda** (en una clase): **≥80 % de aciertos al primer intento, sin ayuda, en ≥4 pedidos «sola»**, mezclados con otras notas y no seguidos del mismo sonido. Con menos de 4 pedidos se anota «en camino», aunque acierte todo.
- **Dominada:** lograda en **2 días distintos** (regla vigente de `CANON.md`), y el segundo día acierta el **primer pedido en frío**, antes de cualquier luz o muestra de esa nota. El «dominado» de Daniel vale un día.
- **Vuelve a repaso:** una dominada que falla en frío en 2 clases seguidas. No se le dice al niño.

### 2.3 Por habilidad
| Habilidad | Lograda en una clase |
|---|---|
| Nota (DO, RE, MI) | 80 % de ≥4 pedidos «sola»; vale en cualquier octava |
| Pulso | ≥12 de 16 a ±25 % del pulso, uno por tic (al azar se acierta la mitad: 8 golpes no bastan) |
| Eco de 3 notas | ≥80 % de ≥5 frases, primera vez, sin pista azul |
| Dos opciones (arriba/abajo, dos/tres, fuerte/suave, corto/largo) | ≥5 de 6 (al azar sale 1 de cada 9 veces; por eso hacen falta 2 días) |
| Blanca | ≥80 % de ≥5 blancas sostenidas ≥1,4 s a 60, **sin barra en pantalla** |
| Silencio | ≥5 de 6 huecos sin ninguna nota |
| Melodía conocida | ≥80 % de sus notas bien, sin luz y sin ayuda |
| Seguir la luz | La cadena más larga. Es una cifra; no se «domina» |

**No verificable por MIDI:** qué dedo, qué mano, la postura y el canto. Nunca se marcan como logrados; los mira Daniel.

### 2.4 Datos que faltan en `registro-de-notas.md` (para Juego)
1. **«Correcta al primer intento» hoy incluye la tecla azul** (`ok`, `intento=1`, `ayuda=0`, aunque `guia="tecla"`). Debe separarse: **solas** (`guia` distinta de `tecla`), **eco** y **con luz**.
2. **Luz por nota, no por fila:** en la 1.1.9 brilla solo la primera de cada compás, y en los ecos la pista aparece a los 4,5 s. Falta una marca 0/1 en cada nota.
3. **Duración (ms) y fuerza** por nota: sin ellas no se miden la blanca (1.2) ni fuerte/suave (0.4).
4. **Muestra previa:** `guia:"eco"` (vio a Bach) distinta de `oido` (solo oyó).
5. **`hab`** (qué se prueba) y un `tipo:"busca"` con pedida por zona o por nota en cualquier octava.
6. Al compactar, conservar por nota y día: pedidos solos, aciertos solos y **primer pedido en frío**.

### 2.5 Avanzar y terminar
- **La clase siempre termina**, con su música y su cierre, aunque no acierte nada. Se cuenta igual lo que tocó.
- **Avanza** si cumple la última columna de §3. Eso abre la clase siguiente; **no** significa «dominada».
- **Salida amable [J]:** si no llega, la clase se repite **una vez y, si hace falta, otra** (máx. dos, Daniel), más corta y con algo nuevo cada vez. Después **avanza de todos modos** y lo débil entra al repaso (máx. 2 cosas). Nunca queda atascado.

## 3. La progresión
Pulsaciones **aproximadas**, sin repeticiones. Azul = tócala; dorada = está sonando. «—» = nota larga.

### 3.1 Clase 0.1 · «Llega Tic» (≈50 pulsaciones, 7–9 min [J])
**Sin Bach (ni figura ni voz): habla y toca Tic.** La música de Bach puede sonar, sin presentarlo.
Nuevo: una tecla hace un sonido, y azul quiere decir «tócala». **Sin nombres de notas, sin dedos, sin mano obligada, sin cambios de velocidad.** Las notas de la tabla son para Diseño; no se dicen.

| # | Ejercicio | Voz (orden) | Notas exactas | Puls. |
|---|---|---|---|---|
| 1 | Su primer sonido | «Toca una tecla. La que quieras.» (b-c1-136); después «Otra.», 3 veces | Cualquiera | 4 |
| 2 | Lo mismo que yo, una nota | «Toca lo mismo que yo.» | Suena una (Tic la marca); queda azul: DO · MI · DO · SOL · MI · SOL · DO · MI | 8 |
| 3 | Dos veces | «Dos veces.» | SOL SOL · DO DO · MI MI, azul | 6 |
| 4 | Sigue la luz | «Sigue la luz.» | Sin muestra: DO MI DO MI · SOL MI SOL MI. La luz espera | 8 |
| 5 | Al revés | «Toca lo que quieras, y yo te imito.» | Libre, 2 turnos; Tic repite con su mismo ritmo | ≈6 |
| 6a | Tic lo sigue | «Toca, y Tic te sigue.» | Cualquiera; Tic aprende su velocidad | 8 |
| 6b | Con Tic | «Una tecla, un tic. Toca con Tic.» | Cualquiera; Tic va a la velocidad de 6a (entre 80 y 130) | 8 |
| 7 | Música de verdad | «Yo empiezo. Tú tocas el final.» | Suenan los c. 21–22 de la Invención 1 (BWV 772); David pone el último DO: DO del medio · DO agudo · DO del medio | 3 |
| 8 | Cierre | «Toca una tecla, y cerramos.» | Cualquiera | 1 |
| | | | **Total** | **≈52** |

- **La obra:** el c. 22 es un acorde final de DO mayor, visto en `bach-bwv772-bga-1853.pdf`. **Falta transcribir los c. 21–22 y comprobarlos nota a nota.** La música espera el DO de David para cerrar.
- **Si no toca:** a los 4 s la tecla azul brilla más; a los 9 s, «Cuando quieras, toca.»; a los 20 s sigue. **Si toca otra:** suena, y la azul espera. Sin frase.
- **Elogio:** solo «Bien.» (voz de Tic) después del 7, si tocó. Postura: una línea («La mano redonda, como una burbuja.»), sin los cuatro gestos.
- **Se registra:** tocadas, con luz, libres, cadena y su velocidad natural. **Nada puede quedar «lograda» hoy.**
- **Para avanzar:** tocó algo en 5 de los 8 ejercicios. **Si no:** repite (máx. dos veces) empezando por el 5, y avanza.
- **Si se alarga, se quita primero:** el 3 y luego la segunda cadena del 4.

### 3.2 Clase 1.2 · «El sonido largo» (≈305 pulsaciones)
Nuevo: la **blanca**. En la 1.1 ya tocaron finales largos sin nombre; hoy la sostienen a propósito y la nombran. FA y SOL siguen sin nombre (llega en la clase 4). Igual para Sarah y David: la música espera, salvo donde dice «con Tic».

| # | Ejercicio | Voz (orden) | Notas exactas | Guía | Puls. |
|---|---|---|---|---|---|
| 1 | Reencuentro | «Toca una tecla.» + mano redonda | Cualquiera, 2 | — | 2 |
| 2 | En frío: los nombres | «Toca RE.» … | RE · DO · MI · DO · MI · RE | **Sola** | 6 |
| 3 | Cinco dedos | «Igual que yo.» | DO RE MI FA SOL FA MI RE DO, 4 veces: medio · agudo · más rápido · suave | Eco | 36 |
| 4 | Lo que ya sabes | «DO, RE, MI, RE, DO.» · «MI, RE, DO.» | DO RE MI RE DO · MI RE DO | **Sola** | 8 |
| 5 | Con Tic | «Una tecla, un tic.» | DO RE MI RE, 4 veces, a 60 | Luz solo la 1.ª vez | 16 |
| 6 | Estrellita, el comienzo | «Toca el comienzo.» | c. 1–8 de K. 265: DO DO SOL SOL LA LA SOL SOL FA FA MI MI RE RE MI DO— | Pocas luces | 16 |
| 7 | Ecos con final largo | «Toca lo mismo que yo.» | DO RE MI— · MI RE DO— · RE MI RE— · DO MI DO— · RE MI FA— · MI FA SOL— · SOL FA MI— · DO SOL DO— | Eco | 24 |
| 8 | El órgano de Friedemann | «Tócala, y no la sueltes.» | DO— · DO— | Luz + barra | 2 |
| 9 | Taaan | «Espera dos tics.» | DO— · MI— · RE— con barra; DO— · MI— sin barra; MI RE DO—, 2 veces. **Aquí se nombra la blanca.** Sigue la Hora del lápiz, aparte | Luz → sola | 11 |
| 10 | Con partitura | «Mira, y toca.» · 3.ª vuelta: «Con Tic.» | MI RE DO— · DO RE MI— · RE MI RE— · RE DO RE—, 3 vueltas: Bach la toca antes · sin muestra · con Tic a 60 | Eco → **sola** | 36 |
| 11 | ¿Corto o largo? | «Escucha. Igual de largo.» | DO— · DO · DO— · DO— · DO · DO | Eco, 2 opciones | 6 |
| 12 | Los nombres otra vez | «Toca MI.» … | MI · DO · RE · MI · RE · DO | **Sola** | 6 |
| 13 | Dúo con Mozart | «Yo empiezo. Tú tocas el final.» | Los mismos 21 finales de la 1.1.8, sosteniendo el DO de c. 8 y 24; luego c. 9–16 entero: SOL SOL FA FA MI MI RE RE · SOL SOL FA FA MI MI FA MI RE | Luz | 38 |
| 14 | Estrellita completa | «Toda la canción.» · «Con Tic.» | 49 a su paso + 49 con Tic (52–68, como la 1.1.9). DO de c. 8 y 24 largos | Pocas luces | 98 |
| 15 | Cierre | «Toca un DO largo, y cerramos.» | DO— | Luz | 1 |
| | | | | **Total** | **≈306** |

- **La blanca:** ≥1,4 s a 60. Si suelta antes, la barra queda a medias y Bach dice «Sostén.» No corta la música ni se repite más de una vez. En la 14 a otro tempo: 70 % de dos pulsos.
- **Medir los nombres:** 2 + 12 dan 4 pedidos «sola» por nota, el mínimo de §2.2.
- **Para avanzar:** ≥4 de las blancas del 10 bien sostenidas, y terminó Estrellita con luz o sin ella. **Si no:** repite (hasta dos veces), con la blanca en RE y otra variación de K. 265 para oír; después avanza con la blanca en el repaso.
- **Tiempo [J, sin medir]:** ≈13 min para un niño que va bien; con el factor de la simulación del 15-dic (×1,28–1,43) pasaría de 15. El total no baja de ≈295, así que solo se quita **c. 9–16 del 13** (−17, queda ≈289) o, mejor, la vuelta «suave» del 3 (−9, queda ≈297). Si aún se pasa, se acortan las voces y las esperas, no las notas.
- **Notas solas:** 2, 4, 9 (final), 10 (2.ª y 3.ª vuelta) y 12 suman ≈50; en la 1.1 casi no había. Cada clase siguiente sube esta cifra.

### 3.3 Clases 0.2 a 0.8
| Clase | Nuevo | Notas y ejercicios | Tic | Cadena | Puls. | Para avanzar |
|---|---|---|---|---|---|---|
| **0.2** Arriba y abajo | Agudo y grave | Zonas (14) · ¿Tic o Sansón? (6) · eco de 1 nota (6) · luz DO MI SOL (8) · pulso (24) · al revés (8) · el Minueto: contesta al final de frase (8) · bordes (2) | 110 | 4 | ≈75 | ¿Tic o Sansón? ≥4 de 6 |
| **0.3** Trenes | Grupos de 2 y 3 negras | Trenes (20) · ¿dos o tres? (15) · tren con Tic (10) · eco DO RE · RE DO · RE MI · MI RE (8) · luz (10) · pulso (16) · repaso (5) · al revés (8) · los trenes contestan (10) | 100 | 5 | ≈100 | ¿Dos o tres? ≥4 de 6 |
| **0.4** Fuerte y suave | La fuerza | Eco fuerte/suave (12) · Sansón duerme (19) · pregunta y respuesta (12) · luz con salto DO–SOL (18) · pulso (32) · repaso (16) · al revés (8) · la sorpresa de Haydn (8) | 92 y más rápido | 6 | ≈125 | ¿Fuerte o suave? ≥4 de 6 |
| **0.5** La casita del DO | **DO**, con nombre | Casita (12) · busca un DO, sin luz (6) · todos los DO (10) · eco DO RE DO · DO RE MI (18) · cinco dedos con luz DO→SOL (10) · luz (16) · pulso en DO (32) · repaso (18) · al revés (10) · ¿es DO? (6) · DO contesta (9) · bordes (2) | 84 | 8 | ≈150 | Busca un DO ≥4 de 6 |
| **0.6** La vecina RE | **RE**, con nombre | RE (6) · «Toca DO / Toca RE», mezcladas, sin luz (8) · DO RE DO RE (16) · ecos DO RE DO · RE DO RE · DO RE MI · MI RE DO (24) · cinco dedos sube y baja (18) · luz (24) · pulso (32) · repaso (14) · al revés (20) · «tú empiezas»: DO RE (12) · bordes (2) | 76 | 8 | ≈180 | DO y RE mezcladas ≥6 de 8 |
| **0.7** Eco y estatua | El silencio (puño) | Ecos con MI, FA y SOL sin nombre: DO RE MI · RE MI RE · RE MI FA · MI FA MI · MI FA SOL (24) · estatua (16) · DO RE MI / MI RE DO (18) · cinco dedos (27) · luz (36) · pulso (32) · DO y RE solas (8) · repaso (14) · al revés (12) · Haydn con estatua (20) · bordes (2) | 66 | 16 | ≈210 | Ecos ≥3 de 5; estatua ≥4 de 6 |
| **0.8** Concierto | Tocar hasta el final | Los 8 ecos de la 1.1.2 en otro orden (≈24) · luz de 24, dos veces (48) · DO RE MI RE DO (20) · cinco dedos (27) · DO y RE solas (10) · pulso (32) · repaso (12) · al revés (12) · ensayo y concierto (48) · bordes (≈7) | 60, y prueba a 48 | 24 | ≈240 | Llega al final de las dos obras, con ayuda o sin ella |

- **MI y SOL** se tocan sin nombre desde la 0.1, y **FA** desde la 0.5; el nombre de MI llega en la 1.1.6, para los dos. **LA** no se practica: en la 1.1.4 llega con luz, y son 4 notas.
- **No usar DO DO SOL SOL seguidos** en ningún Preludio: es el comienzo de Estrellita, que se estrena en la 1.1. El salto se practica DO SOL DO · SOL DO SOL. Las cadenas de luz son patrones de ejercicio, no piezas.

### 3.4 Clase 1.1 (aprobada): ≈295 pulsaciones [C]
| Escena | Puls. | Qué toca |
|---|---|---|
| 1.1.1 · 1.1.3 · 1.1.10 | 7 | 1 cualquiera · 5 cualesquiera (su nombre) · 1 DO |
| 1.1.2 Ecos | ≈42 | 21 de eco + ≈9 libres + 12 con partitura |
| 1.1.4 Estrellita | 49 | Las 49, con luz en todas: DO 6, RE 7, MI 11, FA 9, SOL 12, LA 4 |
| 1.1.5 Pulso | 56 | 16 + 8 + 16 + 8 con Tic; DO RE MI RE, dos veces |
| 1.1.6 DO, RE, MI | 22 | 2 negras, 2 DO, RE, MI y 4 frases (16) |
| 1.1.8 Dúo | 21 | Los finales de frase |
| 1.1.9 Final | 98 | Estrellita dos veces, con pocas luces |

- **Lo que la 1.1 no prueba:** cada nombre se pide una o dos veces, y RE y MI se encienden casi enseguida (1,3 s y 0,25 s). Tras la 1.1 **ninguna nota queda «lograda»**: DO, RE y MI quedan «en camino». La primera prueba real es la 1.2.
- **Para avanzar:** terminó la clase y tocó al menos una vuelta de Estrellita, con luz o sin ella.

## 4. Qué cambiar
### 4.1 En los ocho Preludios
1. **Quitar b-c1-118** («Ahora toca tú, y yo te imito.»), en P1, P2, P4, P6 y P7. Usar b-c1-148 o «Toca lo que quieras, y yo te imito.»
2. **Orden en voz en cada fila que pide tocar.** Hoy hay pasadas con «—» (P1.6, P2.7, P3.7, P4.7, P5.7, P6.7, P7.7) y ecos mudos (P7.4). Una orden de 2 a 4 palabras.
3. **Una sola luz para pedir: azul.** Fuera los bordes dorados de P3.4 (el dorado es «está sonando») y las zonas celeste y miel de P2.4.
4. **Colores de nota de la 1.1:** DO rojo, RE **naranja**, MI amarillo, solo en la bolita. P6 y P8 pintan RE y el dedo 2 de **azul**, que ahora significa «tócala»: cambiar también voces y hojas de lápiz.
5. **Nada se mueve mientras toca:** Tic no aletea y Sansón no camina con cada nota (P2.4); Sansón no abre el ojo a mitad de ejercicio (P4.6). Reaccionan al terminar.
6. **Elogio:** quitar las frases de cierre de bloque (b066, b067, b071, b073, b077, b078). Queda uno al final, si tocó. «Ojo, ahora cambia. Escucha primero.» (P3–P8) baja a «Escucha.»
7. **Tic:** la velocidad de la tabla 3.3, no 60 desde el primer día.
8. **Orden de la ayuda:** toda figura nueva pasa por luz → eco → sola.
9. **Pase:** reemplazar los umbrales por §2.5 y la última columna de §3.

### 4.2 Preludio por Preludio
- **P1–P4: solo Tic.** Toda voz de Bach pasa a Tic, en frases de 2 a 6 palabras; no hay presentación, cuaderno ni sello con su figura. **P5:** entra Bach, se presenta y enseña la casita del DO.
- **P1:** reescribir con §3.1; hoy pide unas 235 pulsaciones, casi como la 1.1. Salen: manos alternadas, 48 y 76, «Tic se esconde» (a P3), zonas (a P2), «Tic cambia» (a P4) y las tres pasadas de pulso sobre la Invención. Sale b-c1-009 («…se llama pulso»): se nombra en la 1.1.5.
- **P2:** quitar «Al revés» (contestar en la zona contraria): pide inhibir y distinguir a la vez. «¿Sube o baja?» pasa a P3. El Minueto, 2 pasadas en vez de 3.
- **P3:** entra el eco de dos notas vecinas. «Todos los trenes» baja de 4 grupos a 3.
- **P4:** de fuerte a suave en 3 notas queda como juego, sin medir. En Haydn, una nota cada dos compases. Entra el salto DO–SOL.
- **P5:** entran DO RE MI y los cinco dedos **con luz**, sin nombrar. «Busca un DO» pasa de 4 a 6 pedidos.
- **P6:** ¿uno o dos? mide el **nombre de la nota**, no el dedo (el MIDI no lo ve): «Toca DO», «Toca RE», 8 pedidos.
- **P7:** los ecos llegan hasta SOL. El puño de 7 compases (14 s) baja a 4; 14 s quieto es mucho a los 4 años [J].
- **P8:** agregar la cadena de 24 notas con luz, que prepara las 49. El concierto queda igual; las obras pueden ir con luz.
- **Partituras:** Invención 1, Minueto, Türk y Haydn siguen **sin transcribir**. Son el freno real de P2–P8.

### 4.3 En la 1.2 (`clase-2.md`)
1. **Una sola clase:** quitar postura larga/corta, hojas `sarah-l2` / `david-l2`, «solo las figuras» y tempo distinto por niño. Solo cambian el nombre y la cara de la hoja.
2. **2.1:** el gancho ya no es b-c1-087 ni b-c1-131. La 1.1.10 termina con «Te espera otra página.» (b-c1-183): empezar desde ahí.
3. **2.2:** quitar «No se piden FA ni SOL». En la 1.1 ya los tocaron; vuelven los cinco dedos de la escaleta aprobada.
4. **2.3:** los nombres van **primero, en frío**, antes del calentamiento. «MI MI RE RE» sale: no está en la 1.1 aprobada.
5. **2.4:** la blanca no es un sonido nuevo; ya terminaba los ecos de la 1.1.2. Bach puede decir: «Ya lo tocaste. Dura dos tics.» Las frases b-c2-009 a 012, más cortas.
6. **2.4:** MI RE DO se enciende solo la primera vez; si siempre brilla, no prueba nada. La barra se quita antes de medir.
7. **2.5:** seguir la hoja 1.1.7 (los dos escriben, colorean y trazan lo mismo; DO rojo, RE naranja, MI amarillo). **2.6:** tres patrones de 4 repeticiones → cuatro patrones de 3 vueltas distintas.
8. **2.7:** m-c2-001 «**Mi** final también tiene sonido largo» → «El final también es largo.» Mozart no llama suya a la canción. Dos vueltas, como la 1.1.9. Quitar b-gen-b149 al final de la frase: no se corrige con voz mientras toca la obra. Pocas luces como en la 1.1.9 (la primera de cada compás; las demás, a los 2 s de duda).

## 5. Por comprobar
- **Regla de apertura:** la siguiente clase abre al cumplir «Para avanzar», o tras dos repeticiones; ya no exige «dominada» (cambiar en `CANON.md`).
- **Bach desde la 0.5:** su presentación ahí es corta y **sin** «Ese es tu primer sonido»; así la 1.1.1 no repite lo de David.
- **La 0.1 de 7–9 min** es más corta que los 13 del guion. Daniel fijó un máximo, no un mínimo.
- **Medir** con el niño simulado y con David: pulsaciones, minutos, y si 80 % es justo a los 4 años.
