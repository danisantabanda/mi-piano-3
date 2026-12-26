---
name: borrador-1.6-a-1.10
description: Tablas para construir las clases 1.7 a 1.10 (notas exactas, tipo de ejercicio, mecanismo, núcleo de 15 minutos) y la 1.6, ya construida; cuándo vuelve el Himno a la alegría
---
# Clases 1.6 a 1.10 · tablas de Pedagogía
Pedagogía, 26-dic-2026. Propuesta aprobada por Daniel. **1.7 a 1.10: listas para construir.** La 1.6 ya está en `c-1-6.js`; si algo no coincide, manda el código. Aquí va qué se toca, se lee y se comprueba; historia, escenas y sonido los pone Diseño.

**El recorrido:** saltar (1.6) → alcanzar LA (1.7) → oír y recordar (1.8) → leer un renglón (1.9) → leer una página (1.10).
**Notas:** `g` = octava abajo · `a` = octava arriba · «—» = blanca · «.» = con puntillo · *puño* = silencio · c. = compás · «/» separa frases · ↔ = Bach una y él la otra, y luego al revés (se cuentan las dos) · «notas 16–24» = posiciones de `E.cancion(16,24)`: la última no entra.

**Tipo** (los cuatro de `metodologia.md` §6)
| Tipo | Para seguir | Si no sale |
|---|---|---|
| explorar | Que toque algo; no hay error | Se le invita y se espera |
| demostrar | Que termine; nunca se exige tocar | — |
| guiado | Cada nota correcta (`firme:true`) | `paciencia`: luz, el maestro la toca, juntos. Después de una muestra no cuenta como leído |
| comprobar · ayer / hoy | Una vez, solo o con ayuda | La misma escalera; queda «en camino» y vuelve al otro día. Máximo dos `E.comprueba` por clase |

**Ayuda:** *luz* (tecla encendida) · *eco* (ve y oye la muestra; en su turno, sin luz) · *oído* (oye sin ver la tecla) · *sola* (sin luz) · *1.ª vista* (sin luz y sin haberlo oído ese día) · *ayuda tardía* (canción sin luz). En las tres últimas la luz llega a los 4 s, y más fuerte a los 7 s.

| Clase | Puls. | Solas | 1.ª vista | Oído | Ayuda tardía | Sin luz, en total | Min., niño que acierta | Núcleo, puls. | Núcleo, sin luz | Núcleo, min., niño que tarda |
|---|---|---|---|---|---|---|---|---|---|---|
| **1.6** | 384 | 43 | 10 | (en solas) | 48 | **101** | 12 | 171 | — | 16–18 |
| **1.7** | 372 | 46 | 15 | 0 | 42 | **103** | 12 | **120** | 52 | 13–14 |
| **1.8** | 354 | 30 | 16 | 40 | 55 | **141** | 12 | **124** | 87 | 13–15 |
| **1.9** | 381 | 32 | 16 | 0 | 90 | **138** | 13 | **124** | 52 | 13–15 |
| **1.10** | 387 | 62 | 17 | 16 | 115 | **210** | 13 | **127** | 90 | 13–15 |

- **Contado con un script** contra las notas de `obras.js` y `ejercicios.js`, sin repeticiones por error. Los totales cambian un poco frente a la propuesta (385, 374, 390, 392), y el «sin luz» de la 1.8 y la 1.10 sube porque ahora se cuenta el oído.
- **Los minutos son un cálculo, no una medida.** Salen de `curva-medida.md`: el que tarda gasta unos 4,1 s por pulsación, con sus errores, más 4,5 a 6 min de voces y respiración. **No incluyen el tiempo de pintar la hoja.** Hay que correr el medidor en cada clase nueva, y falta ver a Sarah y a David.
- **Núcleo:** lo marcado **sí** nunca se salta. Lo demás es opcional y va dentro de `if(!E.tarde(m))`; el `m` de cada fila es un punto de partida, para ajustar con el medidor. Así el que tarda termina hacia los 15 min, y el cierre amable de los 20 queda de reserva.
- **El orden es el de la tabla.** Diseño reparte las filas en escenas y puede juntar voces, pero no poner antes de una fila «comprobar» o «1.ª vista» algo que suene igual.

**Iguales en las cuatro:** lo de ayer va antes de las velas, en frío. Respirar → espalda → mano → velas → soplar (`V.sopla()`, siempre, aunque se salten las velas opcionales). Una sola vela cambia cada día. Al comprobar no hay números de dedo ni tarjetas a la vista (`M.numeros()`). Otra octava o la otra mano: siempre `hoja:false`, imitando o con luz. Nadie le dice al niño que algo quedó en camino. **Lápiz:** al final; si el niño va lento, la hoja se muestra y se pinta después, sin esperar en `E.avisa`.

## 1.6 · Paso o salto
> Ya construida (`c-1-6.js`). Se deja como referencia. Su núcleo (171) no cabe en 15 min para el que tarda: calculado, 16–18.
- **Objetivo:** Oír, tocar y leer si la melodía va a la tecla vecina o se brinca una. **Lo único nuevo:** el **salto** de línea a línea (DO–MI, MI–SOL). Notas y ritmos, todos conocidos.
- **Refuerza:** cinco notas, *blanca + 2 negras*, Luna y Diabelli con menos luz, mano izquierda. **Vuelve y cambia:** de la 1.5 vuelven «Pregunta y respuesta» (ahora con saltos) y Diabelli (se buscan sus saltos: MI–DO, FA–RE). De la 1.4, *mismas notas, otro ritmo*. Estrellita descansa.
- **Calentamiento:** respirar, espalda, mano, velas, soplar. **Cambia:** «se turnan» pasa a ser DO MI SOL MI DO. **Lectura:** peldaño 6, la dirección: repite, camina o salta. DO–SOL y los saltos de espacio a espacio (FA–RE) solo de oído.

| # | Ejercicio | Notas | Guía | Puls. |
|---|---|---|---|---|
| 1 | En frío | SOL RE FA DO MI FA SOL RE / SOL— FA MI (leído) | sola | 11 |
| 2 | Velas | derecha 9 / izquierda 9 / **saltan: DO MI SOL MI DO · DOg MIg SOLg MIg DOg** / arriba 9 / más rápido 9 | eco | 46 |
| 3 | Con Tic | DO RE MI FA SOL FA MI RE ×2 | luz | 16 |
| 4 | Imitar: camina, salta | DO RE DO RE / DO MI DO MI / MI FA MI— / MI SOL MI— / DO MI SOL MI DO / DO SOL DO— | eco | 22 |
| 5 | Cadena con saltos | DO RE MI SOL FA MI DO MI SOL ×2 | luz | 18 |
| 6 | Mismas notas, otro ritmo | DO MI SOL— / DO— MI SOL | eco | 6 |
| 7 | ¿Camina o salta? Escucha y repite | DO RE / DO MI / MI SOL / MI FA / SOL MI / SOL FA | oído | 12 |
| 8 | Pregunta y respuesta, y al revés | DO RE MI— ↔ MI RE DO— / DO MI SOL— ↔ SOL MI DO— | luz | 12 |
| 9 | Leer con muestra, y luego solo | DO DO RE— · MI MI FA FA · DO RE MI— · DO MI MI— · DO MI SOL— · SOL MI DO—: muestra 19, solo 19 | eco → sola | 38 |
| 10 | Leer sin oírlo antes · los mismos, con Tic | MI SOL FA MI / RE MI DO— ‖ DO MI SOL— / SOL MI DO— / MI SOL FA MI | **1.ª vista** ‖ luz | 17 |
| 11 | Nombres con saltos · Luna: ¿dónde salta? | SOL MI DO FA RE MI SOL DO ‖ DO MI RE RE DO | sola | 13 |
| 12 | Luna: completa (A, A, A) · Luna: completa, con Tic | a su paso 33 ‖ 33, la última más suave | ayuda tardía ‖ luz | 66 |
| 13 | Luna: A con la izquierda, abajo | 11 | luz | 11 |
| 14 | Diabelli: sus dos primeros saltos | DO— RE— MI— DO— / MI— FA— RE— MI— | eco | 8 |
| 15 | Diabelli c. 1–8 · Diabelli c. 1–8, izquierda, abajo | 15 | ayuda tardía ‖ luz | 30 |
| 16 | Diabelli entera | 45 | luz | 45 |
| 17 | Saludo · explorar · cierre | 2 teclas · «un camino que salte» ≈8 teclas, DO a SOL · DO MI DO— | libre; cierre sola | 13 |

- **Total: 384.** **Se comprueba:** ayer: SOL— FA MI. Hoy: MI SOL FA MI y RE MI DO—. Vale si el intervalo tocado es el escrito y el ritmo se reconoce. **Si va lento, primero se quita:** Luna con Tic (−33) y luego Diabelli con la izquierda (−15). **Núcleo:** filas 1, 2, 4, 9, 10, 11, 13, 17 = 171. **Prepara:** el salto DO–SOL y la mano abierta, que mañana llega a LA.

## 1.7 · La mano se estira
- **Objetivo:** llegar a LA con el dedo 5, volver, y leer LA. **Lo único nuevo:** **LA**: nombre, tecla y lugar escrito. La toca con luz desde la 1.1.
- **Vuelve y cambia:** Estrellita ahora se lee (c. 1–4). La Luna se toca una vez sin hoja: prepara la memoria de mañana. Diabelli, c. 9–16.
- **Una dificultad por fila:** LA llega primero con ritmos que ya sabe (3 notas, luego 11), después se nombra, y solo entonces se lee. A primera vista, solo SOL y LA, que son vecinas.

| # | Tipo | Ejercicio | Notas | Cómo | Ayuda | Puls. | Núcleo |
|---|---|---|---|---|---|---|---|
| 1 | explorar | Saludo | 2 teclas, las que quiera | `E.libres(2)` | libre | 2 | **sí** |
| 2 | comprobar · ayer | Nombres | MI SOL DO FA RE SOL | `E.nombres` | sola | 6 | **sí** |
| 3 | comprobar · ayer | Leer el salto de ayer | SOL MI FA SOL | `E.comprueba` | 1.ª vista | 4 | **sí** |
| 4 | demostrar | Respirar dos veces, espalda, mano | — | `E.postura([['respira','p05'],['espalda','espalda'],['mano','mano']])` | — | 0 | **sí** |
| 5 | guiado | Velas: derecha | DO RE MI FA SOL FA MI RE DO | `E.velas` + `E.eco` | eco | 9 | **sí** |
| 6 | guiado | Velas: izquierda | DOg REg MIg FAg SOLg FAg MIg REg DOg | `V.mueve(IZQ)` + `E.eco` | eco | 9 | **sí** |
| 7 | guiado | **El meñique se estira y vuelve** | SOL LA SOL | `E.eco`, `luz:true`; el 5 va de SOL a LA | luz | 3 | **sí** |
| 8 | guiado | **Vela que cambia: hasta LA y de vuelta**, solo derecha | DO RE MI FA SOL LA SOL FA MI RE DO | `V.mueve({…DER,69:5})` + `E.eco`, `luz:true` | luz | 11 | **sí** |
| 9 | guiado | Velas: una sube, la otra baja | DO RE MI FA SOL · SOLg FAg MIg REg DOg | `E.eco`, `respiro:[4,1.5]` | eco | 10 | si `!E.tarde(4.5)` |
| 10 | guiado | Velas: más rápido, y soplar | DO RE MI FA SOL FA MI RE DO | `E.eco`, `T:.36` | eco | 9 | si `!E.tarde(5)` |
| 11 | guiado | Corto y largo, con Tic | DO RE MI— · FA SOL FA— · MI RE DO— | `E.fraseTic`, `luz:'todas'` | luz | 9 | si `!E.tarde(5)` |
| 12 | guiado | Los saltos de ayer, cada mano | DO MI SOL MI DO · DOg MIg SOLg MIg DOg | `E.eco` | eco | 10 | si `!E.tarde(5)` |
| 13 | demostrar | **LA tiene nombre y lugar** | suena LA; se encienden nota y tecla | `E.presenta(69)` | — | 0 | **sí** |
| 14 | guiado | Tocar LA | LA LA | `E.sigue` | luz | 2 | **sí** |
| 15 | guiado | Imitar con LA | SOL LA SOL— / LA LA SOL SOL / FA SOL LA— / LA SOL FA— | `E.eco`, `largo:true` | eco | 13 | **sí** |
| 16 | comprobar · hoy | LA entre las otras | LA FA SOL LA DO LA MI LA RE LA | `E.nombres`; vale con 4 LA de 5 | sola | 10 | **sí** |
| 17 | guiado | Pregunta y respuesta, y al revés | SOL LA SOL— ↔ SOL FA MI— / DO DO SOL SOL ↔ LA LA SOL SOL | Bach con `M.toca`; él con `E.sigue` | luz | 14 | si `!E.tarde(7)` |
| 18 | guiado | Leer LA con muestra; luego solo | SOL LA SOL— (muestra y solo) | `E.eco` + `E.sigue`, `luz:'no'`, `ayuda:[4,7]` | eco → sola | 6 | **sí** |
| 19 | guiado | Otros dos, con muestra; luego solo | LA SOL FA— / FA SOL LA— (muestra y solo) | igual | eco → sola | 12 | si `!E.tarde(7.5)` |
| 20 | comprobar · hoy | **Leer LA sin oírlo antes** | LA SOL LA— | `E.comprueba` | 1.ª vista | 3 | **sí** |
| 21 | guiado | Otros dos a primera vista | SOL SOL LA SOL / LA LA SOL LA | `E.sigue`, `vista:1`, `luz:'no'`, `ayuda:[4,7]` | 1.ª vista | 8 | si `!E.tarde(8)` |
| 22 | guiado | Estrellita c. 1–2 y c. 3–4, con muestra | DO DO SOL SOL / LA LA SOL SOL | `E.eco`, con la hoja y `marca` | eco | 8 | **sí** |
| 23 | guiado | **Estrellita c. 1–4, solo** | DO DO SOL SOL · LA LA SOL SOL | `E.cancion(0,8)`, `luz:'no'`, `ayuda:[4,7]` | sola | 8 | **sí** |
| 24 | guiado | Estrellita c. 1–8, acompañado | notas 0–16 | `E.cancion(0,16)`, `luz:'no'`, `ayuda:[4,7]` | ayuda tardía | 16 | **sí** |
| 25 | guiado | Estrellita completa, a su paso | 49 notas | `E.cancion(0,49)`, `luz:'todas'` | luz | 49 | si `!E.tarde(9.5)` |
| 26 | guiado | Luna A, con la hoja | DO DO DO RE MI— RE— DO MI RE RE DO | `E.cancion(0,11)`, `luz:'no'`, `ayuda:[4,7]` | ayuda tardía | 11 | si `!E.tarde(10.5)` |
| 27 | guiado | Luna A, sin la hoja | la misma | igual, `hoja:false` | sola | 11 | si `!E.tarde(10.5)` |
| 28 | guiado | Diabelli c. 9–16 | notas 15–30 | `E.cancion(15,30)`, `luz:'no'`, `ayuda:[4,7]` | ayuda tardía | 15 | si `!E.tarde(11)` |
| 29 | guiado | Diabelli entera; el final, más suave | 45 notas | `E.cancion(0,45)`, `luz:'todas'` | luz | 45 | si `!E.tarde(11)` |
| 30 | guiado | Estrellita completa, con Tic | 49 notas | `E.aTempo`, `luz:'todas'` | luz | 49 | si `!E.tarde(11.5)` |
| 31 | demostrar | Hora del lápiz | — | `E.lapiz`, `E.avisa` | — | 0 | **sí** |
| 32 | explorar | «Llega hasta LA y vuelve» | 8 teclas, las que quiera | `E.libres(8)` | libre | 8 | **sí** |
| 33 | guiado | Cierre | LA SOL— | `E.sigue`, `luz:'no'`, `guia:'voz'`, `ayuda:[4,7]` | sola | 2 | **sí** |

- **Total: 372. Núcleo: 120.**
- **Se comprueba.** Ayer: SOL MI FA SOL. Hoy: 4 LA de 5 al primer intento, y LA SOL LA— sin oírlo antes. La app no ve si la mano se abrió bien ni qué dedo usó.
- **Ojo:** el salto DO–SOL de Estrellita se lee solo después de la muestra; todavía no se comprueba.
- **Falta en el código:** voces `T-tla` («Toca LA») y `T-nla` («LA»), que `E.nombres` ya busca y no están en `textos.json`; el 69 en `VES` y su voz, para `E.presenta(69)`; que `E.nombres` devuelva cuántas salieron a la primera. La sexta vela no pide código nuevo: `V.mueve` ya las agrega.
- **Prepara:** la Luna sin hoja y el oído atento.

## 1.8 · De oído (la frase de Haydn)
- **Objetivo:** aprender una frase solo con el oído, y tocar la primera parte de la Luna de memoria. **Lo único nuevo:** **aprender sin luz y sin hoja**. Las notas (DO MI SOL) y los saltos (DO–MI, MI–SOL) son de la 1.6.
- **La frase:** Haydn, Sinfonía 94, II, c. 1–2: **DO DO MI MI SOL SOL MI—**. En la partitura son seis corcheas y una negra, en 2/4. En código, `[[60,1],[60,1],[64,1],[64,1],[67,1],[67,1],[64,2]]` con `T` cerca de 0,5: suena igual. **No se muestra escrita ni se nombra la corchea**, que entra en la 1.13.
- **Vuelve y cambia:** la Luna: con la hoja, y enseguida de memoria. David ya tocó esta frase con luz en la 0.4 y la 0.5; para Sarah puede ser nueva. Diabelli descansa.
- **Una dificultad por fila:** primero tres notas de oído, luego la frase en dos pedazos, luego entera, luego con la orquesta. Leer usa solo notas y ritmos conocidos: *2 negras + blanca* y *blanca + 2 negras* en el núcleo.

| # | Tipo | Ejercicio | Notas | Cómo | Ayuda | Puls. | Núcleo |
|---|---|---|---|---|---|---|---|
| 1 | explorar | Saludo | 2 teclas, las que quiera | `E.libres(2)` | libre | 2 | **sí** |
| 2 | comprobar · ayer | Nombres | LA FA RE LA MI SOL | `E.nombres` | sola | 6 | **sí** |
| 3 | comprobar · ayer | Leer LA, de ayer | FA SOL LA SOL | `E.comprueba` | 1.ª vista | 4 | **sí** |
| 4 | demostrar | Respirar dos veces, espalda, mano | — | `E.postura([['respira','p05'],['espalda','espalda'],['mano','mano']])` | — | 0 | **sí** |
| 5 | guiado | Velas: derecha | DO RE MI FA SOL FA MI RE DO | `E.velas` + `E.eco` | eco | 9 | **sí** |
| 6 | guiado | Velas: izquierda | DOg REg MIg FAg SOLg FAg MIg REg DOg | `V.mueve(IZQ)` + `E.eco` | eco | 9 | **sí** |
| 7 | guiado | **Vela que cambia: cada una dos veces** | DO DO RE RE MI MI FA FA SOL— | `E.eco` | eco | 9 | **sí** |
| 8 | guiado | Velas: una sube, la otra baja | DO RE MI FA SOL · SOLg FAg MIg REg DOg | `E.eco`, `respiro:[4,1.5]` | eco | 10 | si `!E.tarde(4.5)` |
| 9 | guiado | Velas: más rápido, y soplar | DO RE MI FA SOL FA MI RE DO | `E.eco`, `T:.36` | eco | 9 | si `!E.tarde(4.5)` |
| 10 | guiado | Pasos, con Tic | DO RE MI FA SOL FA MI RE ×2 | `E.pulso(16,.78)`, `luz:'todas'` | luz | 16 | si `!E.tarde(4.5)` |
| 11 | guiado | Despertar el oído: la tecla de Bach no se enciende | DO MI DO— / MI SOL MI— | `M.toca(…,false)` + `E.eco`, `muestra:false` | oído | 6 | **sí** |
| 12 | guiado | Otros dos de oído | SOL MI SOL— / DO MI SOL— | igual | oído | 6 | si `!E.tarde(5.5)` |
| 13 | demostrar | **La frase de Haydn**: oírla dos veces y cantarla | suena DO DO MI MI SOL SOL MI—, sin teclas encendidas | `M.toca(…,false)`; Tic canta con `ti-60`, `ti-64`, `ti-67` | — | 0 | **sí** |
| 14 | guiado | La frase, en dos pedazos | DO DO MI MI / SOL SOL MI— | `M.toca(…,false)` + `E.eco`, `muestra:false` | oído | 7 | **sí** |
| 15 | guiado | Los dos pedazos otra vez, cantando | DO DO MI MI / SOL SOL MI— | igual | oído | 7 | si `!E.tarde(6)` |
| 16 | comprobar · hoy | **La frase entera, de oído** | DO DO MI MI SOL SOL MI— | Suena sin luz; `E.sigue`, `guia:'oido'`, `luz:'no'`, `ayuda:[6,9]`. Hasta 3 vueltas | oído | 7 | **sí** |
| 17 | guiado | La frase, suave, como empieza Haydn | DO DO MI MI SOL SOL MI— | igual; suave se invita, no se califica | oído | 7 | si `!E.tarde(6.5)` |
| 18 | guiado | **Con la orquesta**: su frase vuelve cuatro veces y Bach da el golpe | DO DO MI MI SOL SOL MI— ×4 | `E.turnos([[0,7],[14,21],[27,34],[41,48]])`, `luz:'no'`, `hoja:false` | ayuda tardía | 28 | **sí** |
| 19 | guiado | Luna A, con la hoja | DO DO DO RE MI— RE— DO MI RE RE DO | `E.cancion(0,11)`, `luz:'no'`, `ayuda:[4,7]` | ayuda tardía | 11 | **sí** |
| 20 | guiado | **Luna A, de memoria** | la misma | igual, `hoja:false` | sola | 11 | **sí** |
| 21 | guiado | Leer sin oírlo antes: dos ritmos | MI RE MI— / FA— MI FA | `E.sigue`, `vista:1`, `luz:'no'`, `ayuda:[4,7]` | 1.ª vista | 6 | **sí** |
| 22 | guiado | Leer sin oírlo antes: los otros dos | MI FA MI RE / LA— SOL— | igual | 1.ª vista | 6 | si `!E.tarde(9.5)` |
| 23 | guiado | Mismos ritmos, otras notas: muestra; luego solo | DO MI SOL— / MI— FA SOL / SOL SOL LA SOL / SOL— DO— (muestra y solo) | `E.eco` + `E.sigue`, `luz:'no'`, `ayuda:[4,7]` | eco → sola | 24 | si `!E.tarde(9.5)` |
| 24 | guiado | Pregunta y respuesta, y al revés | DO DO SOL SOL ↔ LA LA SOL SOL / MI— FA SOL ↔ SOL FA MI— | Bach con `M.toca`; él con `E.sigue` | luz | 14 | si `!E.tarde(10)` |
| 25 | guiado | Luna completa, con Tic | 33 notas; el medio lo toca Bach | `E.aTempo`, `maestro`, `luz:'todas'` | luz | 33 | si `!E.tarde(10.5)` |
| 26 | guiado | Luna completa, con la izquierda, abajo | 33 notas | `OBRAS.lunaBajo`, `luz:'todas'`, `hoja:false` | luz | 33 | si `!E.tarde(11)` |
| 27 | guiado | Estrellita c. 1–8 | notas 0–16 | `E.cancion(0,16)`, `luz:'no'`, `ayuda:[4,7]` | ayuda tardía | 16 | si `!E.tarde(11.5)` |
| 28 | guiado | Estrellita completa, suave | 49 notas | `E.cancion(0,49)`, `luz:'todas'` | luz | 49 | si `!E.tarde(11.5)` |
| 29 | demostrar | Hora del lápiz | — | `E.lapiz`, `E.avisa` | — | 0 | **sí** |
| 30 | explorar | «Contéstale a Haydn» | 8 teclas, las que quiera | `E.libres(8)` | libre | 8 | **sí** |
| 31 | guiado | Cierre | MI— | `E.sigue`, `luz:'no'`, `guia:'voz'`, `ayuda:[4,7]` | sola | 1 | **sí** |

- **Total: 354. Núcleo: 124.**
- **Se comprueba.** Ayer: FA SOL LA SOL. Hoy: la frase entera, con las notas en orden, una vez de tres. Si no sale: la oye otra vez → más lenta → por pedazos → con luz → juntos. Cantar y tocar suave se invitan, no se califican. La Luna de memoria se anota, pero no se exige.
- **En la obra** la frase vuelve en los c. 1–2, 5–6, 9–10 y 13–14 (28 notas); lo demás lo toca Bach, también el golpe del c. 16.
- **Falta en el código:** que `E.turnos` acepte `ayuda` (hoy la luz llega a los 2 s; aquí, a los 4); que la luz de `E.eco` se pueda demorar (hoy, 4,5 s fijos; de oído convienen 6). `E.sigue` con `guia:'oido'` ya queda bien anotado en el registro.
- **Cambia frente a la propuesta escrita:** sale «Cristo me ama»; la historia de «una canción de casa» y el título hay que ajustarlos (Diseño).
- **Prepara:** ocho notas de a dos.

## 1.9 · La segunda frase
- **Objetivo:** leer un renglón de cuatro compases sin parar, y oír que la respuesta se parece y cambia. **Lo único nuevo:** **el renglón**, ocho notas seguidas de a dos. Notas y ritmo, conocidos.
- **Vuelve y cambia:** el centro de Estrellita (B, c. 9–16) se toca imitado, leído, a turnos, y si hay tiempo con la izquierda y arriba. La frase de Haydn vuelve en frío. La Luna descansa.
- **Una dificultad por fila:** dos compases, luego cuatro, luego otro renglón. El puntillo del c. 15 (MI MI. FA) va solo de oído y con luz.

| # | Tipo | Ejercicio | Notas | Cómo | Ayuda | Puls. | Núcleo |
|---|---|---|---|---|---|---|---|
| 1 | explorar | Saludo | 2 teclas, las que quiera | `E.libres(2)` | libre | 2 | **sí** |
| 2 | comprobar · ayer | La frase de Haydn, sin oírla | DO DO MI MI SOL SOL MI— | `E.sigue`, `luz:'no'`, `guia:'voz'`, `ayuda:[4,7]` | sola | 7 | **sí** |
| 3 | comprobar · ayer | Nombres | LA FA RE SOL | `E.nombres` | sola | 4 | **sí** |
| 4 | demostrar | Respirar dos veces, espalda, mano | — | `E.postura([['respira','p05'],['espalda','espalda'],['mano','mano']])` | — | 0 | **sí** |
| 5 | guiado | Velas: derecha | DO RE MI FA SOL FA MI RE DO | `E.velas` + `E.eco` | eco | 9 | **sí** |
| 6 | guiado | Velas: izquierda | DOg REg MIg FAg SOLg FAg MIg REg DOg | `V.mueve(IZQ)` + `E.eco` | eco | 9 | **sí** |
| 7 | guiado | **Vela que cambia: saltan**, cada mano | DO MI SOL MI DO · DOg MIg SOLg MIg DOg | `E.eco` | eco | 10 | **sí** |
| 8 | guiado | Velas: una sube, la otra baja | DO RE MI FA SOL · SOLg FAg MIg REg DOg | `E.eco`, `respiro:[4,1.5]` | eco | 10 | si `!E.tarde(4.5)` |
| 9 | guiado | Velas: más rápido, y soplar | DO RE MI FA SOL FA MI RE DO | `E.eco`, `T:.36` | eco | 9 | si `!E.tarde(4.5)` |
| 10 | guiado | Cada nota dos veces, con Tic | DO DO RE RE MI MI FA FA ×2 | `E.pulso(16,.78)`, `luz:'todas'` | luz | 16 | si `!E.tarde(5)` |
| 11 | guiado | Imitar la pregunta, sin hoja | SOL SOL FA FA / MI MI RE RE | `E.eco`, `luz:true` | luz | 8 | **sí** |
| 12 | guiado | Leerla de a dos compases, con muestra | SOL SOL FA FA / MI MI RE RE | `E.eco`, con `E.frase` y `marca` | eco | 8 | **sí** |
| 13 | guiado | **El renglón entero, solo** (c. 9–12) | SOL SOL FA FA MI MI RE RE | `E.cancion(16,24)`, `luz:'no'`, `ayuda:[4,7]` | sola | 8 | **sí** |
| 14 | comprobar · hoy | **Otro renglón, sin oírlo antes** | MI MI FA FA SOL SOL MI MI | `E.comprueba`; vale sin parar más de 4 s | 1.ª vista | 8 | **sí** |
| 15 | guiado | Un renglón más a primera vista | SOL SOL MI MI RE RE DO DO | `E.sigue`, `vista:1`, `luz:'no'`, `ayuda:[4,7]` | 1.ª vista | 8 | si `!E.tarde(7)` |
| 16 | guiado | Imitar la respuesta (c. 13–16): se parece y cambia | SOL SOL FA FA / MI MI. FA MI RE | `E.eco`, `luz:true`; el puntillo, de oído | luz | 9 | **sí** |
| 17 | guiado | **Mozart pregunta y él contesta** | notas 24–33 | `E.trozo(16,24)` + `E.cancion(24,33)`, `luz:'todas'` | luz | 9 | **sí** |
| 18 | guiado | Él pregunta y Mozart contesta | notas 16–24 | `E.cancion(16,24)`, `luz:'no'`, `ayuda:[4,7]`; + `E.trozo(24,33)` | ayuda tardía | 8 | **sí** |
| 19 | guiado | Los dos papeles otra vez, con menos luz | notas 16–24 y 24–33 | igual, `luz:'no'`, `ayuda:[4,7]` | ayuda tardía | 17 | si `!E.tarde(8.5)` |
| 20 | guiado | Estrellita c. 1–8 | notas 0–16 | `E.cancion(0,16)`, `luz:'no'`, `ayuda:[4,7]` | ayuda tardía | 16 | **sí** |
| 21 | guiado | Mismas notas, otro final | SOL SOL FA FA MI— RE— | `E.sigue`, `luz:'no'`, `ayuda:[4,7]` | sola | 6 | si `!E.tarde(9.5)` |
| 22 | guiado | El renglón, con Tic | SOL SOL FA FA MI MI RE RE ×2 | `E.fraseTic`, `luz:'todas'` | luz | 16 | si `!E.tarde(9.5)` |
| 23 | guiado | Repaso de ritmos | SOL— FA MI / FA SOL LA— | `E.sigue`, `luz:'no'`, `ayuda:[4,7]` | sola | 6 | si `!E.tarde(10)` |
| 24 | guiado | B con la izquierda, abajo | notas 16–33, una octava abajo | `E.cancion`, `luz:'todas'`, `hoja:false`, sin acompañamiento | luz | 17 | si `!E.tarde(10)` |
| 25 | guiado | B arriba, muy suave | notas 16–33, una octava arriba | igual | luz | 17 | si `!E.tarde(10.5)` |
| 26 | guiado | Estrellita completa, a su paso | 49 notas | `E.cancion(0,49)`, `luz:'no'`, `ayuda:[4,7]` | ayuda tardía | 49 | si `!E.tarde(10.5)` |
| 27 | guiado | La frase de Haydn, arriba | DOa DOa MIa MIa SOLa SOLa MIa— | `E.sigue` | luz | 7 | si `!E.tarde(11.5)` |
| 28 | guiado | Diabelli c. 1–16 | notas 0–30 | `E.cancion(0,30)`, `luz:'todas'` | luz | 30 | si `!E.tarde(11.5)` |
| 29 | guiado | Estrellita completa, con Tic | 49 notas | `E.aTempo`, `luz:'todas'` | luz | 49 | si `!E.tarde(12)` |
| 30 | demostrar | Hora del lápiz | — | `E.lapiz`, `E.avisa` | — | 0 | **sí** |
| 31 | explorar | «Pregunta, y contéstate» | 8 teclas, las que quiera | `E.libres(8)` | libre | 8 | **sí** |
| 32 | guiado | Cierre | DO— | `E.sigue`, `luz:'no'`, `guia:'voz'`, `ayuda:[4,7]` | sola | 1 | **sí** |

- **Total: 381. Núcleo: 124.**
- **Se comprueba.** Ayer: la frase de Haydn sin muestra; si no sale, la oye otra vez con `E.eco`. Hoy: MI MI FA FA SOL SOL MI MI, sin luz ni muestra y sin parar más de 4 s.
- **Falta en el código:** Estrellita abajo y arriba, como `lunaBajo` (`E.K265` con ±12 y `acc:[]`, para que la mano izquierda de Mozart no choque con la del niño).
- **Prepara:** A y B ya están sueltas: mañana se juntan.

## 1.10 · Ir y volver (A-B-A)
- **Objetivo:** tocar Estrellita entera mirando la página, y reconocer dónde vuelve el comienzo. **Lo único nuevo:** **ubicarse en una página entera**. Ninguna nota, ritmo ni salto nuevo.
- **Vuelve y cambia:** Estrellita por partes → a turnos → entera. La Luna, si hay tiempo, porque también sale y vuelve. Vuelve el puño en *3 negras + puño*. Diabelli descansa.
- **Calentamiento:** suave, fuerte, suave: las velas ya son un A-B-A. En la muestra, `v:.4`, `v:.95`, `v:.4`. La fuerza se invita, no se califica.

| # | Tipo | Ejercicio | Notas | Cómo | Ayuda | Puls. | Núcleo |
|---|---|---|---|---|---|---|---|
| 1 | explorar | Saludo | 2 teclas, las que quiera | `E.libres(2)` | libre | 2 | **sí** |
| 2 | comprobar · ayer | Un renglón, sin oírlo antes | MI MI SOL SOL FA FA MI MI | `E.comprueba` | 1.ª vista | 8 | **sí** |
| 3 | demostrar | Respirar dos veces, espalda, mano | — | `E.postura([['respira','p05'],['espalda','espalda'],['mano','mano']])` | — | 0 | **sí** |
| 4 | guiado | **Velas que van y vuelven:** derecha, suave | DO RE MI FA SOL FA MI RE DO | `E.velas` + `E.eco` | eco | 9 | **sí** |
| 5 | guiado | … izquierda, fuerte | DOg REg MIg FAg SOLg FAg MIg REg DOg | `V.mueve(IZQ)` + `E.eco` | eco | 9 | **sí** |
| 6 | guiado | … derecha, suave otra vez | DO RE MI FA SOL FA MI RE DO | `E.velas` + `E.eco` | eco | 9 | **sí** |
| 7 | guiado | Velas: una sube, la otra baja | DO RE MI FA SOL · SOLg FAg MIg REg DOg | `E.eco`, `respiro:[4,1.5]` | eco | 10 | si `!E.tarde(4.5)` |
| 8 | guiado | Velas: más rápido, y soplar | DO RE MI FA SOL FA MI RE DO | `E.eco`, `T:.36` | eco | 9 | si `!E.tarde(4.5)` |
| 9 | guiado | Nombres | LA DO FA SOL RE LA | `E.nombres` | sola | 6 | si `!E.tarde(4.5)` |
| 10 | guiado | Pasos, con Tic | DO RE MI FA SOL FA MI RE ×2 | `E.pulso(16,.78)`, `luz:'todas'` | luz | 16 | si `!E.tarde(5)` |
| 11 | guiado | Imitar: empezar, salir, volver | DO DO SOL SOL / SOL SOL FA FA / DO DO SOL SOL | `E.eco` | eco | 12 | si `!E.tarde(5)` |
| 12 | guiado | ¿Es el comienzo o el centro? Escucha y repite | DO DO SOL SOL / SOL SOL FA FA | `M.toca(…,false)` + `E.eco`, `muestra:false` | oído | 8 | **sí** |
| 13 | guiado | Otra vez, en otro orden | SOL SOL FA FA / DO DO SOL SOL | igual | oído | 8 | si `!E.tarde(5.5)` |
| 14 | guiado | Leer tres pedacitos: muestra; luego solo | DO RE MI— / SOL FA SOL— / DO RE MI— (muestra y solo) | `E.eco` + `E.sigue`, `luz:'no'`, `ayuda:[4,7]` | eco → sola | 18 | si `!E.tarde(6)` |
| 15 | guiado | Leer sin oírlo antes: sale y vuelve | MI FA MI— / SOL LA SOL— / MI FA MI— | `E.sigue`, `vista:1`, `luz:'no'`, `ayuda:[4,7]` | 1.ª vista | 9 | si `!E.tarde(6)` |
| 16 | guiado | Todos los ritmos, y el puño | FA MI RE— / DO— MI SOL / LA SOL FA SOL / MI— RE— / SOL MI DO puño | `E.sigue`, `luz:'no'`, `ayuda:[4,7]` | sola | 15 | si `!E.tarde(6.5)` |
| 17 | guiado | Los mismos, con Tic | los mismos | `E.fraseTic`, `luz:'todas'` | luz | 15 | si `!E.tarde(6.5)` |
| 18 | comprobar · hoy | **La página: el comienzo y el centro** (c. 1–8 y 9–12) | notas 0–16 y 16–24 | `E.cancion(0,24)`, `luz:'no'`, `ayuda:[4,7]`; meta: 19 de 24 sin ayuda | sola | 24 | **sí** |
| 19 | guiado | La respuesta (c. 13–16) | notas 24–33 | `E.cancion(24,33)`, `luz:'todas'` | luz | 9 | si `!E.tarde(8)` |
| 20 | guiado | Vuelve el comienzo (c. 17–24) | notas 33–49 | `E.cancion(33,49)`, `luz:'no'`, `ayuda:[4,7]` | ayuda tardía | 16 | si `!E.tarde(8.5)` |
| 21 | guiado | Mozart toca A, él toca B, Mozart vuelve | notas 16–33 | `E.trozo(0,16)` + `E.cancion(16,33)` + `E.trozo(33,49)` | ayuda tardía | 17 | si `!E.tarde(8.5)` |
| 22 | guiado | **La página entera, a su paso** | 49 notas | `E.cancion(0,49)`, `luz:'no'`, `ayuda:[4,7]` | ayuda tardía | 49 | **sí** |
| 23 | guiado | Entera: suave, fuerte, suave; con Tic si quiere | 49 notas | `E.aTempo`, `luz:'todas'` | luz | 49 | si `!E.tarde(11)` |
| 24 | guiado | Luna completa: también sale y vuelve | 33 notas; el medio lo toca Bach | `E.cancion(0,22)`, `E.trozo(22,33)`, `E.cancion(33,44)`, `luz:'no'`, `ayuda:[4,7]` | ayuda tardía | 33 | si `!E.tarde(12)` |
| 25 | guiado | Luna A, con la izquierda, abajo | 11 notas | `OBRAS.lunaBajo`, `luz:'todas'`, `hoja:false` | luz | 11 | si `!E.tarde(12.5)` |
| 26 | guiado | La frase de Haydn | DO DO MI MI SOL SOL MI— | `E.sigue`, `luz:'no'`, `guia:'voz'` | sola | 7 | si `!E.tarde(12.5)` |
| 27 | demostrar | Hora del lápiz | — | `E.lapiz`, `E.avisa` | — | 0 | **sí** |
| 28 | explorar | «Sal de DO y vuelve» | 8 teclas, las que quiera | `E.libres(8)` | libre | 8 | **sí** |
| 29 | guiado | Cierre | DO— | `E.sigue`, `luz:'no'`, `guia:'voz'`, `ayuda:[4,7]` | sola | 1 | **sí** |

- **Total: 387. Núcleo: 127.**
- **Se comprueba.** Ayer: MI MI SOL SOL FA FA MI MI. Hoy: c. 1–8 y 9–12 sin luz; meta, 19 de 24 sin ayuda. El puntillo del c. 7 vale si las notas van en orden.
- **Lo que la app no sabe:** si *reconoció* que vuelve el comienzo. Solo ve que repitió bien el pedacito que oyó.
- **Falta en el código:** `E.cancion` devuelve el paso, no cuántas salieron sin ayuda; hay que contarlo de la fila del registro (`luz=0` y bien a la primera).
- **Prepara:** la 1.11, sin ayudas, y el concierto de la 1.12.

## Canciones y ritmos, de un vistazo
Entre paréntesis, lo opcional.
| | 1.6 | 1.7 | 1.8 | 1.9 | 1.10 |
|---|---|---|---|---|---|
| Luna | sin luz; izquierda | (A con hoja y sin ella) | **A de memoria**; (completa, izquierda) | descansa | (completa: su forma) |
| Diabelli | c. 1–8 sin luz; entera | (c. 9–16; entera) | descansa | (c. 1–16) | descansa |
| Estrellita | descansa | **lee c. 1–4**; c. 1–8 | (c. 1–8; suave) | **lee c. 9–12**; c. 13–16; c. 1–8 | **página entera** |
| Haydn, c. 1–2 | — | — | **de oído**; con la orquesta | en frío; (arriba) | (una vez) |
| Ritmos leídos | nnb, bnn, nnnn | nnb, nnnn | nnb, bnn; (nnnn, bb) | nnnn dos veces; (bnn, bb) | nnnn; (los cuatro y nnn + puño) |

n = negra · b = blanca: *nnb* es dos negras y una blanca. «A» y «B» son siempre partes de la canción.

## Qué se verificó y qué falta
- **Haydn, c. 1–2: verificado** en la partitura (Breitkopf & Härtel, 1855, pl. 8876, p. 19; p. 21 del PDF en `partituras/originales/`), contra la transcripción y contra `obras.js`: los tres dicen lo mismo, y la frase es idéntica en sus cuatro entradas. **Sin verificar:** no se comparó con el autógrafo, y el acompañamiento no se volvió a revisar.
- **Estrellita:** la melodía coincide con la edición de 1878, escrita una octava más arriba; se dejan fuera los adornos de los c. 15 y 23. La transcripción aún dice «falta firma de Daniel».
- **Luna y Diabelli:** solo se cotejó el conteo con `obras.js`, no la edición.
- **Sin probar:** nada de esto se ha corrido con el medidor, ni se ha oído, ni lo ha tocado un niño.

## Cuándo vuelve el Himno a la alegría
**Recomendación: entra en la 1.16.** Se prepara desde ya, sin decir su nombre: MI— FA SOL y SOL FA MI— están en la 1.8.
- **Qué necesita, y cuándo lo tiene:** leer *blanca + 2 negras* solo en dos días distintos (1.8 y 1.9) · leer un renglón (1.9) · no perderse en una página (1.10) · el puntillo de oído (Estrellita).
- **Por qué no en la 1.11 o la 1.12:** son «sin ayudas» y el concierto, con Estrellita. **Ni de la 1.13 a la 1.15:** entran las corcheas y Martinillo, y no van dos canciones nuevas a la vez.
- **Por qué la 1.16:** es la primera sin canción nueva, y su tema (las líneas) no pide dedos nuevos. La corchea de MI. RE ya tiene nombre desde la 1.13. Son 26 notas en cinco dedos, casi todas por pasos: puede **leerlo**, y en la 1.5 lo habría copiado.
- **Cómo:** 1.16, las dos frases a pedazos y luego completas; 1.17, se afirma leyéndolo desde DO y SOL.
- **Beethoven no tiene fecha.** Se le invita cuando el niño lo toque completo y sin luz en dos días distintos: lo más pronto, al final de la 1.17. En las clases 37–40 siguen la parte del medio y las dos manos, con él como maestro.
- **Antes:** la firma de Daniel en la partitura, y resolver la edición: Diseño la transcribió de la Philharmonia n.º 30, sin año visible; `repertorio.md` recomienda la Breitkopf [1864]. Lo que Diseño ya construyó para la 1.5 se guarda para ese día.

## Por decidir o corregir
1. **Decidido:** la 1.8 va con Haydn y la Luna de memoria; el Himno, en la 1.16.
2. **Daniel:** el mensaje de Dios iba con «Cristo me ama» en la 1.8. ¿En qué otra clase va?
3. **Daniel:** el núcleo (120 a 127 pulsaciones) queda por debajo de las 295 que pidió. Para el niño que tarda, aquí mandan los 15 minutos.
4. **Diseño:** lo que falta en el código está al final de cada clase.
5. **Medir** cada clase con los tres niños simulados y ajustar los minutos de `E.tarde`; después, con Sarah y David.
