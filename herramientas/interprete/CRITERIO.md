---
name: interprete-mi-piano
description: Úsala en Mi Piano 3 para que una obra suene con intención y no torcida: escribir su carta de interpretación, correr el intérprete y preparar la escucha para la firma de Daniel.
---

# Intérprete de Mi Piano 3

La partitura dice **qué** notas; esta skill decide **cómo** se dicen. Sirve para cada obra de la app (la que toca la app sola, el dúo con el niño, la música del logo) y para cualquier render futuro con ECOSET.

## Leyes (no se negocian)
1. **La IA nunca compone.** Solo cambia fuerza, microtiempo, duración y pedal de las notas escritas. Ni una nota de más, de menos o cambiada. Los adornos (trinos, mordentes, apoyaturas) solo si están en la edición elegida y Daniel los firmó.
2. **Cuantizado, no torcido.** Cada nota se mide contra su rejilla y nunca se aleja más de `max_ms` (15 ms piano, 10 ms clave). Nada se acumula: el pulso no se corre. Lo único libre es el ritardando del final y el calderón escrito.
3. **El juez es el oído de Daniel.** Ninguna interpretación entra a la app sin que Daniel compare cuantizado contra interpretado y firme.
4. **Primero el pulso.** Son niños de 4 y 6 años aprendiendo pulso: rubato mínimo en Bach y en Mozart. La expresión va por fuerza, articulación y respiración, no por estirar el tiempo.

## El criterio, por época
**Barroco (Bach, Petzold, Anna Magdalena)**
- Bach pidió en la portada de las Invenciones (1723) aprender «una manera cantabile de tocar» y oír cómo se desarrollan las ideas: las voces conversan, ninguna acompaña. Se destaca quien dice el sujeto, un poco y nada más.
- Toque: semicorcheas casi ligadas, corcheas y negras despegadas, saltos más separados. C. P. E. Bach (*Versuch*, 1753, I cap. 3) describe las notas sin ligadura ni punto sostenidas cerca de la mitad de su valor; para niños y en piano moderno se usa un despegado más suave.
- Dinámica por terrazas suaves y arco de frase; la disonancia pesa más que su resolución (C. P. E. Bach).
- Sin pedal. En clave no hay dinámica: la expresión es articulación y una agógica mínima en el punto alto.
- Cadencias: respiran con los silencios que el compositor escribió; no se agregan pausas.

**Clásico (Mozart, Haydn, Türk, Diabelli)**
- Canto arriba, bajo debajo: la melodía manda y el acompañamiento sigue el arco más plano y más suave.
- Türk (*Klavierschule*, 1789, cap. VI): en la «manera ordinaria» se levanta el dedo un poco antes del valor completo; las ligaduras unen y la última nota de una ligadura se aligera.
- Leopold Mozart (*Violinschule*, 1756): el tiempo fuerte pesa más; la nota repetida o la que cierra una figura se aligera.
- W. A. Mozart (carta a su padre, 23-24 oct. 1777): en el tempo rubato la mano izquierda no se entera, sigue en tiempo. Por eso aquí la izquierda nunca se mueve y la derecha apenas se adelanta 6 ms.
- Frases de 4 compases que respiran como al cantar: la última nota se corta antes y la frase siguiente entra a tiempo.
- Pedal ligero o nada; nunca para tapar.

## Cómo se trabaja una obra
1. **Leer la partitura original** (`partituras/originales/`), no solo la transcripción: frases, cadencias, cumbres, matices escritos, ligaduras, adornos.
2. **Escribir la carta** en `partituras/interpretacion/<id>.json`:
   - `epoca`, `instrumento` (`piano` o `clave`), `tempo` en negras por minuto, `melodia` (`md`, `mi` o `iguales`).
   - `frases`: `[{"compases":[1,4], "cumbre":3, "dinamica":"mf", "final":"respira|cadencia|enlaza"}]`. La cumbre es el compás del punto alto; `enlaza` cuando la música no respira.
   - `entradas` del sujeto (Bach), `final` (`ritardando` 0,06 a 0,12, `tiempos`, `fermata` solo si está escrita), `pedal`, `max_ms`, `semilla`.
   - `notas_del_interprete`: dos o tres frases en lenguaje de músico, para Daniel.
   - Los matices los pone la partitura si los trae. Si no, la propuesta se dice como propuesta.
3. **Correr:** `python3 herramientas/interprete/interpretar.py partituras/interpretacion/<id>.json`. Sale el cuantizado, el interpretado y un informe. La verificación corre sola y falla si cambió una nota o si algo se salió del pulso.
4. **Escuchar:** `python3 herramientas/interprete/vista_previa.py <mid> <mp3>` (piano Salamander) para los dos MIDI. Cuando exista el MCP de ECOSET, `herramientas/interprete/ecoset.py` renderiza con las librerías de Daniel (piano o clave); hasta entonces es solo la interfaz.
5. **Entregar a Daniel** los dos MP3 lado a lado con las notas del intérprete y un cuestionario corto si hay decisiones (tempo, dinámica de una sección, adorno sí o no). Al firmar, se anota en `partituras/manifiesto.json`.

## Afinar
Las reglas son constantes con nombre al principio de `herramientas/interprete/interpretar.py` (dinámicas, arco, acentos, articulación, respiración, microtiempos). Si Daniel dice «más cantado», «más suave la B» o «muy cortado», se cambia la carta de esa obra. Si el comentario vale para todas las obras de la época, se cambia la constante y se anota aquí.

## Errores típicos que hay que evitar
- Torcer el tiempo para «expresar»: si se oye torcido, el tope está mal o la carta pide demasiado.
- Las dos manos igual de fuertes en Mozart.
- Pedal en Bach, o en el clave.
- Velocity por encima de 122: el EW Piano de cola 290 (el piano elegido para render en ECOSET) falla en la capa más alta.
- Calderón o ritardando donde la partitura no los pide.
- Inventar un adorno «de época» que no está escrito.
