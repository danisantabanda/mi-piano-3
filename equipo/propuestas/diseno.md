# Propuesta · Guardián del diseño (7-dic)

## 1. Dónde estamos
- **Lindo:** las ilustraciones de Gemini (Belén de noche, Salón de Bach, título) y los colores DO–SI. El nivel está.
- **Flojo:** el juego y las ilustraciones son dos mundos distintos: tarjetas blancas planas sobre el arte, el pueblo del juego (mosaico azul) por debajo de su referencia y muñecos diminutos en el mapa. El manual v1 se quedó atrás: dice Outfit/Crimson y la skill dice Alegreya/Andika; dice Sarah «viajera con luz-cruz» y Gemini la pinta con corona y vestido rosa. No hay hoja de expresiones, luz, movimiento ni sonido.

## 2. Manual de marca v2 · «Laboratorio vivo» (HTML, como ECOSET)
Una página `marca/laboratorio.html` con piezas que se mueven y suenan, no un PDF. El PDF para imprimir sale de ella.
1. **Idea y voz:** una frase de marca y cómo hablamos (ya está, se pule).
2. **Personajes:** hoja de modelo por personaje (frente, lado, espalda, proporciones, paleta cerrada), **8 expresiones** (feliz, piensa, sorpresa, orgullo, ánimo tras error, canta, duerme, saluda) y siluetas reconocibles en 1 s. Se fija canon: Sarah con corona o sin ella (pregunta 2).
3. **Luz por hora del día:** amanecer (estudio), tarde (juego libre), noche (concierto y premio). Tres paletas de luz sobre la misma escena; los colores de nota no cambian nunca.
4. **Iconografía:** 24 íconos propios (pulso, oído, voz, mano, estrella, llave, mapa…), mismo trazo y borde de tinta. Sin emojis.
5. **Letras:** una sola decisión, para pantalla y para papel (pregunta 3).
6. **Piezas de interfaz:** marcos de diálogo y tarjetas que «pertenecen» al arte (pergamino con borde iluminado) en vez de cajas blancas.
7. **Movimiento:** curvas y tiempos (entrar 250 ms, premio 600 ms con rebote), idle con respirar y parpadear, nada que tape el pulso de Tic.
8. **Sonido de marca:** voces, música y sonidos de interfaz (abajo), que se oyen en la página.
9. **Guías impresas** y **Así no**.
**Qué cambia según el estilo:** con pixel art, cuadrícula, escalado entero y animación por cuadros; con gráficos más ricos, pinceladas suaves, contorno más fino y animación por capas (parallax, luz que se mueve). Capítulos 1, 3, 4, 5, 8 y 9 sirven igual en los dos.

## 3. Voces (ElevenLabs, cuenta de Daniel; nunca su voz)
Acento **latino neutro con tono colombiano suave** (el manual dice «español de Colombia, de tú»).
- **Bach (Baj):** hombre mayor, cálido, calmado, sabio, que sonríe. Candidatas: «Ivan – Wise» (ya está en el espacio de trabajo de Daniel) o «Matías – Narrador cálido».
- **Narrador:** mujer cálida y pausada, como un cuento antes de dormir: «Patricia – Warm Latina» o «Luna» (colombiana).
- **Tic:** voz diseñada (creative_design_voice): pequeño, brillante y metálico, con frases de 1–3 palabras y pitidos al pulso.
- **Sarah y David:** recomiendo que **no hablen** (el niño es el personaje); si acaso, interjecciones diseñadas («¡sí!», «¡uy!»).
- **Vecinos:** 3 o 4 voces de la biblioteca (abuela, panadero, pastor), solo en rincones.
**Dirección:** frases cortas, una idea; signos y pausas («…») para el ritmo; estabilidad media-alta en Bach y en el narrador, más baja en Tic. Diccionario de pronunciación: Baj, tan, taca, taaan, sh, DO RE MI.
**Proceso:** guion aprobado por pedagogía → 2–3 frases de prueba por voz → Daniel elige → tanda en Sonnet → se publica en `voces-publicadas/`.

## 4. Música y sonido
- **Instrumentos de época:** clavecín, órgano, flauta dulce y cuerdas pulsadas; el piano Salamander sigue siendo «tu» piano.
- **La canción de la unidad que crece:** cada lugar del día añade una capa (pulso → bajo → melodía → coro) y el órgano del día la toca completa. Juicio: es la pieza que más «marca» da.
- **Sonidos de interfaz:** acierto con la nota tocada más un brillo; «casi» suave; error amable (una madera, nunca un zumbido); premio con un arpegio en la tonalidad del día.

## 5. Antes de finales de enero vs. después
**Mínimo lindo:** letras y canon de personajes unificados; marcos de diálogo y tarjetas nuevos; Bach, narrador y Tic en ElevenLabs para el día 1–3; 4 sonidos de interfaz; laboratorio v2 con capítulos 2, 5, 6 y 8.
**Puede esperar:** luz por hora del día, los 24 íconos, vecinos, la canción que crece completa y el PDF v2.

## 6. Qué necesito y preguntas
**De pedagogía:** guiones de días 1–3 con el número de frases por personaje y las palabras exactas de sílabas. **De juego:** tamaños mínimos para 4 años y cuánto debe durar cada animación sin frenar.
1. ¿Acento de las voces? a) latino neutro/colombiano suave ★ b) colombiano marcado c) neutro de doblaje.
2. ¿Sarah lleva corona? a) sí, como en Gemini ★ b) solo en el concierto c) no, viajera con su luz.
3. ¿Letras? a) Alegreya títulos + Andika lectura + Pixelify detalles ★ b) Outfit + Crimson como el manual v1.
4. ¿Sarah y David hablan? a) no, solo interjecciones ★ b) frases cortas c) sí.
5. ¿Tic habla? a) pitidos y 1–3 palabras ★ b) frases normales c) solo pitidos.
6. ¿Bach? a) mayor, sabio y tierno ★ b) adulto enérgico c) abuelo gracioso.
7. ¿Manual v2 dónde? a) laboratorio vivo HTML + PDF ★ b) solo PDF.
8. ¿Música? a) canción de la unidad que crece ★ b) fondo suave por lugar.
