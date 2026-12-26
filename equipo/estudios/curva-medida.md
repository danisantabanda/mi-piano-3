# Curva medida de 0.1 a 1.5 (según el código)
Repositorio /tmp/sjn, commit f3715e0, medido el 26-dic-2026. **[C]** contado o medido · **[J]** juicio. Datos en `curva-medida.json`.

## Cómo se midió
- [C] `charlas/mi-piano/armar.py` a `/tmp/curva/mp`, luego `herramientas/medidor/medir.js`, diez clases, niño que **acierta** y niño que **tarda**. Las 20 corridas terminaron.
- [C] *Pedidas* = pedidos distintos del registro (reintento no suma, silencio no cuenta). *Libres* = teclas sin nota pedida, aparte. *Tocadas* = todas.
- [C] *Min. tocando* = cuenta de la app (cada hueco vale hasta 7 s). Son del niño simulado; no hay medida con Sarah ni David.
- [C] Lo de manos, voces, figuras y obras sale de leer el código. No se oyó ni se miró pantalla.
- [C] Categorías: **Luz** (tecla azul encendida al tocar) · **Eco** (imita, sin luz en su turno) · **Part.** (partitura sin luz, ya oída, mostrada o tocada) · **Frío** (partitura sin luz ni muestra previa en la clase) · **Nombre** (lo pide la voz: nota, zona, grupo o fuerza) · **Oído** · **Pulso** (cualquier tecla con el tic).

## Tabla resumen [C]
| Clase | Pedidas | +libres / tocadas | Min. tocando / clase (tarda) | Notas pedidas distintas | Luz | Eco | Part. | Frío | Nombre | Oído | Pulso libre | Con Tic |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.1 | 78 | 48 / 127 | 3,4 / 4,4 (6,2 / 7,9) | 7 | 46 | 0 | 0 | 0 | 0 | 0 | 32 | 32 |
| 0.2 | 214 | 15 / 230 | 6,1 / 7,7 (14,5 / 18,2) | 14 | 206 | 0 | 0 | 0 | 0 | 8 | 0 | 32 |
| 0.3 | 195 | 23 / 219 | 5,9 / 8,5 (14,1 / 18,1) | 21 | 133 | 24 | 0 | 0 | 23 | 15 | 0 | 16 |
| 0.4 | 238 | 17 / 256 | 6,3 / 8,3 (14,3 / 18,5) | 10 | 175 | 18 | 0 | 0 | 21 | 8 | 16 | 32 |
| 0.5 | 252 | 13 / 266 | 6,5 / 8,3 (13,9 / 17,9) | 12 | 211 | 18 | 0 | 0 | 23 | 0 | 0 | 47 |
| 1.1 | 279 | 22 / 298 | 7,1 / 11,3 (15,5 / 21,7) | 6 | 129 | 49 | 50 | 0 | 3 | 0 | 48 | 101 |
| 1.2 | 350 | 2 / 353 | 9,1 / 11,7 (22,1 / 28,2) | 11 | 135 | 108 | 87 | 0 | 20 | 0 | 0 | 77 |
| 1.3 | 316 | 40 / 357 | 8,4 / 11,8 (20,9 / 27,0) | 17 | 198 | 58 | 48 | 6 | 6 | 0 | 0 | 71 |
| 1.4 | 384 | 2 / 387 | 10,3 / 12,2 (26,5 / 32,7) | 16 | 237 | 78 | 36 | 8 | 25 | 0 | 0 | 91 |
| 1.5 | 434 | 2 / 437 | 10,0 / 12,3 (27,1 / 33,3) | 15 | 324 | 36 | 14 | 6 | 23 | 31 | 0 | 72 |

- [C] Pedidas del niño que tarda: 74, 214, 195, 227, 222, 250, 354, 331, **470**, 475. En 1.4 sube en parte porque al fallar con Tic se vuelve a tocar con luz (49 pedidas, `ejercicios.js:17`); baja donde `E.tarde` salta vueltas.

## Autonomía: pulsaciones de nota o zona sin luz ni muestra (Nombre + Oído + Frío) [C]
| 0.1 | 0.2 | 0.3 | 0.4 | 0.5 | 1.1 | 1.2 | 1.3 | 1.4 | 1.5 |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 8 | 38 | 29 | 23 | 3 | 20 | 12 | 33 | 60 |
- No suma las canciones conocidas leídas sin luz (columna Part.). En 1.2.11 (6), 1.3.3 frío (6), 1.4.2 frío (8) y 1.5.3 frío (6) hay números de dedo sobre las teclas. En 1.2.4 (8) hay tarjetas con los nombres a la vista (`c-1-2.js:35`).
- En 1.5, 31 de las 60 son «¿en qué casa suena?»: el maestro las toca antes sin encender teclas (`c-1-5.js:25`).

## Ayudas, en general [C]
- Ninguna clase retira la luz del todo: en todo `E.sigue` y `E.cancion` sin luz, la tecla se enciende sola a los 2–7 s (`ejercicios.js:37`, `:155`). El registro marca esa nota como con luz.
- Números de dedo: ninguno en 0.x (`numeros:false`); 1.1 (DO RE MI, momento 6); 1.2–1.5, siguen hasta 1.5.
- Mano derecha: ninguna voz la nombra en ninguna clase (`textos.json`). «La otra mano» sí.
- Figuras: solo se **miden** con Tic (momento de cada golpe) y en las blancas sostenidas de 1.2. En eco, `sigue` y `cancion` el niño va a su paso y la duración no se evalúa.

## Clase por clase
Intervalos: dentro de cada ejercicio, contados [C] sin zonas ni grupos libres. Conceptos: [J].

### 0.1 Llega Tic (`c-0-1.js`)
- Notas [C]: DO4 RE4 MI4 SOL4 DO5 RE5 MI5. Intervalos: paso 14, 3.ª 6; lectura 0.
- Figuras: negra; pulso al paso del niño (32). Sin compás escrito.
- Manos: «con la otra mano» en el brazo de fideo (l.40–46); lo demás no indicado.
- Ayudas: luz, bolitas (l.48–51), muestra previa. Sin dedos ni partitura.
- Repertorio: Invención BWV 772 c.20–22; el niño toca MI RE DO y DO final, tres veces (l.59–75).
- Conceptos: nuevo tecla=sonido, azul=tocar, eco, pulso. Anticipa pentagrama (bolitas).

### 0.2 Arriba y abajo (`c-0-2.js`)
- Notas [C]: 14 pedidas, DO3 a SOL5 (más las que elija en zonas). Paso 95, repetida 34, 3.ª 1, 5.ª 6, 8.ª 4, dos octavas 8.
- Figuras: negra; Tic a 60 y 75 (l.26). En el minueto, corcheas y blanca con puntillo sin medir ni ver.
- Manos: «con la otra mano» en el fideo; lo demás no indicado.
- Ayudas: luz en 206 de 214; Tic canta; muestra. Sin partitura.
- Repertorio: Minueto en SOL (Petzold) c.1–16: el niño toca trozos de c.2, 4, 8, 10, 12, 16 y en la 2.ª vuelta c.1–2 y 9–10 (l.33–37).
- Conceptos: nuevo arriba/abajo = agudo/grave. Anticipa escalera DO–DO (8 notas, LA y SI incluidas), 3/4.

### 0.3 Trenes de dos y de tres (`c-0-3.js`)
- Notas [C]: 21, con las 5 negras (nuevas) en tres octavas. Paso 103, 3.ª 8, 7.ª 3 (turnos de mano).
- Figuras: negra; blanca y redonda en Diabelli sin medir; silencio en el semáforo sin nombrarlo (l.41–43). Tic 16.
- Manos: tres dedos cada mano y turnos (l.18–22).
- Ayudas: luz, bolitas, canto de Tic. Diabelli **sin partitura** (l.45–49).
- Repertorio: Diabelli op.149 n.º 1 c.1–8, por partes y completo (33 pulsaciones).
- Conceptos: nuevo grupos de negras; refuerza arriba/abajo (8 en frío). Anticipa silencio.

### 0.4 Fuerte y suave (`c-0-4.js`)
- Notas [C]: 10, DO3–SOL3 y DO4–SOL4. Paso 53, 3.ª 52, 5.ª 7, repetida 42. En partitura: 3.ª 36, repetida 36 (todo con luz).
- Figuras: negra y **corchea** (Haydn, 2/4); Tic 32.
- Manos: cinco dedos cada mano (l.15–16).
- Ayudas: luz; **primera partitura** de un Preludio (l.29–36); muestra.
- Repertorio: Haydn 94-II c.1–16: DO DO MI MI SOL SOL MI cuatro veces y SOL fuerte, tres vueltas (101 pulsaciones con muestra).
- Conceptos: nuevo fuerte/suave (la fuerza solo se comprueba con piano MIDI). Saltos DO–SOL en eco sin luz (l.23–24).

### 0.5 La casita del DO (`c-0-5.js`)
- Notas [C]: 12, DO3–LA4 y DO5. Paso 122, 3.ª 45, 8.ª 5, repetida 30.
- Figuras: negra, blanca (eco largo), corchea (Haydn); Tic 76 y 66 (32) y Diabelli en blancas con Tic (15).
- Manos: cinco dedos cada mano y «una mano sube, y la otra baja» (l.14–15).
- Ayudas: luz 211, casitas, bolitas (cadena de 25, l.24), partitura Haydn y Diabelli.
- Repertorio: Haydn c.1–16 dos vueltas; Diabelli c.1–8 completo tres veces (una con Tic, l.31–33).
- Conceptos: nuevo **primer nombre, DO**, en tres casas (15 pedidas sola).

### 1.1 El cuaderno de Bach (`escena-1-1-1` a `-10`)
- Notas [C]: DO4 RE4 MI4 FA4 SOL4 LA4. Paso 111, repetida 71, 3.ª 9, 4.ª 3, 5.ª 9. En partitura: paso 42, 3.ª 4, 4.ª 2, 5.ª 6.
- Figuras: negra, blanca, **corchea con puntillo + semicorchea** (Estrellita, `escena-1-1-4/index.html:96`); Tic 101; 2/4.
- Manos: postura «mano redonda»; qué mano, no indicado. Pulso «con el dedo que quieras».
- Ayudas: luz, números DO-RE-MI (`escena-1-1-6/index.html:239`), partitura, muestra. En Estrellita con partitura solo se enciende la primera tecla de cada compás: 25 de 49 sin luz, dos veces (`escena-1-1-9`).
- Repertorio: Estrellita (Mozart K.265, tema) completa: 1.1.4, final de frases 1.1.8, dos veces 1.1.9.
- Conceptos: negra, pulso, nombres DO RE MI. Anticipa (sin enseñar) blanca, FA SOL LA, puntillo, lectura.

### 1.2 El sonido largo (`c-1-2.js`)
- Notas [C]: DO4–LA4 y DO5–SOL5 (11). Paso 175, repetida 75, 3.ª 14, 4.ª 3, 5.ª 10. En partitura: paso 87, repetida 70, 5.ª 8, 3.ª 8.
- Figuras: negra, **blanca** (nueva), puntillo en Estrellita. Patrón por compás 2/4: [negra negra | blanca].
- Manos: dedos 1–5 (l.31–34); qué mano, no indicado.
- Ayudas: luz, números, tarjetas de color, barra que se llena, partitura, muestra.
- Repertorio: Estrellita 16 + 21 (finales) + 33 (mitad) + completa dos veces (49 + 49).
- Conceptos: blanca; refuerza DO RE MI (6 en frío). Lectura: 4 patrones, cada uno eco, lectura y Tic (l.50–54); la lectura va **siempre después** del eco.

### 1.3 El silencio (`c-1-3.js`)
- Notas [C]: 17, DO3–SI3, DO4–SOL4, DO5–SOL5 (LA3 y SI3 solo en la luna completa con luz). Paso 184, repetida 65, 3.ª 18, 4.ª 3, 8.ª 1.
- Figuras: negra, blanca, **silencio de negra** (68 marcas). [negra negra | negra silencio], [negra silencio | negra silencio]. Tic 71; 4/4 en la canción.
- Manos: cinco dedos cada mano; luna con «la otra mano» (l.27–33, 53–54).
- Ayudas: luz, números, puño, luna, partitura, muestra.
- Repertorio: Au clair de la lune (Weckerlin): por pedazos, completa por turnos, con Tic y «toda» (c.9–12 bajan a SOL3, l.57–58). Sin Estrellita ni Diabelli.
- Conceptos: silencio. Lectura en frío: 6 (repaso de dos patrones de 1.2, l.35).

### 1.4 Cinco dedos, cinco notas (`c-1-4.js`)
- Notas [C]: 16. Paso 228, repetida 49, 3.ª 20, 4.ª 2, 5.ª 6, 8.ª 1.
- Figuras: negra, blanca, silencio; redonda (Diabelli) y puntillo (Estrellita). Tic 91.
- Manos: cinco dedos cada mano (l.25–29).
- Ayudas: luz, números DO–SOL, puño, partitura, muestra.
- Repertorio: Diabelli c.1–16 en pedacitos y seguido (l.38–41); Estrellita c.5–8 y completa dos veces (l.42–46), todo con luz.
- Conceptos: **dos nombres a la vez, FA y SOL**, y su sitio en el pentagrama (l.30–31). Lectura: 6 patrones, eco + 2 lecturas + Tic (l.33–35). Frío: 8.

### 1.5 El DO del medio (`c-1-5.js`)
- Notas [C]: 15, DO3–SOL5. Paso 277, repetida 52, 3.ª 17, 4.ª 1, 5.ª 1, **8.ª 10**, 9.ª 1 (cambio de casa en velas con Tic). En partitura: paso 123, repetida 31, 3.ª 14, **8.ª 5**.
- Figuras: negra, blanca, silencio, **negra con puntillo + corchea** (Himno), redonda. Tic 72.
- Manos: cinco dedos; «con la otra mano» (casa de abajo y luna) (l.18–22, 29–31).
- Ayudas: luz 324 de 434, números, puño, partitura, muestra.
- Repertorio: luna una octava abajo (clave con 8); Himno a la alegría (26 notas: frases, abajo, en medio, con Tic, arriba); Diabelli completo (45).
- Conceptos: DO3/DO4/DO5, rayita del DO, oído por casas. Frío: 6 (l.23).

## Qué puede comprobar el registro (`registro.js`)
| Puede [C] | No puede o no lo hace [C] |
|---|---|
| Nota pedida y tocada, acierto, luz por nota, hora | Dedo, mano, postura, canto |
| Desfase con Tic; duración de cada tecla; fuerza si hay MIDI | La duración no se califica; `cumple` de la blanca no se guarda |
| «Sola» por nota (voz, casita, partitura sin luz); lograda ≥4 y ≥80 % (l.47) | Eco y oído no cuentan para lograda; zonas, grupos y fuerza no entran al resumen por nota (l.36) |
| Silencio marcado | Se anota `ok` aunque se toque durante el silencio (`ejercicios.js:31, 49, 89, 152, 163`) |

- [C] **Fallo:** `silencio()` suma la posición antes de anotar (`registro.js:23`) y la nota siguiente queda con el mismo número; `dias()` la descarta (l.35). Se pierden del resumen por nota 20 notas en 1.3, 4 en 1.4 y 3 en 1.5.
- [C] 1.5 «¿en qué casa suena?» se guarda como `eco`, no como oído. 1.2.11 «nombres» sin luz se guarda como `guia:'tecla'` y cuenta como con luz (l.38; `c-1-2.js:60`).
- [C] Las canciones con partitura cuentan como «solas»: con el niño que acierta, el registro da por **lograda en 1.1 FA, SOL y LA**, que aún no tienen nombre. Solas según el registro: 0.5 15 · 1.1 51 · 1.2 101 · 1.3 56 · 1.4 67 · 1.5 42 (0.1–0.4: 0).

## El código contra los documentos [C]
- Totales de `progresion-musical.md` §3 viejos (p. ej. 0.1 126, hoy 78 pedidas y 127 tocadas; 1.3 352, hoy 316 y 357; 1.5 395, hoy 434). Sus «solas» tampoco coinciden.
- Su §2.4 da por faltantes luz por nota, duración y fuerza: ya se guardan. Su §3.5 dice que 1.2 corta Estrellita (`0,15`): hoy es `0,16`.
- `directrices-fase-2.md` dice «Toda obra lleva partitura, también en los Preludios»: el Minueto (0.2) y Diabelli (0.3) no la muestran.
- `app.js:63` (`PIDE`, panel) mezcla definiciones: 0.1 = 120 (real 78 / 127), 1.3 = 357 (son tocadas; pedidas 316), 1.1 = 295 (279 / 298).

## Saltos de dificultad
Dos o más cosas nuevas a la vez [J]; los hechos de cada fila [C].
| Clase · momento | Línea | Qué coincide |
|---|---|---|
| 0.2 · 4 La escalera | `c-0-2.js:22` | 8 notas seguidas DO–DO, con LA y SI nunca pedidas, subiendo y bajando |
| 0.3 · 3 Trenes | `c-0-3.js:23` | Teclas negras por primera vez + grupos + tres octavas |
| 0.4 · 10 La sorpresa | `c-0-4.js:29` | Primera partitura de Preludio + corcheas + turnos largos + golpe fuerte |
| 1.1 · 4 y 9 Estrellita | `escena-1-1-4/index.html:96`, `-9` | Primera canción larga (49) + FA SOL LA sin nombre + salto DO–SOL + puntillo-semicorchea; en 1.1.9 además partitura con media luz y Tic |
| 1.2 · 3 Despertar | `c-1-2.js:31` | Números de los cinco dedos + frases de 9 notas + octava arriba + más rápido + suave |
| 1.2 · 9 Mira, y toca | `c-1-2.js:50` | Lectura sin luz + blanca recién enseñada |
| 1.3 · 8–10 La luna en partitura | `c-1-3.js:49, 55, 57` | Obra nueva (hasta 44 notas seguidas) + silencios recién enseñados; en «toda», SOL3 LA3 SI3 |
| 1.4 · 4 SOL y FA | `c-1-4.js:30` | Dos nombres + dos posiciones en el pentagrama |
| 1.5 · 5 Su propia rayita | `c-1-5.js:13, 26` | **Lectura con salto de octava** (DO4–DO5, sin luz en la 3.ª vez) + DO agudo escrito nuevo + rayita |
| 1.5 · 2 Velas con Tic | `c-1-5.js:22` | 32 golpes + dos octavas + salto de 9.ª |
| 1.5 · 6 La luna | `c-1-5.js:29` | Otra mano + octava abajo + clave con 8 |
| 1.5 · 8 Himno | `c-1-5.js:33` | Obra nueva + negra con puntillo y corchea |

**Bajones respecto a la clase anterior [C]:**
- Pedidas: 0.2→0.3 de 214 a 195 (−19); 1.2→1.3 de 350 a 316 (−34). Tocadas: 0.2→0.3 de 230 a 219; en 1.3 no baja (353→357).
- Partitura sin luz (Part. + Frío): 87 (1.2) → 54 → 44 → 20 (1.5).
- Sin ayuda: 0.3→0.5 baja 38→29→23; 0.5→1.1 de 23 a 3; 1.2→1.3 de 20 a 12.
