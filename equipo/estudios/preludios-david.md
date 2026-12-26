# Los 8 Preludios de David · diseño de juego (Guardián del juego, 15-dic-2026)
Pide Daniel (15-dic): los 8 Preludios van **antes** de la Lección 1; el Preludio 1 es más atrás y con **mucho más juego**; la Lección 1 (el libro del hijo de Bach, Friedemann) es **la misma de Sarah**, con menos lectura de letras. David tiene 4 años y está aprendiendo a leer. **J** = juicio mío; el contenido musical de cada Preludio lo confirma Pedagogía (`estudios/preludios-david-guion` cuando lo entregue).

## 1. Principios
1. **Jugar para tocar:** cada Preludio es 3 juegos de ≤ 2 min que alternan teclado → cuerpo → teclado. Nada dura más de 2 minutos sin cambiar.
2. **Primer sonido en menos de 20 s** (regla de oro). Los Preludios 1–4 no miden acierto: «cualquier tecla en el tic» cuenta. La medida es participación (manos en las teclas ≥ 60 %).
3. **No hay error:** si hace otra cosa, el juego lo recibe («¡Sansón también ladra así!») y sigue. El aporreo solo para la música, como siempre.
4. **Casi sin letras:** todo con voz, color, dibujo y gesto. A lo sumo **una palabra grande** a la vez (la nota, en su color), nunca frases. Sin la barra de instrucción escrita de Sarah (`instruccion()`); en su lugar, un ícono (oreja, dedo, manos).
5. **Personajes que ya existen:** Bach, Tic y **Sansón** (el golden, del canon). Tic vuela = agudo; Sansón camina = grave. No se inventan animales nuevos.
6. **Premio = música:** al cerrar, un mini concierto para Sansón y Tic con lo que tocó. Sin monedas. Cada Preludio le pone una cuenta de color a la **cinta del cuaderno** (8 cuentas); al 8.º, Bach ata la cinta al cuaderno de la Lección 1.
7. **Rito igual cada día** (lo previsible da seguridad a los 4 años): mismo comienzo, mismo adiós.

## 2. La forma de cada Preludio (12–15 min; la regla de Daniel es 15 para los dos)
| min | Qué | Detalle |
|---|---|---|
| 0–0,5 | Bienvenida | Portada, retrato, venia. 2 gestos de postura (banco, mano de burbuja) y 1 respiración. |
| 0,5–2,5 | **Juego A** | El juego del día (§3). |
| 2,5–3,5 | Cuerpo | Palmas y rodillas con Tic (a tempo lento 60). |
| 3,5–5,5 | **Juego B** | Segundo juego, de la lista; uno por día es **nuevo** y otro es repaso con un giro. |
| 5,5–6,5 | Canto | Bach canta «la, la, la» o las sílabas; David canta con él (el canto cuenta tanto como tocar). |
| 6,5–8,5 | **Juego C** | Repaso en juego (1 de los 3 anteriores), con un descubrimiento pequeño («cada día algo nuevo»). |
| 8,5–10 | Hora del lápiz | **Una** hojita de colorear, con voz y dibujo (solo lápiz y colores). |
| 10–11 | Cierre | Mini concierto, cuenta en la cinta, «mañana…» (gancho). |
Los minutos sobrantes (hasta 15) son pausas, transiciones y «otra vez» pedidos por David; no se estira el contenido.

## 3. Catálogo de juegos (cada uno es un tipo de momento de la fábrica de clases)
| Juego | Qué hace David | Cómo se arma con el motor de hoy | Código nuevo |
|---|---|---|---|
| **Pasos de Tic** | Cualquier tecla en cada tic, 8 veces; luego más rápido y más lento | `ej` con notas libres y `modo: tempo` (b-mp-001/008) | Ninguno |
| **Eco de Bach** | Bach toca 1–3 notas; David repite lo que quiera (diag) y luego lo mismo | `ej` `diag: true` + `clave()`, como el juego «eco» del Preludio actual | Ninguno |
| **Arriba y abajo** | Tic vuela arriba: toca donde suena agudo; Sansón camina abajo: toca grave | Notas con rangos `{pc/lo/hi}`, que ya soporta `ej` | Pista visual: Tic o Sansón sobre la zona del teclado |
| **Fuerte y suave** | Sansón dormido (suave) y ladrando (fuerte): toca como él | `fuerza: {max}` / `{min,max}` | Velocidad de Sansón en pantalla |
| **El tren de las negras** | Un tren de 2 negras y otro de 3: toca cada grupo | Notas por grupo con pista | Dibujo del tren sobre el teclado |
| **El hueso de Sansón** | Sansón esconde el hueso en el DO (junto a las dos negras): lo busca en todo el teclado | `ej` `diag` + `dorar` (como «encuentra un DO sin ayuda») | Hueso y Sansón |
| **Estatua** | Mientras suena Bach, toca; cuando Bach levanta el puño, estatua (silencio) | Detecta ausencia de notas 2 s | Pequeño detector (Esc con ventana) |
| **Concierto para Sansón** | Combina lo del Preludio con Tic y toca para Sansón y Tic | `serie` de ejercicios cortos + aplauso | Ninguno |

## 4. Los 8 Preludios (propuesta; Pedagogía manda en el contenido)
| # | Nombre (J) | Juego A | Juego B | Juego C (repaso) | Lápiz | Gancho |
|---|---|---|---|---|---|---|
| 1 | Los pasos de Tic | Pasos de Tic | Eco de Bach (1 nota, cualquier tecla) | — (primer día) | Pinta a Tic | «Mañana, Tic vuela alto» |
| 2 | Arriba y abajo | Arriba y abajo | Pasos de Tic con giro (rápido/lento) | Eco | Pinta a Tic arriba y a Sansón abajo | «Mañana, Sansón ladra fuerte» |
| 3 | El tren de las negras | El tren de 2 y de 3 | Arriba y abajo con giro (grave y fuerte) | Pasos | Colorea el tren | «Mañana, Sansón ladra fuerte» |
| 4 | Fuerte y suave | Fuerte y suave | Tren con giro | Arriba y abajo | Colorea a Sansón dormido y ladrando | «Mañana, Sansón esconde un hueso» |
| 5 | La casita del DO | El hueso de Sansón | Fuerte y suave con giro | Tren | Pinta el DO junto a las 2 negras | «Mañana, un dedo y otro dedo» |
| 6 | Dedo 1 y dedo 2 | DO con el dedo 1, RE con el 2 (vecinos) | Hueso con giro | Fuerte y suave | Colorea dedos 1 y 2 | «Mañana, el silencio» |
| 7 | Eco y estatua | Eco de 2–3 notas (DO RE) | Estatua | Hueso | Colorea la mano que se queda quieta | «Mañana, el concierto» |
| 8 | Concierto para Sansón | Concierto (pulso + DO RE + fuerte/suave) | Estatua con Tic | Eco | Programa del concierto | «Mañana, un libro muy especial» |

> **Orden fijado con Pedagogía (15-dic):** P3 trenes antes de la casita del DO; P4 fuerte y suave. Sin Estrellita ni Mozart en los Preludios. Dedos con número solo desde P6.

## 5. Del Preludio 8 a la Lección 1
- Es la **Lección 1 de Sarah, sin cambios** de estructura: el libro de Friedemann, Estrellita en tres capas, DO RE MI, guía, obra con Mozart y cierre. Desaparece el Preludio único actual (`LECCIONES.preludio`), que pasa a ser 8 clases de datos.
- **Menos lectura (bandera `lee: "poco"` por niño, que lee la clase de datos):**
  - sin la barra `instruccion()`; ícono en su lugar;
  - `palabras`: solo la nota en color, una a la vez; nada de «tan, tan» escrito;
  - títulos de partitura («la, la, la…», «Mozart, K. 265») ocultos para David;
  - cartelas y subtítulos apagados; todo por voz y gesto;
  - la partitura se ve con cabezas de nota en el color de su tecla.
- **Antes de entrar:** el cierre del Preludio 8 es la entrega: Bach ata la cinta (8 cuentas) al cuaderno cerrado, que se abre en la Lección 1.
  - **Qué recibe David exactamente en la entrega (propuesta para fijar con Pedagogía):** (1) la cinta con las 8 cuentas de colores, atada por Bach; (2) su «programa del concierto» del P8, que queda como primera hoja del cuaderno; (3) una frase de Bach: «Mañana te enseño un libro muy especial.» (bp8-009, sin nombrar a Friedemann: su historia la cuenta Bach en la L1). Nada más: el libro, DO RE MI y Mozart abren en la L1.

## 6. Medida, dominio y panel
- **Preludios 1–4:** miden participación (manos en las teclas ≥ 60 %, notas por tic), no acierto. «Dominado» = completó los 2 juegos con ganas.
- **Preludios 5–8:** acierto suave (≥ 80 % a tiempo, sin ayuda, en 2 días) en lo que se nombra (DO, RE, dedo 1 y 2, eco).
- **Habilidades** (ids estables para el repaso en cajas): `hab.pulso-tic`, `hab.agudo-grave`, `hab.grupos-2-3`, `hab.fuerte-suave`, `hab.do`, `hab.dedos-1-2`, `hab.eco`, `hab.silencio-gesto`.
- **Panel de papá:** «Preludio 3 de 8 · El tren de las negras». En el cuaderno de David el Preludio va **sin número** (solo el nombre y la cuenta de la cinta), para que no se compare con Sarah. Las cifras del panel agrupan los 8 como «unidad 0».
- La fábrica: ids `u00-p01 … u00-p08`; en la secuencia de David van antes de `u01-l001`.

## 7. Lo que hay que producir
- **Arte (Gemini, estilo aprobado):** Sansón (caminando, durmiendo, ladrando, con hueso, sentado: 5 poses, mismo estilo del libro iluminado); Tic volando (ya existe, falta una pose «alto» y otra «bajo»); tren de teclas (2 y 3 negras); hueso; cuenta de la cinta (8 colores); 8 hojitas de colorear; portada del cuaderno con cinta.
- **Voces:** ≈ 50 frases de Bach por Preludio con la nota de «cada día algo nuevo» (Pedagogía las escribe); ladridos y gruñidos suaves de Sansón (sonido, no voz).
- **Código:** los tipos de momento de §3 (solo `estatua` y las pistas de Tic/Sansón son nuevos), la bandera `lee: "poco"`, la cinta, y `u00` en la secuencia.
- **Pruebas** (las de `fabrica-de-clases.md`, con un niño simulado de 4 años: más lento, que toca cualquier tecla en los Preludios 1–4): duración 10–15 min, 0 errores, 0 choques, ninguna pantalla más de 20 s sin que toque algo, 0 frases con más de 6 palabras en pantalla.

## 8. Preguntas para Daniel (con recomendada)
1. **Número de Preludios y nombre:** **a) 8, con nombre y sin número en el cuaderno** · b) 8 con número visible · c) menos de 8.
2. **Sarah y los juegos del Preludio:** **a) un juego de los Preludios por semana en el calentamiento de Sarah, sin que sea clase nueva** · b) nada para Sarah · c) todos.
3. **Sansón como compañero de los juegos:** **a) sí, es el golden del canon; hacemos su arte nuevo** · b) solo Tic.

## 9. Orden de construcción
1. Datos de `u00-p01 … u00-p08` con los tipos de momento ya existentes (Pasos de Tic, Eco, Arriba y abajo, Fuerte y suave, Concierto).
2. Arte de Sansón, tren y cinta; tipos nuevos (tren, hueso, estatua); `lee: "poco"`.
3. Lección 1 de David igual a la de Sarah con `lee: "poco"`; retirar `LECCIONES.preludio`.
4. Repaso en cajas por habilidad; panel de padres con «unidad 0».

## 10. El sketch del libro de Bach (pedido de Daniel, 15-dic)
**Qué es:** una viñeta de 20–40 s con el libro de Bach (el cuaderno de Friedemann): 3–5 planos del libro (`libro-1…5` ya existen), la voz de Bach y, a veces, un sonido. Es la «escena» de la clase, no un ejercicio.
- **Tipo de momento `sketch` en la fábrica:** `{ "tipo": "sketch", "plantilla": "libro", "planos": ["libro-2","libro-3"], "voz": ["b-sk-001","b-sk-002"], "dur": 30, "toca": "libre" }`. Una plantilla («libro abierto, la pluma, la página del día») y cada sketch solo cambia los planos, las frases y la nota que Bach escribe.
- **Dónde va:** nunca antes del minuto 2 ni del primer sonido (regla de los 20 s); entre el juego A y el cuerpo. **Uno por clase como máximo.**
- **Si David toca durante el sketch:** no se interrumpe. Las notas suenan en su piano, Bach baja un poco la voz y la escena sigue; no cuenta como error ni como aporreo (el aporreo solo vigila los ejercicios). Una tecla aguda lo salta **solo desde la segunda vez** que lo ve.
- **Costo de motor:** ≈ 60 líneas una sola vez (leer planos, fundido, voz con `Voz.decir`), sin `ej`. **Costo por sketch:** 3–5 imágenes + 3–6 frases + su guion; es lo caro. Pruebas: el validador (existen planos y voces), duración ≤ 45 s, que tocar durante el sketch no rompa nada, y que no pase de 1 por clase.
- **Recomendación: no en todas.** Con 300 clases serían ≈ 1.200 imágenes. **Dos niveles:** (1) **cada clase** lleva la página del libro que Bach escribe en el cierre (ya existe, sin arte nuevo); (2) **un sketch completo cada 6 clases** (semanal), y en los Preludios en el 2, 5 y 8 (el 8 es la entrega de la cinta). Si Daniel prefiere diario, solo si las imágenes se reusan (mismos planos, solo cambia la página dibujada por código).
