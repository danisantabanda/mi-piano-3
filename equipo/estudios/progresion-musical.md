---
name: progresion-musical
description: Qué toca, qué logra y cuánto toca el niño de la 0.1 a la 1.5 (matriz por clase); criterio de «lograda» y «dominada»
---
# Progresión musical: 0.1 → 0.5 → 1.1 → 1.5
Pedagogía, 23-dic-2026. Versión del criterio: **`prog-1`**. **[E]** = evidencia, **[C]** = contado en las escenas, **[J]** = juicio nuestro, se ajusta al ver tocar a los niños.
Manda sobre los números de `preludio-*.md` y `clase-2.md`. No cambia la 1.1 aprobada.

**Daniel, 23-dic:** (1) lo que crece son las notas **tocadas solas**, y el total nunca baja del de la primera clase (leído como la 1.1, ≈295; aplica desde la 1.2); (2) si no logra, repite **una o hasta dos veces** y avanza; (3) en las primeras clases **no aparece Bach, solo Tic**. **David conoce a Bach en la 1.1** (Daniel): los ocho Preludios los lleva Tic, sin figura ni voz de Bach.

**Decidido por Daniel (23-dic, 8:22 p. m.):** (1) quien viene del Preludio pasa de la 0.5 directo a la 1.1; 0.6–0.8 quedan de refuerzo, solo si le hacen falta. (2) El «Himno a la alegría» entra en la 1.5 y Beethoven todavía no aparece: se le invita después (quiere venir a escucharnos cuando su pieza esté lista). (3) FA y SOL se enseñan juntas en la 1.4.

## 1. Criterio de progresión: siete preguntas por clase
| Qué se mira | Regla [J] |
|---|---|
| Notas tocadas | En los Preludios sube el total. **Desde la 1.2 suben las notas solas** y el total no baja de ≈295 (Daniel). Se cuenta la pulsación pedida, sin repeticiones por error ni teclas de control |
| Notas nuevas | Máx. 1 nota **con nombre** por clase. Se toca varias clases antes de nombrarla |
| Conocidas reforzadas | Al empezar, 1 o 2 cosas de ayer **sin luz ni muestra**. Al menos la mitad de la clase usa material conocido |
| Coordinación y continuidad | La **cadena**: notas seguidas correctas sin parar más de 4 s. 5 en la 0.1, 9 en la 0.3, 25 en la 0.5, 49 en la 1.1 |
| Dificultad | Sube **una sola cosa** cada vez: más notas, menos luz, pulso, salto o fuerza |
| Secuencias | 1 nota → 2 iguales → 2 vecinas → 3 vecinas → 3 con salto → 5 dedos → frase → canción |
| Dominio | Lo define §2. La cantidad tocada nunca lo prueba |

**Pulso [E]:** los niños de 2 a 7 años tocan solos a unos 400–500 ms por golpe (120–150 por minuto), y siguen un pulso externo solo si se parece al suyo; frenar les cuesta más ([Frontiers in Psychology 2014](https://www.frontiersin.org/articles/10.3389/fpsyg.2014.01346/full)). Tic a 60 el primer día es difícil, no fácil. **[J]** En la 0.1 Tic sigue a David, y baja poco a poco: 105, 100, 88 y 76–66 en la 0.5; la 1.1 usa 60.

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
- **Avanza** si cumple su línea «Para avanzar» (§3). Eso abre la clase siguiente; **no** significa «dominada».
- **Salida amable [J]:** si no llega, la clase se repite **una vez y, si hace falta, otra** (máx. dos, Daniel), más corta y con algo nuevo cada vez. Después **avanza de todos modos** y lo débil entra al repaso (máx. 2 cosas). Nunca queda atascado.

## 3. Matriz de la fase 2 (24-dic-2026)
**Reemplaza** a las tablas viejas de la 0.1 (≈50), la 1.2 (≈306) y la 0.2–0.5 (75, 100, 125 y 150), que ya no valen. También manda sobre los números de `preludio-1.md` a `preludio-5.md` y `clase-2.md` a `clase-5.md`. No toca lo aprobado (0.1, 1.1, 1.2) ni §2.

**Cómo se lee.** *Pulsación*: una tecla pedida, sin repeticiones por error ni la tecla de «ya terminé». No es una nota distinta, ni un acierto, ni una habilidad. *Explora*: toca sin que se le explique. *Nueva*: lo que se enseña hoy y la pieza de hoy. *Refuerzo*: ya se enseñó. *Sola*: pedida con voz o partitura, sin luz ni muestra (§2.1); es parte del total, no se suma aparte. En las notas, `g` = una octava abajo, `a` = una octava arriba, «—» = blanca, «.» = negra con puntillo, *puño* = silencio.

### 3.1 Resumen
| Clase | Pulsaciones | Explora / nuevas / refuerzo | Solas | Min. en «Solo mirar» | Min. con un niño | Calentamiento | Propuesta de Diseño |
|---|---|---|---|---|---|---|---|
| **0.1** | 126 | 80 / 46 / 0 | 0 | 4,1 | 5,2–5,9 | 6 (brazo de fideo) | real |
| **0.2** | ≈143 | 40 / 56 / 47 | 12 | 5,1 | 6,5–7,2 | 23, ≈20 s | 145 |
| **0.3** | ≈166 | 31 / 78 / 57 | 23 | 5,7 | 7,3–8,2 | 24, ≈20 s | 170 |
| **0.4** | ≈189 | 55 / 97 / 37 | 22 | 6,1 | 7,8–8,8 | 18, ≈15 s | 195 |
| **0.5** | ≈203 | 13 / 64 / 126 | 21 | 6,0 | 7,7–8,6 | 28, ≈25 s | 220 |
| **1.1** | 295 | 49 / 246 / 0 (Sarah) | 0 | 11,8 | 15,1–16,9 | postura | real |
| **1.2** | 351 | 2 / 110 / 239 | 28 | 11,1 | 14,2–15,9 | 36, ≈55 s | real |
| **1.3** | 352 | 2 / 208 / 142 | 43 | 10,6 | 13,6–15,2 | 46, ≈45 s | 400 |
| **1.4** | 377 | 2 / 130 / 245 | 58 | 10,0 | 12,8–14,3 | 46, ≈40 s | 440 |
| **1.5** | 395 | 2 / 174 / 219 | 69 | 9,8 | 12,5–14,0 | 46, ≈40 s | 480 |

- **Medido [C]:** las tres aprobadas se corrieron en «Solo mirar» el 24-dic: 0.1 en 4:24, 1.1 en 12:35 y 1.2 en 11:41. La tabla les resta la hora del lápiz (≈0:17, ≈0:48 y ≈0:35).
- **Contado [C]:** 0.1 = 4 + 6 + 16 + 18 + 16 + 32 + 21 + 12 + 1 = **126** (los 21 de «Yo te imito» dependen del niño). 1.1 = 7 + 42 + 49 + 56 + 22 + 21 + 98 = **295**. 1.2 = 2 + 6 + 36 + 8 + 31 + 48 + 2 + 17 + 36 + 12 + 54 + 49 + 49 + 1 = **351** (el código dice ≈355).
- **Estimado [J]:** las nuevas usan los tiempos del código (cada voz, eco, pulso y vuelta) más 1:00–1:45 de historia y saludo. El mismo cálculo da 10:53 para la 1.2 sin lápiz; real, 11:06. La columna «con un niño» usa ×1,28–1,43 (simulación del 15-dic); nadie lo ha medido con Sarah y David.
- **El techo es la 1.2.** Con ese factor un niño lento ya roza o pasa los 15 min en la 1.1 y la 1.2. Por eso ninguna nueva dura más que ella: a su ritmo (1,9 s por pulsación) 400–480 pedirían 12:40–15:10 en «Solo mirar», y 16–22 min reales.
- **Margen (Juego, 24-dic, supuesto sin medir con niños):** un niño «lento» (piensa 2,5 s, a veces 10) tarda ×1,8–2,4: 0.1 ≈8 min, 1.1 ≈22, 1.2 ≈28. Cada clase necesita una salida corta que acorte vueltas cuando el niño va lento, y medirlo con David y Sarah antes de fijar más pulsaciones.
- **Solas:** 28 en la 1.2 → 43 → 58 → 69. Esto es lo que debe crecer. El registro mostrará más, porque también cuenta como «sola» cada nota de canción tocada con partitura antes de que se encienda (hasta 75 en la 1.2). Para comparar clases, usar solo las pedidas como prueba.

**Cuentas reales (Diseño, 24-dic, niño simulado que acierta):** pedidas: 0.4 = 172 (meta 189), 0.5 = 190 (meta 203), 1.5 = 386 (meta 395). Tocadas en total: 0.3 = 149, 1.4 = 372. La curva sigue subiendo y no se rellena (Daniel: sin inflar).
**Repertorio construido:** la 1.3 va sin Diabelli; la 1.4 sin «Au clair de la lune» y con Diabelli c. 1–16; la 1.5 sin Estrellita, con el Himno, también una octava arriba.

### 3.2 Qué cambia frente a la propuesta de Diseño
- **0.2 y 0.3:** quedan casi igual (143 y 166).
- **0.4 (195 → 189) y 0.5 (220 → 203):** hay tiempo de sobra, pero llegar al número pedía repetir lo mismo. Lo que falta para la 1.1 no son pulsaciones: son la cadena larga, el eco de tres y el pulso a 66.
- **1.3 (400 → 352):** sin Estrellita se van 167 pulsaciones rápidas (≈1 s cada una) y entran silencios, que gastan tiempo sin sumar. No baja de la 1.2 y sus solas suben de 28 a 43.
- **1.4 (440 → 377) y 1.5 (480 → 395):** cada clase crece ≈20–25 con algo distinto. El tope de 15 min dejaría sumar unas 30 más, pero hoy eso sería otra vuelta igual y se come el margen del niño que duda. A 440–480 no se llega dentro de los 15 min con lectura y silencios.

### 3.3 Calentamiento: la misma rutina, un poco más cada día
Orden fijo: **derecha → izquierda → se turnan → en otra octava → más rápido.** Solo la escala de cinco dedos, que sube y baja.
| Clase | Qué se agrega |
|---|---|
| 0.1 | Brazo de fideo: una mano, la otra |
| 0.2 | Tres dedos, cada mano, por turnos y arriba |
| 0.3 | Cuatro notas seguidas; una mano contesta a la otra |
| 0.4 | Cinco dedos, cada mano |
| 0.5 | Cinco dedos que pasan de una mano a la otra |
| 1.2 | Cinco dedos con número; arriba, más rápido, suave |
| 1.3 | Izquierda, turnos, arriba, más rápido; después, sin parar con Tic a 80 |
| 1.4 | Lo mismo, ligado y con Tic a 88 |
| 1.5 | En tres casas del teclado, con Tic a 92 |

Máximo un minuto seguido. **Sin tensión:** brazo de fideo antes, mano redonda, y si se cansa o golpea se salta la vuelta rápida. Dedo y mano no se miden por MIDI (la octava grave es solo un indicio). Patrones más variados (terceras, giros) salen de una edición antigua, sin decirle al niño de dónde; esa edición está por elegir y cotejar.

### 3.4 De la 0.5 a la 1.1
| La 1.1 pide | Lo trae de |
|---|---|
| Eco de tres notas hasta SOL, con final largo | 0.3 (vecinas), 0.4 (salto), 0.5 (seis frases, distintas a las de la 1.1) |
| Seguir 49 notas con luz | Cadena de 9 (0.3), 13 en dos partes (0.4), 25 seguidas (0.5) |
| DO RE MI RE con Tic a 60; 16 golpes seguidos | 0.4 a 88; 0.5 a 76 y a 66 |
| Salto DO–SOL, y LA | 0.4 y 0.5; LA con luz en la cadena de la 0.5 |
| Encontrar DO junto a dos negras | 0.3 (grupos) y 0.5 (nombre y tres casas) |
| Tocar una pieza hasta el final | Diabelli n.º 1, c. 1–8, en la 0.5 |

**RE y MI con nombre, y el silencio, no hacen falta antes:** la 1.1 enseña los nombres y la 1.3 el silencio. No se toca DO DO SOL SOL seguido en ningún Preludio: Estrellita se estrena en la 1.1.

**0.6, 0.7 y 0.8:** los guiones se guardan, pero **salen del camino obligatorio**: de la 0.5 se pasa a la 1.1. La 0.5 ya recoge su eco de tres, su cadena larga y su concierto. Quedan como puente si David repitió la 0.5 dos veces y todavía no sigue la cadena. Sus conteos viejos (180, 210, 240) no valen hasta que se rehagan. **Falta el sí de Daniel**, que el 15-dic aprobó ocho.

### 3.5 Las aprobadas
- **0.1 · Llega Tic (126).** Explora todo: no hay refuerzo ni nada solo. Enseña: una tecla suena, y azul es «tócala». Avanza si tocó algo en 5 de sus 8 momentos de piano. Nada puede quedar «lograda» ese día.
- **1.1 · El cuaderno de Bach (295).** Enseña el pulso, la negra y DO RE MI. Explora: FA, SOL, LA y la blanca. Refuerza (David): eco, cadena, casita del DO, Tic. Casi no tiene solas: RE y MI se encienden enseguida, así que quedan «en camino». Avanza con 39 de 49 notas bien en la mejor vuelta de Estrellita, con luz o sin ella.
- **1.2 · El sonido largo (351).** Enseña la blanca. Refuerza nombres, cinco dedos, pulso y Estrellita. Ya hace solo: seguir la luz y el eco de tres. Solas: 6 nombres en frío + 8 de «esto ya lo sabes» + 2 blancas sin barra + 12 leídas = 28. Avanza con ≥4 blancas bien sostenidas en «Mira, y toca», y Estrellita terminada.
- **Por arreglar en la 1.2 [C]:** «El pulso y el comienzo» llama `E.cancion(0,15)` y corta Estrellita **antes de su DO final** (la frase tiene 16 notas, no 15). Con `0,16` queda completa, y la clase suma 352.

### 3.6 Clases 0.2 a 0.5 (solo Tic y Sansón)
#### 0.2 · Arriba y abajo — 143 pulsaciones
- **Explora:** Mano izquierda, turnos entre manos, tres casas del teclado. **Enseña:** Arriba es agudo, abajo es grave. **Refuerza:** Sigue la luz, Tic, bolitas. **Ya hace solo:** Toca una tecla cuando se la piden; espera su turno.
- Tic a ≈105, cerca de su paso. «Arriba» = del DO agudo (72) para arriba; «abajo» = del SI (59) para abajo: así el DO grave vale. Cada SOL SOL es literal: tiempos 2 y 3 de los c. 2, 4, 10 y 12; se toca una octava arriba o abajo del original.

| # | Ejercicio | Voz | Notas | Guía | Es | Puls. |
|---|---|---|---|---|---|---|
| 1 | Hola | «Toca una tecla.» | 2 cualesquiera | libre | explora | 2 |
| 2 | Calentar | «Una mano. La otra. Por turnos. Arriba.» | DO RE MI RE DO · DOg REg MIg REg DOg · DOg DO DOg DO DOg DO DOg DO · DOa REa MIa REa DOa | luz | explora | 23 |
| 3 | Lo de ayer | «Sigue la luz.» | DO RE MI RE DO · MI RE DO RE MI · DO MI SOL MI DO | luz | refuerzo | 15 |
| 4 | Arriba y abajo | «Arriba, conmigo.» · «Abajo, con Sansón.» | 3 arriba · 3 abajo · 2 arriba · 2 abajo | luz | nueva | 10 |
| 5 | ¿Tic o Sansón? | «Escucha, y contesta.» | abajo · arriba · arriba · abajo · arriba · abajo · abajo · arriba | oído | nueva | 8 |
| 6 | Toca arriba, toca abajo | «Toca arriba.» «Toca abajo.» | arriba · abajo · abajo · arriba · abajo · arriba, 2 cada vez | **sola** | nueva | 12 |
| 7 | Eco de dos casas | «Lo mismo que yo.» | DOg DOa · DOa DOg · DOg DOg DOa · DOa DOa DOg | eco | nueva | 10 |
| 8 | Con Tic | «Una tecla, un tic.» · «Cuatro arriba, cuatro abajo.» | 16 cualesquiera · 4 arriba y 4 abajo, ×2 | voz, libre | refuerzo | 32 |
| 9 | Yo te imito | «Toca lo que quieras, y yo te imito.» | 4 turnos (≈3,5 cada uno) | libre | explora | 14 |
| 10 | Minueto de Petzold, c. 1–16 | «Yo empiezo. Tú contestas.» | SOLa SOLa ×4 · SOLg SOLg ×4 | luz | nueva | 16 |
| 11 | Cierre | «Una tecla, y cerramos.» | 1 cualquiera | libre | explora | 1 |
| | | | | | **Total** | **143** |

- **Suma:** 40 explora + 56 nuevas + 47 refuerzo = 143. Solas: 12. Teclas distintas: 12. Calentamiento: 23 pulsaciones, ≈20 s.
- **Para avanzar:** ¿Tic o Sansón? ≥6 de 8, o ≥9 de 12 en «toca arriba, toca abajo».
- **Si se alarga, se quita primero:** «Yo te imito» y la 3.ª fila de «Calentar».

#### 0.3 · Trenes de dos y de tres — 166 pulsaciones
- **Explora:** Ecos de dos y tres teclas vecinas; blancas largas sin nombre. **Enseña:** Negras de a dos y de a tres. **Refuerza:** Arriba y abajo (en frío), manos por turnos, Tic. **Ya hace solo:** Sigue la luz y las bolitas.
- Tic a 100. El tren se toca de a una tecla, en orden. En Diabelli la música espera cada nota.

| # | Ejercicio | Voz | Notas | Guía | Es | Puls. |
|---|---|---|---|---|---|---|
| 1 | Hola | «Toca una tecla.» | 2 cualesquiera | libre | explora | 2 |
| 2 | En frío: arriba y abajo | «Toca abajo.» «Toca arriba.» | abajo · arriba · arriba · abajo, 2 cada vez | **sola** | refuerzo | 8 |
| 3 | Calentar | «Una mano. La otra. Por turnos.» | DO RE MI RE ×2 · DOg REg MIg REg ×2 · DOg REg DO RE ×2 | luz | refuerzo | 24 |
| 4 | Los trenes | «Negras de a dos.» · «Negras de a tres.» | DO#g RE#g · DO# RE# · DO#a RE#a · FA#g SOL#g LA#g · FA# SOL# LA# · FA# SOL# LA# | luz | nueva | 15 |
| 5 | ¿Dos o tres? | «Escucha, y toca igual.» | trenes de 2 · 3 · 3 · 2 · 3 · 2 | oído | nueva | 15 |
| 6 | Toca dos, toca tres | «Toca dos.» «Toca tres.» | trenes de 2 · 3 · 2 · 3 · 3 · 2, donde quiera | **sola** | nueva | 15 |
| 7 | El tren camina | «Un vagón, un tic.» | DO# RE# DO# RE# ×2 · FA# SOL# LA# SOL# ×2 | luz | nueva | 16 |
| 8 | Teclas vecinas | «Lo mismo que yo.» | DO RE · RE DO · RE MI · MI RE · DO RE DO · MI RE MI | eco | explora | 14 |
| 9 | Cadena con bolitas | «Sigue la luz.» | DO RE MI RE DO RE MI RE DO | luz | refuerzo | 9 |
| 10 | Con Tic, arriba y abajo | «Con Tic.» | 8 arriba · 8 abajo | voz, libre | refuerzo | 16 |
| 11 | Yo te imito | «Toca lo que quieras, y yo te imito.» | 4 turnos | libre | explora | 14 |
| 12 | Diabelli op. 149 n.º 1, c. 1–8 | «Yo empiezo. Tú tocas el final.» | MI— RE— DO— · MI— FA— SOL— FA— MI— RE— DO— ×2 | luz | nueva | 17 |
| 13 | Cierre | «Una tecla, y cerramos.» | 1 cualquiera | libre | explora | 1 |
| | | | | | **Total** | **166** |

- **Suma:** 31 explora + 78 nuevas + 57 refuerzo = 166. Solas: 23. Teclas distintas: 20. Calentamiento: 24 pulsaciones, ≈20 s.
- **Para avanzar:** ¿Dos o tres? ≥4 de 6, o «toca dos, toca tres» ≥4 de 6 trenes.
- **Si se alarga, se quita primero:** «Yo te imito» y luego «Con Tic, arriba y abajo».

#### 0.4 · Fuerte y suave — 189 pulsaciones
- **Explora:** Cinco dedos que suben y bajan, salto DO–SOL, DO RE MI RE con Tic. **Enseña:** Fuerte y suave, con el brazo. **Refuerza:** Trenes (en frío), cadenas, imitar. **Ya hace solo:** Arriba y abajo; una tecla por tic a su paso.
- Tic a 88. Haydn está en DO: es literal, sin transportar. Tres vueltas distintas: con muestra, a su paso, y con la orquesta. Medir fuerza: suave <55, fuerte 80–115.

| # | Ejercicio | Voz | Notas | Guía | Es | Puls. |
|---|---|---|---|---|---|---|
| 1 | Hola | «Toca una tecla.» | 2 cualesquiera | libre | explora | 2 |
| 2 | En frío: dos y tres | «Toca tres.» «Toca dos.» | trenes de 3 · 2 · 2 · 3 | **sola** | refuerzo | 10 |
| 3 | Calentar: cinco dedos | «Una mano. La otra.» | DO RE MI FA SOL FA MI RE DO · DOg REg MIg FAg SOLg FAg MIg REg DOg | luz | explora | 18 |
| 4 | Pluma y tambor | «Suave, así.» · «Fuerte, así.» | DO RE MI (suave) ×2 · DO RE MI (fuerte) ×2 | eco | nueva | 12 |
| 5 | ¿Fuerte o suave? | «Escucha, y toca igual.» | suave · fuerte · fuerte · suave · fuerte · suave · suave · fuerte | oído | nueva | 8 |
| 6 | Toca suave, toca fuerte | «Toca suave.» «Toca fuerte.» | suave · fuerte · suave · suave · fuerte · fuerte, 2 cada vez | **sola** | nueva | 12 |
| 7 | Sansón duerme | «Suave, con Tic.» · «¡Despiértalo!» | 16 suaves · 4 fuertes | voz, libre | nueva | 20 |
| 8 | Eco de tres, con salto | «Lo mismo que yo.» | DO RE MI · MI RE DO · RE MI RE · DO SOL DO · SOL DO SOL · MI SOL MI | eco | explora | 18 |
| 9 | Cadena con bolitas | «Sigue la luz.» | DO RE MI FA SOL MI DO · DO SOL DO SOL MI DO | luz | refuerzo | 13 |
| 10 | DO RE MI RE con Tic | «Una tecla, un tic.» | DO RE MI RE ×4 | luz | explora | 16 |
| 11 | Yo te imito | «Fuerte o suave, como quieras.» | 4 turnos | libre | refuerzo | 14 |
| 12 | Haydn, Sinfonía 94, II, c. 1–16 | «Suave, suave… y ¡sorpresa!» | DO DO MI MI SOL SOL MI · DO DO MI MI SOL SOL MI (más suave) · SOLg (fuerte, c. 16): todo ×3 | luz | nueva | 45 |
| 13 | Cierre | «Una tecla suave, y cerramos.» | 1 cualquiera | libre | explora | 1 |
| | | | | | **Total** | **189** |

- **Suma:** 55 explora + 97 nuevas + 37 refuerzo = 189. Solas: 22. Teclas distintas: 10. Calentamiento: 18 pulsaciones, ≈15 s.
- **Para avanzar:** ¿Fuerte o suave? ≥6 de 8, o «toca suave, toca fuerte» ≥4 de 6 pedidos.
- **Si se alarga, se quita primero:** La 3.ª vuelta de Haydn (−15) y luego «Yo te imito».

#### 0.5 · La casita del DO — 203 pulsaciones
- **Explora:** DO MI SOL, la cadena de 25, tocar LA, una pieza entera. **Enseña:** DO, con nombre y en tres casas. **Refuerza:** Todo lo anterior: cinco dedos, eco de tres, Tic, fuerza, Haydn. **Ya hace solo:** Sigue la luz sin parar; termina una frase; imita y espera.
- Primer nombre de nota. Diabelli va tres veces y las tres cambian: con muestra, a su paso y con Tic.

| # | Ejercicio | Voz | Notas | Guía | Es | Puls. |
|---|---|---|---|---|---|---|
| 1 | Hola | «Toca una tecla.» | 2 cualesquiera | libre | explora | 2 |
| 2 | En frío: lo que ya sabe | «Toca suave.» «Toca arriba.» «Toca fuerte.» «Toca abajo.» | 2 cada vez | **sola** | refuerzo | 8 |
| 3 | Calentar: cinco dedos | «Una mano. La otra. Se turnan.» | DO RE MI FA SOL FA MI RE DO · DOg REg MIg FAg SOLg FAg MIg REg DOg · DO RE MI FA SOL SOLg FAg MIg REg DOg | luz | refuerzo | 28 |
| 4 | La casita | «Junto a las dos negras: DO.» | DO DO · DOg DOg · DOa DOa | luz | nueva | 6 |
| 5 | Busca un DO | «Busca un DO.» «Otro.» | DO en cualquier casa: medio · abajo · arriba · abajo · medio · arriba | **sola** | nueva | 6 |
| 6 | Todos los DO | «Todos los DO, subiendo.» · «Bajando.» | DOg DO DOa · DOa DO DOg | **sola** | nueva | 6 |
| 7 | Eco de tres | «Lo mismo que yo.» | MI RE DO— · RE DO RE— · FA MI RE— · SOL FA MI— · DO MI SOL— · SOL MI DO— | eco | refuerzo | 18 |
| 8 | DO RE MI RE con Tic | «Una tecla, un tic.» (a 76) · «Más despacio.» (a 66) | DO RE MI RE ×4 · DO RE MI RE ×4 | luz | refuerzo | 32 |
| 9 | Cadena larga | «Sigue la luz, hasta el final.» | DO RE MI FA SOL LA SOL FA MI RE DO MI SOL MI DO RE MI FA SOL LA SOL FA MI RE DO | luz | refuerzo | 25 |
| 10 | Yo te imito | «Toca lo que quieras, y yo te imito.» | 3 turnos | libre | explora | 11 |
| 11 | Concierto 1: Haydn, c. 1–16 | «Suave… y ¡sorpresa!» | DO DO MI MI SOL SOL MI ×2 · SOLg | luz | refuerzo | 15 |
| 12 | Concierto 2: Diabelli n.º 1, c. 1–8 completo | «Toda la pieza.» · «Con Tic.» | DO— RE— MI— DO— RE— MI— FA— RE— MI— FA— SOL— FA— MI— RE— DO— ×3 | luz | nueva | 45 |
| 13 | Cierre | «Busca un DO, y cerramos.» | DO | **sola** | nueva | 1 |
| | | | | | **Total** | **203** |

- **Suma:** 13 explora + 64 nuevas + 126 refuerzo = 203. Solas: 21. Teclas distintas: 12. Calentamiento: 28 pulsaciones, ≈25 s.
- **Para avanzar:** Busca un DO ≥4 de 6, y llega al final de la cadena de 25 y de Diabelli (con luz vale).
- **Si se alarga, se quita primero:** «Yo te imito» y luego una vuelta de Diabelli.

### 3.7 Clases 1.3 a 1.5
#### 1.3 · El silencio — 352 pulsaciones
- **Explora:** Mano izquierda sola con una canción; tocar arriba, muy suave. **Enseña:** El silencio: dura un tic, con el puño cerrado. **Refuerza:** DO RE MI, la blanca, cinco dedos, eco, Tic. **Ya hace solo:** Seguir la luz, terminar una canción, encontrar DO.
- Sin Estrellita. Entre la 1.ª y la 2.ª vuelta de A y la última, Bach toca la parte del medio (c. 9–12), que baja hasta SOL y no cabe en su mano. Los silencios de los c. 4 y 8 son de la edición: negra y blanca; el puño se queda cerrado hasta volver a tocar.

| # | Ejercicio | Voz | Notas | Guía | Es | Puls. |
|---|---|---|---|---|---|---|
| 1 | Saludo | «Toca una tecla.» | 2 cualesquiera | libre | explora | 2 |
| 2 | En frío: nombres | «Toca DO.» «MI.» … | DO MI RE MI DO RE | **sola** | refuerzo | 6 |
| 3 | En frío: la blanca | «Mira, y toca.» | RE DO MI— · DO MI RE— | **sola** | refuerzo | 6 |
| 4 | Despertar los dedos | «Derecha. Izquierda. Se turnan. Arriba. Más rápido.» | DO RE MI FA SOL FA MI RE DO · DOg REg MIg FAg SOLg FAg MIg REg DOg · DO RE MI FA SOL SOLg FAg MIg REg DOg · DOa REa MIa FAa SOLa FAa MIa REa DOa · DO RE MI FA SOL FA MI RE DO | eco | refuerzo | 46 |
| 5 | Cinco dedos con Tic | «Sin parar, con Tic.» | DO RE MI FA SOL FA MI RE ×3 | luz | refuerzo | 24 |
| 6 | Descubrir el silencio | «Tres sonidos, y puño.» | DO RE MI puño ×2 · MI RE DO puño ×2 | eco | nueva | 12 |
| 7 | El silencio, con Tic | «Tic sigue. Tú descansas.» | DO RE MI puño ×2 · DO puño MI puño ×2 | luz | nueva | 10 |
| 8 | Ecos con puño y con blanca | «Lo mismo que yo.» | MI FA SOL— · SOL FA MI puño · DO MI DO— · RE FA RE puño · SOL MI DO— · MI RE MI puño · FA MI RE— · DO RE DO puño | eco | refuerzo | 24 |
| 9 | Leer · 1.ª, con muestra | «Mira, y toca.» | DO RE MI puño · MI puño RE puño · DO puño MI RE · RE RE DO puño · SOL MI DO puño | eco | nueva | 14 |
| 10 | Leer · 2.ª, sin muestra | «Lee. Yo te escucho.» | DO RE MI puño · MI puño RE puño · DO puño MI RE · RE RE DO puño · SOL MI DO puño | **sola** | nueva | 14 |
| 11 | Leer · 3.ª, con Tic | «Con Tic.» | DO RE MI puño · MI puño RE puño · DO puño MI RE · RE RE DO puño · SOL MI DO puño | luz | nueva | 14 |
| 12 | Nombres otra vez | «Toca RE.» … | RE DO MI DO RE MI | **sola** | refuerzo | 6 |
| 13 | Diabelli n.º 1, c. 1–8 | «Todas son blancas.» · «Con Tic.» | DO— RE— MI— DO— RE— MI— FA— RE— MI— FA— SOL— FA— MI— RE— DO— ×2 | canción | refuerzo | 30 |
| 14 | Canción de luna · a pedazos | «Una canción. Lo mismo que yo.» | DO DO DO RE · MI— RE— · DO MI RE RE · DO puño | eco | nueva | 11 |
| 15 | Canción de luna · solo | «Mira, y toca.» | DO DO DO RE MI— RE— DO MI RE RE DO | **sola** | nueva | 11 |
| 16 | Canción de luna · mano izquierda, abajo | «La otra mano, abajo.» | DOg DOg DOg REg MIg— REg— DOg MIg REg REg DOg ×2 | luz | nueva | 22 |
| 17 | Canción de luna · completa, a su paso | «Toda. El medio lo toca Bach.» | DO DO DO RE MI— RE— DO MI RE RE DO ×3 | canción | nueva | 33 |
| 18 | Canción de luna · completa, con Tic | «Con Tic. Los silencios, con el puño.» | DO DO DO RE MI— RE— DO MI RE RE DO ×3 | canción | nueva | 33 |
| 19 | Canción de luna · arriba y suave | «Arriba, muy suave.» | DOa DOa DOa REa MIa— REa— DOa MIa REa REa DOa ×3 | canción | nueva | 33 |
| 20 | Cierre | «Un DO, y silencio.» | DO puño | luz | nueva | 1 |
| | | | | | **Total** | **352** |

- **Suma:** 2 explora + 208 nuevas + 142 refuerzo = 352. Solas: 43. Teclas distintas: 15. Calentamiento: 46 pulsaciones, ≈45 s.
- **Para avanzar:** ≥4 de 6 puños de «Leer · 2.ª» sin ninguna nota, y termina la canción una vez. (Lograda: ≥5 de 6, §2.3.).
- **Si se alarga, se quita primero:** «Arriba y suave» (−33) y luego un renglón de «Leer · 3.ª».

#### 1.4 · Cinco dedos, cinco notas — 377 pulsaciones
- **Explora:** Ligar los cinco dedos; contar los silencios largos. **Enseña:** FA y SOL, con nombre. **Refuerza:** Silencio (en frío), blanca, cinco dedos, canción de luna, Diabelli. **Ya hace solo:** DO, RE y MI; Estrellita a su paso.
- Estrellita vuelve con lo que aprendió en la 1.3: toca dos compases, **descansa cuatro tics con el puño** mientras toca Mozart, y vuelve a entrar. Son dos nombres nuevos (excepción a «máx. uno»): SOL primero, luego FA; los dedos ya los tocan desde la 0.4.

| # | Ejercicio | Voz | Notas | Guía | Es | Puls. |
|---|---|---|---|---|---|---|
| 1 | Saludo | «Toca una tecla.» | 2 cualesquiera | libre | explora | 2 |
| 2 | En frío: nombres | «Toca MI.» … | MI DO RE DO MI RE | **sola** | refuerzo | 6 |
| 3 | En frío: el silencio | «Mira, y toca.» | DO puño RE MI · MI RE DO puño · DO puño DO puño | **sola** | refuerzo | 8 |
| 4 | Despertar los dedos | «Derecha. Izquierda. Se turnan. Arriba. Más rápido.» | DO RE MI FA SOL FA MI RE DO · DOg REg MIg FAg SOLg FAg MIg REg DOg · DO RE MI FA SOL SOLg FAg MIg REg DOg · DOa REa MIa FAa SOLa FAa MIa REa DOa · DO RE MI FA SOL FA MI RE DO | eco | refuerzo | 46 |
| 5 | Cinco dedos con Tic | «Sin parar, con Tic.» | DO RE MI FA SOL FA MI RE ×3 | luz | refuerzo | 24 |
| 6 | SOL y FA | «El dedo cinco: SOL.» · «El cuatro: FA.» | SOL SOL · FA FA | luz | nueva | 4 |
| 7 | Nombres nuevos | «Toca SOL.» «FA.» … | SOL FA SOL FA DO SOL FA MI | **sola** | nueva | 8 |
| 8 | Ecos con FA y SOL | «Lo mismo que yo.» | MI FA SOL— · SOL FA MI— · FA SOL FA puño · DO FA SOL— · RE FA MI puño · SOL MI FA— · SOL DO SOL puño · FA RE FA— | eco | nueva | 24 |
| 9 | Leer · 1.ª, con muestra | «Mira, y toca.» | MI FA SOL puño · SOL FA MI puño · FA puño SOL puño · SOL MI FA— · DO SOL FA puño · FA RE SOL puño | eco | nueva | 17 |
| 10 | Leer · 2.ª, sin muestra | «Lee. Yo te escucho.» | MI FA SOL puño · SOL FA MI puño · FA puño SOL puño · SOL MI FA— · DO SOL FA puño · FA RE SOL puño | **sola** | nueva | 17 |
| 11 | Leer · 3.ª, con Tic | «Con Tic.» | MI FA SOL puño · SOL FA MI puño · FA puño SOL puño · SOL MI FA— · DO SOL FA puño · FA RE SOL puño | luz | nueva | 17 |
| 12 | Las cinco, mezcladas | «Toca FA.» … | FA DO SOL RE FA MI SOL FA SOL RE | **sola** | nueva | 10 |
| 13 | Canción de luna, completa | «Tu canción de luna.» | DO DO DO RE MI— RE— DO MI RE RE DO ×3 | canción | refuerzo | 33 |
| 14 | Diabelli n.º 1, c. 1–16 | «Hoy sigue.» | DO— RE— MI— DO— RE— MI— FA— RE— MI— FA— SOL— FA— MI— RE— DO— · RE— MI— FA— RE— MI— FA— SOL— MI— FA— MI— RE— DO— RE— MI— RE— | canción | refuerzo | 30 |
| 15 | Estrellita · c. 5–8, sin luz | «FA, FA, MI, MI…» | FA FA MI MI RE RE MI DO— | **sola** | nueva | 8 |
| 16 | Estrellita · por turnos | «Tocas dos compases. Descansas dos. Vuelves a entrar.» | DO DO SOL SOL · FA FA MI MI · SOL SOL FA FA · SOL SOL FA FA · DO DO SOL SOL · FA FA MI MI | canción | nueva | 24 |
| 17 | Estrellita · completa, a su paso | «Toda la canción.» | las 49 notas | canción | refuerzo | 49 |
| 18 | Estrellita · completa, con Tic | «Con Tic.» | las 49 notas | canción | refuerzo | 49 |
| 19 | Cierre | «Un SOL largo, y cerramos.» | SOL— | **sola** | nueva | 1 |
| | | | | | **Total** | **377** |

- **Suma:** 2 explora + 130 nuevas + 245 refuerzo = 377. Solas: 58. Teclas distintas: 16. Calentamiento: 46 pulsaciones, ≈40 s.
- **Para avanzar:** FA ≥4 de 6 y SOL ≥4 de 6 sin luz (sumando las dos rondas), y termina Estrellita. (Lograda: ≥5 de 6.).
- **Si se alarga, se quita primero:** «Leer · 3.ª» (−17) y luego «Canción de luna».

#### 1.5 · El DO del medio — 395 pulsaciones
- **Explora:** Mano izquierda con melodía entera; corcheas del puntillo, de oído. **Enseña:** El DO del medio y sus casas grave y aguda. **Refuerza:** Las cinco notas, silencio, blanca, Diabelli, Estrellita. **Ya hace solo:** Cinco dedos en cualquier casa; canción de luna; seguir a Tic.
- El Himno empieza con **blanca**, como lo escribió Beethoven (no con dos negras). La corchea de los c. 95 y 99 se toca de oído, como la semicorchea de Estrellita: no se nombra. Abajo suena en la zona de los chelos, que son los que lo tocan primero.

| # | Ejercicio | Voz | Notas | Guía | Es | Puls. |
|---|---|---|---|---|---|---|
| 1 | Saludo | «Toca una tecla.» | 2 cualesquiera | libre | explora | 2 |
| 2 | En frío: las cinco | «Toca SOL.» … | SOL FA DO MI FA RE SOL FA | **sola** | refuerzo | 8 |
| 3 | En frío: frases | «Mira, y toca.» | SOL FA puño MI · FA SOL MI— | **sola** | refuerzo | 6 |
| 4 | Despertar los dedos en tres casas | «En el medio. Abajo. Arriba. Se turnan. Más rápido.» | DO RE MI FA SOL FA MI RE DO · DOg REg MIg FAg SOLg FAg MIg REg DOg · DOa REa MIa FAa SOLa FAa MIa REa DOa · DO RE MI FA SOL SOLg FAg MIg REg DOg · DO RE MI FA SOL FA MI RE DO | eco | refuerzo | 46 |
| 5 | Cinco dedos con Tic | «Sin parar, con Tic.» | DO RE MI FA SOL FA MI RE ×2 · DOg REg MIg FAg SOLg FAg MIg REg | luz | refuerzo | 24 |
| 6 | El DO del medio | «Toca el DO del medio.» «Un DO abajo.» «Arriba.» | DO DOg DOa DO DOa DOg DO DOg | **sola** | nueva | 8 |
| 7 | ¿Grave o agudo? | «Escucha. Cinco dedos en esa casa.» | DOg REg MIg · DOa REa MIa · DOa REa MIa · DOg REg MIg | oído | nueva | 12 |
| 8 | Leer · 1.ª, con muestra | «Mira en qué casa.» | DOg puño DO puño · DO RE MI puño · DOa DO DOg puño · SOL FA MI RE | eco | nueva | 12 |
| 9 | Leer · 2.ª, sin muestra | «Lee. Yo te escucho.» | DOg puño DO puño · DO RE MI puño · DOa DO DOg puño · SOL FA MI RE | **sola** | nueva | 12 |
| 10 | Leer · 3.ª, con Tic | «Con Tic.» | DOg puño DO puño · DO RE MI puño · DOa DO DOg puño · SOL FA MI RE | luz | nueva | 12 |
| 11 | Canción de luna, con la izquierda | «Abajo, con la otra mano.» | DOg DOg DOg REg MIg— REg— DOg MIg REg REg DOg ×3 | canción | refuerzo | 33 |
| 12 | Himno · a pedazos | «Lo mismo que yo.» | MI— FA SOL · SOL FA MI RE · DO— RE MI · MI. RE RE— | eco | nueva | 13 |
| 13 | Himno · frase 1, solo | «Mira, y toca.» | MI— FA SOL SOL FA MI RE DO— RE MI MI. RE RE— | **sola** | nueva | 13 |
| 14 | Himno · frase 2, solo | «Cambia el final.» | MI— FA SOL SOL FA MI RE DO— RE MI RE. DO DO— | **sola** | nueva | 13 |
| 15 | Himno · abajo, como los chelos | «Así empieza: abajo.» | MIg— FAg SOLg SOLg FAg MIg REg DOg— REg MIg MIg. REg REg— · MIg— FAg SOLg SOLg FAg MIg REg DOg— REg MIg REg. DOg DOg— | luz | nueva | 26 |
| 16 | Himno · completo, a su paso | «Los dos pedazos.» | MI— FA SOL SOL FA MI RE DO— RE MI MI. RE RE— · MI— FA SOL SOL FA MI RE DO— RE MI RE. DO DO— | canción | nueva | 26 |
| 17 | Himno · completo, con Tic | «Con Tic.» | MI— FA SOL SOL FA MI RE DO— RE MI MI. RE RE— · MI— FA SOL SOL FA MI RE DO— RE MI RE. DO DO— | canción | nueva | 26 |
| 18 | Las cinco, mezcladas | «Toca RE.» … | RE SOL MI FA DO FA SOL RE | **sola** | refuerzo | 8 |
| 19 | Diabelli n.º 1, completo | «Toda la pieza.» | DO— RE— MI— DO— RE— MI— FA— RE— MI— FA— SOL— FA— MI— RE— DO— · RE— MI— FA— RE— MI— FA— SOL— MI— FA— MI— RE— DO— RE— MI— RE— · MI— FA— SOL— DO— FA— RE— MI— DO— RE— MI— FA— RE— MI— RE— DO— | canción | refuerzo | 45 |
| 20 | Estrellita, una vuelta | «Tu canción, con Tic.» | las 49 notas | canción | refuerzo | 49 |
| 21 | Cierre | «El DO del medio, y cerramos.» | DO | **sola** | nueva | 1 |
| | | | | | **Total** | **395** |

- **Suma:** 2 explora + 174 nuevas + 219 refuerzo = 395. Solas: 69. Teclas distintas: 16. Calentamiento: 46 pulsaciones, ≈40 s.
- **Para avanzar:** «El DO del medio» ≥6 de 8, y Himno frase 1 ≥10 de 13 notas sin luz.
- **Si se alarga, se quita primero:** Estrellita (−49) y luego Diabelli, tercera parte (−15).

## 4. Qué cambiar
### 4.1 En los ocho Preludios
1. **Quitar b-c1-118** («Ahora toca tú, y yo te imito.»), en P1, P2, P4, P6 y P7. Usar b-c1-148 o «Toca lo que quieras, y yo te imito.»
2. **Orden en voz en cada fila que pide tocar.** Hoy hay pasadas con «—» (P1.6, P2.7, P3.7, P4.7, P5.7, P6.7, P7.7) y ecos mudos (P7.4). Una orden de 2 a 4 palabras.
3. **Una sola luz para pedir: azul.** Fuera los bordes dorados de P3.4 (el dorado es «está sonando») y las zonas celeste y miel de P2.4.
4. **Colores de nota de la 1.1:** DO rojo, RE **naranja**, MI amarillo, solo en la bolita. P6 y P8 pintan RE y el dedo 2 de **azul**, que ahora significa «tócala»: cambiar también voces y hojas de lápiz.
5. **Nada se mueve mientras toca:** Tic no aletea y Sansón no camina con cada nota (P2.4); Sansón no abre el ojo a mitad de ejercicio (P4.6). Reaccionan al terminar.
6. **Elogio:** quitar las frases de cierre de bloque (b066, b067, b071, b073, b077, b078). Queda uno al final, si tocó. «Ojo, ahora cambia. Escucha primero.» (P3–P8) baja a «Escucha.»
7. **Tic:** la velocidad de §3.6, no 60 desde el primer día.
8. **Orden de la ayuda:** toda figura nueva pasa por luz → eco → sola.
9. **Pase:** reemplazar los umbrales por §2.5 y la línea «Para avanzar» de cada clase (§3).

### 4.2 Guiones que quedan viejos
- **P1–P5:** su historia sirve; sus notas, conteos y minutos los da §3. Salen de P2 «al revés», de P3 los racimos (el tren va tecla por tecla) y Türk, de P4 el «de tambor a pluma» y de P5 Türk.
- **P6–P8:** ver §3.4. Si se usan de puente: RE es naranja, «¿uno o dos?» mide el nombre de la nota y no el dedo, y el puño dura 4 compases como mucho.
- **`clase-3.md` a `clase-5.md`:** se quedan el silencio, FA y SOL, y el DO del medio. Cambia el repertorio (la 3 usaba K. 265 y su variación 1; la 5, los c. 5–8) y no hay «inventar dos minutos» dentro del conteo.
- **Partituras:** Petzold, Haydn, Diabelli y Au clair de la lune tienen edición a la vista pero **falta transcribirlas y que Daniel las firme**; del Himno falta bajar la edición. Ver `repertorio.md`.

## 5. Por comprobar
- **Regla de apertura:** la siguiente clase abre al cumplir «Para avanzar», o tras dos repeticiones; ya no exige «dominada» (cambiar en `CANON.md`).
- **Cuaderno:** el Preludio 8 no lo entrega Bach; David lo conoce, con su cuaderno, en la 1.1.
- **Registro:** «solo oyó» (`oido`) no cae en ninguna de las tres columnas de `registro-de-notas.md` §3. ¿Tic o Sansón?, ¿dos o tres?, ¿fuerte o suave? y ¿grave o agudo? son `oido`: que Juego diga dónde se ven. Aquí no se cuentan como solas.
- **Medir** con el niño simulado y con David: pulsaciones, minutos, y si 80 % es justo a los 4 años.
