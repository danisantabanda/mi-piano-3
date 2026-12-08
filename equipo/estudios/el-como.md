# El cómo · la metodología de la clase
> **7-dic, Daniel:** aprobado con dos cambios: clases separadas (sin dúo de los jueves) y app lo más autónoma posible (el adulto cerca no conduce).
Guardián de la pedagogía (con el sombrero del Guardián de la clase), 7-dic-2026. Sale de `plan-de-estudios.md` y `repertorio-maestros.md`. **E** = evidencia, **J** = juicio mío.

## 1. Los principios
1. **Sonido antes que símbolo:** se oye, se canta y se toca; el signo llega después, a nombrar lo que ya suena (E: Gordon, *audiation*; Suzuki).
2. **Cantar antes de tocar:** lo que no se canta no se toca. Bach canta cada cosa nueva.
3. **Recordar antes que repetir:** la clase abre con un intento sin ayuda de lo de ayer; ese intento es el que cuenta (E: Roediger y Karpicke 2006; Cepeda 2006).
4. **Una idea a la vez:** una cosa nueva por clase, y cada repetición cambia algo que se oye (nunca 3 iguales).
5. **El error es amable; aporrear no avanza:** errar trae otra escucha, no un castigo. Aporrear detiene la música.
6. **Tocar cantable**, como pide Bach en el prefacio de sus Invenciones (1723): «una manera cantable de tocar». Sonido bonito antes que rapidez.
7. **La alegría sale de la música:** el premio es que suene Mozart contigo. No hay monedas.

## 2. Los momentos de la clase
**Bach** enseña y canta. **Tic** marca el pulso: callado en «espera», golpecito en «a tu ritmo», «un, dos, tres, cuá» y clic en «a tempo». Arriba, una tira de 7 puntos dice en qué momento va la clase; nada se mueve si no es música.

| Momento | Bach y Tic | El niño | La pantalla | La app mide |
|---|---|---|---|---|
| Bienvenida y postura | Bach abre el cuaderno del niño. Postura en 4 gestos: banco, pies, espalda, «mano de burbuja». Respiran. | Se acomoda; tecla aguda = «listo» | El cuaderno y Bach. Dibujo de la postura | Nada. Pide la tecla aguda |
| Repaso de memoria | «¿Te acuerdas de…?» Sin demostración previa | Toca 1–3 cosas de memoria | Teclado espejo, sin la nota marcada | Primer intento: % a tiempo, ayudas, aporreo |
| Lo nuevo | Lo canta, lo demuestra; eco; escalera | Escucha, canta, imita | Tecla que brilla al sonar; el signo aparece después | Acierto por paso de la escalera |
| La guía | «Toma tu lápiz.» La app espera | Llena la hoja | Qué hacer, en grande | Nada (cualquier tecla = terminé) |
| Práctica dirigida | Variaciones del patrón: registro, dedo, *p/f*, Tic más lento | Toca | Teclado o pentagrama según la etapa | % a tiempo, aporreo, dudas, mejor intento |
| Música de verdad | Escuchan la obra; la cantan; dúo | Toca su trozo literal | La obra, con su trozo resaltado | Su trozo dentro del dúo |
| Cierre | Bach escribe la página de hoy en el cuaderno: «Hoy aprendiste…» y «Mañana…» | Marca la hoja; tecla aguda = adiós | La página del cuaderno | Guarda el día |

**Cómo responde (igual en toda la clase):**
- **Acierto:** suena y sigue, sin «¡bien!» cada vez. Bach nombra lo bueno una vez y en concreto («ese DO sonó redondo»).
- **Error:** la tecla correcta brilla y se oye; Bach canta la frase otra vez. A los 3 fallos la app demuestra; a los 5, Tic toca con él (ya existe en `src/dia.js`).
- **Duda** (4 s sin tocar en «espera»): brilla la tecla. A los 8 s, Bach la canta. Nunca se cuenta como error.
- **Aporreo** (dos notas a menos de 0,1 s, o muchas sin pulso): la música para. Bach muestra el gesto de silencio (manos en las rodillas) y retoma desde la frase. No avanza ni cuenta. Si vuelve a pasar, la clase salta a un bloque de cuerpo y canto.
- **Teclas de control:** cualquier tecla sigue; la más grave = otra vez; la más aguda = sigamos.

**Clase 1, martes 26 de enero, 15 minutos de piano cada uno (más las guías; ver DECISIONES, 8-dic)** (Mozart, tema de las Variaciones K. 265: el niño toca un trozo literal y la app toca el resto, copiado de la partitura):

| min | Sarah | David |
|---|---|---|
| 0–1 | «En 1720 empecé un cuaderno para mi hijo Friedemann. Hoy empiezo el tuyo.» Postura | Lo mismo, más corto; postura con la canción de las manos |
| 1–4 | Reto de entrada: DO «tan» ×4 con Tic; encontrar todos los DO; eco de 3 notas | Cuerpo: palmas en las rodillas con Tic, lento y rápido (2 min) |
| 4–7 | Pulso con el cuerpo, luego negra «tan» en DO: espera → a tu ritmo → a tempo | DO vive junto a las 2 teclas negras: buscar DO grave, del medio y agudo (solo «espera») |
| 7–9 | Hoja: dibuja tu mano y numera 1–5 (Bach numeraba los dedos en el cuaderno de Friedemann) | Hoja: pega el sticker en cada DO del teclado impreso (1,5 min) |
| 9–13 | DO «tan» en 3 registros, *p* y *f*, dedo 1 y 3, Tic a 60 y a 72 | Canto: «Estrellita» con la-la (1 min); DO «tan» ×4 a tu ritmo, grave y agudo (2 min) |
| 13–14,5 | Escuchar el tema de Mozart. Cantarlo. Dúo: toca «DO DO» al empezar y al volver a empezar | Escuchar el tema. Dúo: toca el último DO, largo y suave |
| 14,5–15 | «Hoy: el pulso y el DO. Mañana: dos vecinas de DO» | «Hoy: dónde vive DO. Mañana: su vecina» |

## 3. Cómo se enseña
**Una idea nueva** (ej.: la blanca «taaan»):
1. **Escuchar en la obra:** «en el tema de Mozart, este SOL dura más».
2. **Cantar:** «tan tan taaan» con Bach; el brazo marca lo largo.
3. **Eco:** Bach toca, el niño repite; 2–3 ecos, cada uno distinto.
4. **La escalera:** espera → a tu ritmo → a tempo. Se sube un peldaño con un intento de ≥80 %.
5. **Leer después:** la figura aparece en pantalla y en la hoja.

**Un trozo de obra en dúo:**
1. **De oído primero:** escucharlo en la obra, cantarlo, eco frase a frase.
2. **Por pedazos** de 2 compases como máximo (David: 1).
3. **Todo-parte-todo:** la obra entera (la app), luego el pedazo solo, luego el pedazo dentro de la obra (J: práctica común en la enseñanza motora).
4. **La app toca la otra mano**, copiada de la partitura. En «espera» y «a tu ritmo» la app lo sigue; en «a tempo», lo lleva Tic.
5. **Tempo:** empieza al 60 % del tempo meta. Sube 5 % después de cada intento limpio (≥90 %, sin ayuda) y nunca pasa la meta. Si sale con errores, se queda donde está.

## 4. Repaso y dominio
- **Pase:** ≥80 % de notas a tiempo, en el primer intento del día, sin demostración ni «toca conmigo»; aporrear no cuenta.
- **Dominado:** 2 pases en días distintos. Daniel puede marcarlo o reabrirlo el viernes.
- **Cajas** de 1·2·4·8 clases. Un pase sube una caja. Un fallo la baja y vuelve variado en la práctica de ese mismo día.
- **Repaso diario:** lo de ayer y lo vencido más antiguo, 3 como máximo. Siempre primero y sin ayuda.
- **Lo nuevo** abre solo si lo anterior está dominado. Si no, «lo nuevo» se vuelve variación de lo que falta.
- **Todo se cuenta en clases, no en fechas.** Si un día no practican, mañana sigue la clase que tocaba: no hay rachas rotas ni nada «vencido» que se pierda. Tras más de una semana sin clase: un «reencuentro» (repaso y obra, nada nuevo). Las fechas se corren.

## 5. La alegría sin monedas
E: los premios externos por algo que ya gusta bajan las ganas de hacerlo (Lepper, Greene y Nisbett 1973; Deci, Koestner y Ryan 1999). Por eso no hay monedas. J: lo que hace que David quiera volver mañana:
- **Rito igual cada día:** la misma bienvenida, la misma tira, el mismo adiós. A los 4 años, saber qué viene da seguridad.
- **Sonar grande desde el día 1:** un DO suyo cierra el tema de Mozart. Es real y es suyo.
- **Bach lo recuerda** («ayer tu DO sonó suave») y su cuaderno crece una página por clase, que suena al abrirla. En papel, la guía se llena igual.
- **La sorpresa es música:** cada semana Bach trae una variación nueva de K. 265 para escuchar. Es un regalo que no depende de acertar.
- **Un «mañana…»** que deja ganas: la vecina de DO, el final de la frase.
- **El viernes toca para alguien:** papá en dúo, mamá escucha.

## 6. David en 15 minutos
Bloques de 2 minutos como máximo, que alternan **teclado → cuerpo o canto → teclado**. Cuerpo siempre sentado: palmas en las rodillas, brazos que se mecen, manos que «duermen».

Minutos de David (Sarah entre paréntesis): bienvenida 1 (1) · repaso 1,5 (3) · cuerpo 1,5 (—) · lo nuevo 2, cada idea en 2 clases (3) · guía 1,5, pegar y colorear (2) · canto 1 (—) · práctica 2,5 (4) · obra 3, más escucha que toque (1,5) · cierre 1 (0,5).
Para David: más «espera» y menos «a tempo»; trozo de 1 compás; ecos de 3 notas; casi nada de lectura. Si aporrea 2 veces seguidas o tarda en responder, la app adelanta el bloque de cuerpo o canto (J).

## 7. El viernes con Daniel (30 min, los dos)
| min | Qué |
|---|---|
| 0–3 | Concierto de la semana: cada uno toca su trozo en dúo con la app. Daniel solo escucha. |
| 3–8 | Hojas: revisa las 3 guías; sella la página con el sello de Bach. |
| 8–18 | Sarah (10 min): con el informe, lo que falló en el repaso. Corrige lo que la app no ve: postura, muñeca, digitación, cantar afinado. Marca o reabre «dominado». |
| 18–26 | David (8 min): lo mismo, más corto, y canta con él. |
| 26–30 | Dúo de verdad: Daniel toca la parte de Mozart y cada niño, su trozo. Entrega la hoja 4. Firma 1–2 piezas verificadas a oído. |

## 8. Preguntas para Daniel (recomendada en negrita)
1. **Hermanos:** **a) clases separadas; los jueves, 2 min de dúo entre los dos** · b) Sarah primero y David mira · c) juntos al piano.
2. **Adulto de martes a jueves:** **a) uno cerca que no conduce; ayuda con el lápiz y la postura de David** · b) nadie: la app sola · c) papá siempre al lado.
3. **Micrófono:** **a) graba el canto y el trozo del jueves sin juzgarlos, para el viernes** · b) sin micrófono · c) mide la afinación.
4. **Reto de entrada de Sarah:** **a) lo que pase sin ayuda entra a la caja 4 y la clase va más rápido, pero no se salta ni obra ni historia** · b) empieza en la clase 1 como David.
5. **Tu «dominado» del viernes:** **a) vale como un pase y puedes reabrir** · b) manda sobre la app · c) solo informativo.
6. **Tempo meta de cada trozo:** **a) lo fijas al verificarlo (J: ~70 % del tempo de concierto en el año 1)** · b) el tempo de la partitura · c) el que diga la app.
