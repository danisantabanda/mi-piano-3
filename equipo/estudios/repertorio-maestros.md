# Repertorio de los maestros · qué tocan Sarah y David
Guardián de la pedagogía, 7-dic-2026. Responde a Daniel: «Sus profesores son Bach, Mozart y Beethoven». **E** = evidencia (con fuente), **J** = juicio mío. Enlaces IMSLP abiertos hoy salvo «sin verificar».

## 1. El problema honesto y 4 vías
A los 4 y 6 años nadie toca un minueto de Bach entero el primer mes: tiene 16 compases, dos manos y rango de octava. Opciones sin que la IA componga:
| Vía | Qué es | Fiel | Límite |
|---|---|---|---|
| a. Piezas de los maestros y su época **para principiantes** | Klavierbüchlein de W. F. Bach (1720), Notenbuch de Anna Magdalena (1725), de Nannerl (1759) y de Wolfgang (1762), K. 1–5 de Mozart niño, Türk *120 Handstücke* (1792), Diabelli op. 149, Köhler op. 190, Gurlitt op. 117, Schumann op. 68, Chaikovski op. 39 | 100 % | Las de Bach y Mozart piden más que 5 dedos; las de 5 notas son de Türk, Diabelli, Köhler: «maestros menores» |
| b. **Dúo con la obra real** | El niño toca un fragmento literal (la melodía tal cual); la app toca el resto de la partitura original | Fiel si la parte de la app sale de la partitura, no de acordes generados | Hay que transcribir la obra entera, no solo la melodía |
| c. **Escuchar y cantar** la obra maestra antes de tocarla | Grabación DP o MIDI de la partitura; el niño canta el tema | 100 % | No se toca; sola no enseña piano |
| d. **Temas que los maestros variaron** | Estrellita = tema de Mozart K. 265; Himno de la alegría = Beethoven op. 125 | La melodía es literal | Transportar o recortar ya es decisión editorial |

**Recomendada (J): c + b + a juntas, d como puerta.** Cada unidad tiene una obra maestra que se escucha y se canta (c); el niño toca un trozo literal de ella en dúo con la app (b); y la práctica de técnica sale de piezas para principiantes de la época (a). Diabelli op. 149 es justo el modelo b escrito en 1831: el alumno (*primo*) toca 5 notas y el maestro (*secondo*) la armonía; aquí el secondo lo toca la app o Daniel.

**La línea de fidelidad (para que Daniel la fije):**
1. **Literal**: notas y ritmo del original, en cualquier octava. Sí.
2. **Transportado**: mismas notas relativas, otra tonalidad (Himno en DO, no en RE de la sinfonía). J: sí, se dice en pantalla «Beethoven lo escribió en RE».
3. **Recortado**: un fragmento, sin cambiar notas. Sí, si se dice cuántos compases son.
4. **Reducido**: orquesta a piano. Solo con reducciones de época (p. ej. Liszt, sinfonías de Beethoven S. 464, *sin verificar*), nunca hechas por la IA.
5. **Simplificado o compuesto** (notas cambiadas, acompañamiento generado): **no**. Ojo: hoy `src/villancicos.js` genera la banda desde cifrados (`ac`); con esta regla esa banda es un arreglo.

## 2. Mapa por unidad
ESCUCHAR · CANTAR · TOCAR (S = Sarah, D = David). Nivel 1 = 5 dedos una mano.
| # | Escuchar (obra maestra) | Cantar | Tocar |
|---|---|---|---|
| 1 Pulso | Mozart, 12 Variaciones K. 265 [IMSLP](https://imslp.org/wiki/12_Variations_on_'Ah,_vous_dirai-je_maman',_K.265/300e_(Mozart,_Wolfgang_Amadeus)): tema y 2–3 variaciones | Estrellita (tema francés anónimo, 1761) | S: tema de K. 265, mano derecha literal (está en DO), la app toca la izquierda de Mozart. D: frase 2. Nivel 1–2 |
| 2 Líneas | Haydn, Sinfonía 94 «Sorpresa», II [IMSLP](https://imslp.org/wiki/Symphony_No.94_in_G_major,_Hob.I:94_(Haydn,_Joseph)); Mahler, Sinf. 1, III (Martinillo en menor, *sin verificar*) | Martinillo (tradicional) | Tema del Andante de Haydn (DO DO MI MI SOL SOL MI: 1-3-5, saltos), literal en DO. La frase 2 baja a SI y SOL graves: S la toca con cambio de posición; D solo la frase 1 |
| 3 Coral | Bach, coral «O Haupt voll Blut und Wunden», Pasión según san Mateo BWV 244 (*sin verificar*) | Cristo me ama (Bradbury, 1862) | Cadencias I-IV-V-I en bloque tomadas de un coral de Bach (*sin verificar cuál*); Türk vol. 1 [IMSLP](https://imslp.org/wiki/120_Handstücke_für_angehende_Klavierspieler_(Türk,_Daniel_Gottlob)) |
| 4 Dos claves | Beethoven, Sinf. 9 op. 125, IV [IMSLP](https://imslp.org/wiki/Symphony_No.9,_Op.125_(Beethoven,_Ludwig_van)) | Himno de la alegría | S: tema de Beethoven transportado a DO, luego en la izquierda. D: 4 compases. Diabelli op. 149 n.º 1 a 4 manos [IMSLP](https://imslp.org/wiki/28_Melodische_%C3%9Cbungsst%C3%BCcke,_Op.149_(Diabelli,_Anton)) |
| 5 Vals | Mozart, Minueto K. 1 (1e), escrito a los 5–6 años [IMSLP](https://imslp.org/wiki/Minuet,_K.1_(Mozart,_Wolfgang_Amadeus)); J. Strauss II, *El Danubio azul* op. 314 (*sin verificar*) | Sublime gracia (*New Britain*, tradicional) | S: pieza en 3/4 de Köhler op. 190 [IMSLP](https://imslp.org/wiki/Die_allerleichtesten_Übungsstücke,_Op.190_(Köhler,_Louis)) o del Notenbuch de Nannerl [IMSLP](https://imslp.org/wiki/Nannerl's_Music_Book_(Mozart,_Leopold)); D: bajo de vals 1-2-3 en dúo |
| 6 Casa de SOL | Petzold, Minueto BWV Anh. 114 (Notenbuch de Anna Magdalena) [IMSLP](https://imslp.org/wiki/Minuet_in_G_major,_BWV_Anh.114_(Pezold,_Christian)); Bach, Minueto BWV 841 [IMSLP](https://imslp.org/wiki/Minuet_in_G_major,_BWV_841_(Bach,_Johann_Sebastian)) | Tema del minueto con «la-la» | S: compases 1–8 mano derecha literal (rango de octava, 1 cambio de posición); la app toca la izquierda original. D: el bajo SOL en pulso |
| 7 Fuerte y suave | Haydn 94, II otra vez: el golpe *ff*; Bach, «Jesus bleibet meine Freude», BWV 147 (*sin verificar*) | Jesús, alegría | S: Haydn con *p* y *f* escritos por Haydn; Schumann op. 68 n.º 1 «Melodía» [IMSLP](https://imslp.org/wiki/Album_für_die_Jugend,_Op.68_(Schumann,_Robert)) (legato, a ver si alcanza). D: Haydn suave/fuerte |
| 8 Nuestra tierra | Pedro Morales Pino († 1926), obras en IMSLP [lista](https://imslp.org/wiki/Category:Morales,_Pedro); Luis A. Calvo, Intermezzo n.º 1 [IMSLP](https://imslp.org/wiki/Intermezzo_No.1_(Calvo,_Luis_Antonio)) | Bambuco tradicional | Fragmento literal de Morales Pino o Calvo (*elegir tras ver la partitura*) |
| 9 Bartók | Bartók, *Para niños* Sz. 42, vol. 1, ed. Rozsnyai 1909 [IMSLP](https://imslp.org/wiki/For_Children,_Sz.42_(Bart%C3%B3k,_B%C3%A9la)) | La canción húngara de cada pieza | S: n.º 1–3 (canciones infantiles, muy fáciles). D: melodía en teclas negras. Mikrokosmos 1 solo si hace falta (ver §3) |
| 10 Servir | Bach, BWV 147 completo | En tu mano (con permiso) | Melodía del coral de BWV 147 (de Johann Schop, 1642, armonizada por Bach); forma AB con Türk |
| 11 Concierto | Lo que ellos elijan | — | Programa: K. 265 en dúo, Haydn, Himno, Minueto Anh. 114, Bartók |

Para técnica diaria (vía a): Türk vol. 1, Diabelli op. 149 y Köhler op. 190 cubren 5 notas; Gurlitt op. 117 [IMSLP](https://imslp.org/wiki/Anfangs-Stunden,_Op.117_(Gurlitt,_Cornelius)) y Chaikovski op. 39 (*sin verificar*) quedan para el año 2. **J:** no revisé pieza por pieza cuáles caben en 5 dedos. Eso se hace al transcribir.

## 3. Derechos
- **E:** Colombia, Ley 23 de 1982, art. 21: vida + 80 años. DP si el autor murió antes de 1946. Todos los de arriba cumplen; Calvo y Bartók († 1945) cumplen desde el 1-ene-2026.
- **E:** la edición también cuenta. Un editor moderno tiene derecho sobre su trabajo (art. 16). Usar escaneos antiguos: Türk 1797/1805, Diabelli Spina o Peters del siglo XIX, Köhler Gutheil c. 1880, Bartók Rozsnyai 1909. Evitar Henle, Bärenreiter, Schott 1996 y Peter Bartók 1987.
- **Dudoso:** *Mikrokosmos* (Boosey 1940) es DP en Colombia, la UE y Canadá, no en EE. UU. (IMSLP). *Para niños* original (1909) es DP en EE. UU. pero no en la UE; la revisión de 1947 al revés. En Colombia ambos son DP. Si la app se publica fuera, usar Rozsnyai 1909. Letras en español de los himnos: verificar el traductor. Grabaciones para escuchar: la obra es DP, la grabación no; usar MIDI propio de la partitura o grabaciones DP (Musopen).

## 4. De IMSLP al juego
1. **Elegir edición**: escaneo antiguo; anotar n.º IMSLP, editor y año.
2. **Transcribir** a MusicXML (MuseScore) o a la notación compacta de `src/villancicos.js`. Lo hace un ayudante Sonnet. Cada pieza lleva `fuente`, `compases`, `fidelidad` (1–5 según §1) y la parte de la app copiada de la misma partitura.
3. **Revisar contra el original**, compás por compás: el ayudante renderiza y el Guardián compara con el PDF.
4. **A oído**: Daniel lo toca o lo escucha y firma «verificado: Daniel, fecha». Sin firma no llega a los niños (regla de la ficha).
5. El juego lo dibuja y lo toca. La IA nunca escribe notas que no estén en la fuente.

## 5. Qué cambia en el plan
- Estrellita se presenta como **«el tema que Mozart variaba»**, tocada en dúo con la izquierda de Mozart; la unidad 1 escucha 1 variación por semana.
- Haydn 94 entra en la unidad 2 (1-3-5 y saltos, en DO) y vuelve en la 7 (*p*/*f*). Es la mejor pieza para David (J).
- La «banda de Bach» deja de inventar acompañamiento: toca la parte original del dúo.
- Bartók: *Para niños* antes que *Mikrokosmos*.
- «Entender»: los 10 compositores de Sarah salen de este mapa (Bach, Mozart, Haydn, Beethoven, Schumann, Bartók, Morales Pino, Calvo, Türk/Diabelli, Petzold).
- Coste (J): cada obra pide transcripción, revisión y firma. Unas 25 piezas en el año, 2 o 3 por unidad.

## 6. Preguntas para Daniel (recomendada en negrita)
1. ¿Dónde está la línea? **a) literal, transportado y recortado; reducción solo de época** · b) solo literal en tonalidad original · c) se permite simplificar.
2. ¿La banda que acompaña? **a) solo la parte original de la partitura** · b) acordes generados del cifrado (lo de hoy) · c) sin banda.
3. ¿Los «maestros menores» de 5 notas (Türk, Diabelli, Köhler)? **a) sí, para técnica, presentados como «maestros de la época de Mozart y Beethoven que escribían para niños»** · b) solo Bach, Mozart, Haydn y Beethoven.
4. ¿Estrellita? **a) «el tema de Mozart», con K. 265 en el oído** · b) canción infantil, Mozart después.
5. ¿Himnos de iglesia (Cristo me ama, Sublime gracia)? **a) se quedan como canto y acompañamiento; el TOCAR principal es de los maestros** · b) fuera · c) iguales a las obras.
6. ¿Quién firma la verificación a oído? **a) Daniel, el viernes, 2 piezas por semana como máximo** · b) el Guardián solo.
