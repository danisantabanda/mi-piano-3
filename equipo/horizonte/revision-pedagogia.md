---
name: revision-pedagogia
description: Revisión crítica de los doce niveles y los 99 peldaños: veredicto, meta honesta para 6 y 4 años, y tabla de cambios por peldaño
---
# Revisión pedagógica del año
26-dic-2026. Revisé `niveles.md`, `niveles.json`, `habilidades.json` y las tres investigaciones. No cambié ninguno: todo es propuesta para Daniel.
**[F]** fuente abierta hoy · **[I]** fuente de `investigacion/`, no reabierta · **[P]** partitura o archivo del proyecto · **[S]** salida de mi script · **[J]** juicio mío.
## 1. Veredicto
El orden general es bueno: sonido antes que símbolo, y una mano antes que dos. Las dependencias están casi limpias. Hay cinco problemas:
1. **La meta está alta.** El K. 2 completo no debe ser el destino normal del año para el de 6, y no es meta para el de 4.
2. **El K. 2 pide tres cosas que ningún peldaño enseña:** leer clave de fa fuera de DO–SOL, leer por encima del DO agudo, y saltos de octava en la izquierda.
3. **La carga está al revés.** Se nombran 29 peldaños en el nivel 1, y 3, 2, 3 y 0 en los niveles 9 a 12 [S].
4. **Contradice decisiones ya anotadas** en `fundamentos-tecnicos.md` (sección 4).
5. **Una sola fecha para dos niños.** El de 4 necesita otra ruta, no la misma con adornos.
## 2. Lo que dio el script [S]
Pasé cada clase a número corrido (24 por nivel) y revisé los 99 peldaños.
- **Limpio:** ningún id roto. Ningún peldaño se nombra antes de sembrarse ni se da por «solo» antes de nombrarse. Ninguno se nombra antes de que su requisito esté sembrado.
- **13 se siembran antes que su requisito.** Los acepto: son siembras de oído. Ejemplos: `r-corchea` 0.4, `m-canon` 1.18 con la app, `r-puntillo` 1.16 en el Himno.
- **28 dependencias se nombran antes de que el requisito esté «solo».** Es normal si faltan pocos días. Las más largas: `x-fs` (27 clases), `a-pedazos` (23), `x-balance` (21), `t-escdo` (20) e `i-memoria` (18).
- **Nada nuevo en 19–24:** se cumple al nombrar, pero hay 16 siembras ahí. Conviene escribir «nada nuevo *con nombre*».
- **Bloques más cargados:** 1.1–1.6 (14), 1.7–1.12 (12), 2.13–2.18 (5) y 4.7–4.12 (5, uno por día de la 4.7 a la 4.11). La regla propia es una idea nueva por clase.

- **Cuatro puertas de `niveles.md` prometen antes de tiempo:** 3.1 (acompañar solo; `t-tres` solo en 4.3), 5.1 (leer a dos manos; `l-juntas` solo en 6.6), 8.1 (cuatro compases nuevos solo; `l-vista4` en 8.6) y 11.1 (montar una pieza nueva solo; `a-prepara` en 11.20).
## 3. Saltos demasiado grandes
- **2.13 → 2.15.** En tres clases seguidas llegan los dos renglones, la escala con pulgar y las dos manos juntas. Es el peor salto del año [J].
- **4.7 → 4.11.** Sostenido, escala de SOL, estudiar por pedacitos, mudar una canción y seis piezas vivas, un día tras otro.
- **5.1 → 5.6.** Leer a dos manos, espejo, dos voces y canon en seis clases. El espejo puede ir antes: el acoplamiento en espejo aparece primero, y lo no simétrico mejora hacia los 9–11 años [I].
- **8 → 10.** De cuatro compases nuevos a mano separada pasa a ocho. ABRSM pide unos 4 a 6 compases en Initial, con manos separadas; las manos juntas llegan en Grade 2 y los 8 compases en Grade 3 [F1].
- **9 → 12, hasta el K. 2.** Lo que exige la partitura [P: Mutopia]:
  - La derecha va de DO central a LA5; la izquierda, de FA2 a RE4. Los peldaños llegan solo a DO5 y, en clave de fa, a DO–SOL.
  - Cinco saltos de octava de la izquierda dentro del compás (c. 3, 11, 15, 19 y 23).
  - Tresillo en el c. 7, dentro de una séptima, y alteraciones de paso (MI♭, FA♯). El K. 2 entra en el nivel 9, pero el tresillo se siembra en la 9.15.
  - Una guía para maestros señala lo mismo: mano que se abre a 5.ª, 6.ª y 7.ª, y una octava que algunos alumnos no alcanzan [F3]. Nuestra investigación pone el límite en una quinta a los 4–6 años [J de `investigacion/2`].
## 4. Choques con lo ya anotado
Supongo que la clase corrida 38 es la 2.14 (24 por nivel); la escala de DO coincide con eso.
| Tema | Decidido | `habilidades.json` |
|---|---|---|
| FA mayor, negra con puntillo, ligadura que suma, mayor/menor por su nombre | Año 2, salvo que una pieza lo pida | 7.15, 10.2, 8.14 y 8.1 |
| Calderón | 34 = 2.10 | 8.12 |
| p y f escritas | 46 = 2.22 | 6.2 |
| Picado | 79 = 4.7 | 5.9 |
| Escala de DO, izquierda | 47 = 2.23 | 3.16 (me parece mejor; confirmar) |
| Medio paso | 67–69 = 3.19–3.21 | no existe |
| Corcheas, con el nombre «taca» | 13 = 1.13 | 3.13 |
## 5. Cambios propuestos
Orden: siembra / nombra / solo. «—» = este año solo se explora.
| Peldaño | Actual | Propuesta | Por qué |
|---|---|---|---|
| **`r-taca`** (nuevo) | — | 0.4 / 1.13 / 2.9 | «Taca» se dice, se palmea y se toca; no se exige leerla [P] |
| `r-corchea` | 0.4 / 3.13 / 4.10 | 1.13 / 3.13 / 4.10, requiere `r-taca` | Queda como corchea **leída** |
| `e-casa` | 2.4 / 2.17 / 4.16 | nombra 2.11, junto a `t-tres` | Es la misma idea, oída. Alivia 2.13–2.18 |
| `l-dosreng` · `m-paralelo` | nombran 2.13 · 2.15 | nombran 2.16 · 2.18 | Separarlos de la escala con pulgar (2.14) |
| `h-repasa` | 1.3 / 2.18 / 5.9 | nombra 1.18 | Ya se hace a diario; no es dificultad nueva |
| `t-tres` | 2.7 / 2.11 / 4.3 | solo 4.22; empezar con una o dos notas | Tres acordes que saltan cansan una mano pequeña [J] |
| `x-calderon` | 2.10 / 8.12 / 10.16 | 2.10 / 2.10 / 3.18 | Lo decidido; es un gesto |
| `x-pf` | 2.22 / 6.2 / 6.15 | nombra 3.5 | Lo decidido (2.22) cae en consolidación; 6.2 es tarde. La fuerza sí la ve el MIDI |
| `c-negras` | 0.3 / 3.6 / 4.11 | 0.3 / — / — | Es juego libre desde el Preludio; no necesita fecha |
| `m-espejo` | 2.21 / 5.2 / 5.12 | 2.15 / 4.3 / 4.21, requiere `m-turno` | Alivia 5.1–5.6 y prepara la escala en espejo |
| **`l-mediopaso`** (nuevo) | — | 3.19 / 4.5 / 4.18 | Falta: el FA♯ no se entiende sin él. `l-sost` lo requiere |
| `t-escsol` · `a-pedazos` | nombran 4.8 · 4.9 | nombran 4.9 · 4.10 | Un día de aire tras el sostenido |
| `i-transporta` | 2.20 / 4.10 / 5.16 | nombra 4.15 | Primero la casa de SOL firme |
| `t-picado` | 1.13 / 5.9 / 6.4 | 1.13 / 4.17 / 5.9 | Más cerca de lo decidido; la Köhler n.º 25 ya lo trae |
| `m-canon` | 1.18 / 5.6 / 5.20 | solo 6.15 | Llevar las dos voces uno mismo no sale en dos semanas [J]. En 6.1, el canon es con la app |
| **`l-bajo`** (nuevo) | — | 5.10 / 7.10 / 9.6 | Clave de fa más allá de DO–SOL; Köhler y K. 2 la usan |
| **`l-agudo`** (nuevo) | — | 7.10 / 8.4 / 9.10 | Leer de DO5 a LA5: con eso empieza el K. 2 |
| **`m-salto`** (nuevo) | — | 7.12 / 9.7 / 10.10 | La izquierda brinca una octava **soltando**, nunca estirando |
| `r-tresillo` | 9.15 / — / — | siembra 8.16 | Antes de que entre el K. 2 |
| `t-escfa` | 7.8 / 7.15 / 9.2 | 7.8 / — / — | Año 2. Leer la casa de FA sí se queda |
| `r-ligval` · `r-puntillo` | nombran 8.14 · 10.2 | solo siembra (5.8 · 1.16) | Año 2; ABRSM los lee en Grade 2 [F1]. El puntillo del Himno, de oído. Corregir las puertas 9.1 y 11.1 |
| `l-vista8` | 8.8 / 9.13 / 11.18 | solo — | Estudiar ocho compases, sí; leerlos a primera vista, no este año |
| `e-menor` | 3.18 / 8.1 / 8.17 | sin cambio, si Daniel confirma | La Köhler n.º 34 lo pide: cabe en la excepción |
| K. 2 (pieza) | entra en el nivel 9 | c. 1–4 en 9.13; c. 1–8 en el 10; c. 9–24 solo si la 10.24 sale firme | Que el final dependa del dominio |

**Probado [S]:** con estos cambios no aparece ningún error nuevo de orden, ningún bloque de los niveles 2 a 12 pasa de 5 y el tramo 4.7–4.11 baja de cinco días seguidos a tres. Quedan dos tramos de tres días: 3.9–3.11 y 4.9–4.11. No probé si un niño lo aguanta.
**Solo de oído, si salen en una pieza:** la anacrusa (Sublime gracia, nivel 3), las semicorcheas del motivo de Bach (nivel 5) y el ritmo de la música colombiana (nivel 10). Hoy no tienen peldaño; basta anotarlo.
**Nivel 1:** no muevo la 1.1 a la 1.12, ya trabajadas. Sus 26 nombres incluyen hábitos y juegos, pero conviene que la app compruebe máximo dos cosas por clase, como ya dice `progresion-lectura.md`.
## 6. Corcheas y Martinillo
**Corcheas leídas en la 3.13: sí. Pero «taca» se nombra en la 1.13.** No son lo mismo, y el mapa actual borró lo segundo. A favor de leerlas tarde: Faber las pone en 2A y Alfred en 1B [I]. En contra: la secuencia Kodály que revisamos las lee antes que la blanca [P], y ABRSM ya las incluye en la lectura de Initial [F1]. La 3.13 queda en medio y deja nueve meses de uso.
**Martinillo al nivel 2: solo la segunda mitad.** Las frases 1 y 2 (DO RE MI DO · MI FA SOL) caben en cinco dedos y ya estaban en la 1.14 y la 1.15. Que se queden allí, para no chocar con el Himno en la 1.16. La frase 3 pide corcheas y LA: hacia la 2.9. La frase 4 pide el SOL grave: que lo toque la izquierda, que ya sostiene DO y SOL desde la 2.2. Entera, hacia la 2.12; en canon, en el nivel 5 [J]. Falta la fuente de la partitura.
## 7. ¿Es honesta la meta?
**Las cuentas.** 288 clases × 15 min = 72 horas como máximo, y unas 40–48 tocando [J de `investigacion/3`]. Son 48 semanas sin una sola falta. Con 85 % de asistencia se llega a la clase 245 (11.5); con 75 %, a la 216 (9.24).
**Lo que dicen las fuentes** (ninguna es un estudio controlado):
- ABRSM estima 40 h para Initial y 60 h para Grade 1. Es el promedio para *preparar* ese examen, no una promesa desde cero [F1]. La frase «Initial cabe en ese tiempo» de la investigación se apoya en ese dato, y por eso es optimista.
- Una maestra calcula unas 200 h hasta el primer examen, y ella misma duda de la regla [F4]. Otra página dice 18–36 meses hasta Grade 1, y 2,5–3 años si empieza a los 5–7 [F5].
- El K. 2 está en Level 1 de RCM [F2] y una guía lo da como Grade 1 [F3].

| | Casi seguro | Meta honesta | Techo |
|---|---|---|---|
| **6 años** | 5–6 piezas de 8 compases, cinco dedos, manos por turnos | 6–7 piezas de 8–16 compases, izquierda sencilla, dos claves en cinco dedos: **camino a Initial**, no Initial completo | K. 2, c. 1–8, o entero con papá en la izquierda |
| **4 años** | 3–4 piezas cortas de memoria, pulso, nombres de teclas | 5 piezas, varias a dúo; lee DO–SOL con negra y blanca | Dos manos con una nota larga |

Todo el cuadro es [J]. El K. 2 completo queda como regalo si sobra camino, sin fecha y sin decírselo al niño. Para la meta de Daniel (acompañar en la iglesia a los 9), `c-acompana` y los tres acordes valen más que el K. 2.
**Ojo:** no llamarlo «nivel de examen» ante nadie. La app no ve postura, dedos ni tensión, y no oye cantar. Un examen sí mira o pide parte de eso.
## 8. El niño de 4 años
- **Dato:** cerca de la mitad sincroniza el pulso a los 4 [I]. En 130 niños músicos, empezar antes de los 7 ayudó poco y solo en una tarea; la práctica y la memoria de trabajo pesaron en otras [F6]. No hay que correr.
- **Ruta propia [J]:** los mismos peldaños, a dos clases por idea (ya decidido). A ese paso termina el año hacia el **nivel 6**, no el 12. Sus líneas de los niveles 7 a 12 describen el año siguiente.
- **Quitar del año:** K. 2 (también «la derecha del minueto»: baja sextas y sube a LA5), escala con pulgar sonando, clave de fa leída, y acordes de tres notas.
- **Dar más:** ecos, cantar, dúos con la app y teclas negras, en tramos de 1–2 minutos. «Solo», para él: notas en orden en dos días distintos; el ritmo se anota, pero no decide.
- **Su concierto:** al cerrar cada bloque de 6 o 12, con lo que tenga. No esperar a la 12.24.
## 9. ¿24 clases y bloques de 6?
**Sí, como calendario; no como prueba de aprendizaje.** Seis clases son una semana y 24 son cuatro. Ningún estudio hallado compara esos largos; pesa más el listón de dominio [I]. Ajustes [J]:
1. La clase puerta **informa, no encierra**. Lo que no salió pasa a repaso y vuelve en la siguiente semana.
2. Máximo tres nombres nuevos por bloque, y ninguno en días seguidos si son de la misma mano. Mi tabla aún deja bloques de 4 y 5 en los niveles 2 a 4; ahí está lo próximo por recortar.
3. Planear 44 semanas y dejar 4 libres para enfermedad y viajes. El nivel 12, sin nada nuevo, puede absorberlas.
4. Permitir saltar lo dominado y repetir un bloque sin que el número lo delate.
5. Revisar las fechas al terminar el nivel 2 con el registro real: cuántas clases pasan entre «nombra» y «solo».
## 10. Para decidir (recomiendo «sí» en las tres)
¿El K. 2 completo pasa de meta a regalo? · ¿Puntillo, ligadura que suma y escala de FA quedan en el año 2? · ¿El de 4 lleva calendario y concierto propios?
## Fuentes abiertas hoy
F1 [ABRSM Piano 2025–2026](https://caswells-strings.co.uk/wp-content/uploads/2025/07/ABRSM-Piano-syllabus-2025-2026.pdf) (copia en una tienda) · F2 [RCM Piano 2022](https://rcmusic-kentico-cdn.s3.amazonaws.com/rcm/media/main/about%20us/rcm%20publishing/piano-syllabus-2022-edition.pdf) · F3 [Piano & Theory, K. 2](https://pianoandtheory.co.nz/abrsm/2020/6/22/minuet-in-f-k2-mozart) · F4 [Elissa Milne](https://elissamilne.com/2010/08/20/examination-rules-how-many-hours-practice-does-it-take/) · F5 [MyPianoTeacher](https://mypianoteacher.net/about-exams/when-will-my-child-be-ready-for-the-grade-1-exam/) · F6 [Edad de inicio, práctica y cognición, PMC6483258](https://pmc.ncbi.nlm.nih.gov/articles/PMC6483258/) · Partitura: [K. 2, Mutopia](https://www.mutopiaproject.org/ftp/MozartWA/KV2/menuet_k2/menuet_k2-a4.pdf). F3 a F6 se leyeron por resumen automático; F3, F4 y F5 son opinión de maestros.
