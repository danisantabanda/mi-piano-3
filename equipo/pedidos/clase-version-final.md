# Encargo · La clase 1 en versión final (Preludio de David + Lección 1)

Pide Daniel (8-dic): actualizar la clase con TODO lo hecho, que el Cerebro coordine, revisar animaciones, encuadres y voces que falten, y dejarla en versión final o muy cerca. **Nada se publica sin su sí final.** El PR 6 (diseño) se une junto con esto.

## Dónde está cada pieza (rama → qué trae)
| Pieza | Dónde vive | Estado |
|---|---|---|
| Código de la clase (Preludio + Lección 1) | `main` (`clase/`, `web/clase/`), PR 8, 9, 11, 12, 13 | Publicable; es la base |
| Ronda 2 y 3: personajes de cuerpo entero con ojos y boca, barra de avance, dúo con partitura grande, mano nueva, sonidos y música reales, guía de 3 hojas, panel de papá con gráficas | rama `claude/clase-ronda2` | Sin unir; **no está dentro de `claude/clase-guia-v3`** |
| Guía v3 (estrellitas para papás, menos texto, negra rellena sin «tan» junto al DO) | rama `claude/clase-guia-v3` (PR 14) | Sin unir; a Daniel le gustó |
| Guion final: Estrellita completa, posturas, Hora del lápiz, cinta, 15 min de piano + guías | `equipo/guion/clase-1.md` en `claude/project-thread-mcknok` (PR 10) | Sin unir |
| Arte aprobado: 25 hojas de personaje, personajes con ojos grandes y cuadros, portada por capas, escena del libro en 5 planos con Friedemann, posturas, manos, guía | `charlas/clase-1-diseno/` en `claude/project-thread-sjn5gw` y `claude/project-thread-scqvgr` (PR 6) | Aprobado por Daniel |
| Voces de Bach (Oslo): 149 mp3+ogg, ya con las 3 de la negra rellena | `voces/clase-1/bach/` en `claude/project-thread-scqvgr` | Completas contra el guion (146 ids) |
| Voces de Mozart (Charlee) y Tic (Winki) | `voces/clase-1/mozart/` y `tic/` | Generadas hoy; el PC las baja a la rama |
| Sonidos y música de portada (Invención 1) | `audio/clase-1/` en `claude/project-thread-scqvgr` | Listos |
| Intérprete musical (PR 7) | `claude/project-thread-0j6v36` | Sin unir; opcional para la mano izquierda de K. 265 |

## Qué hay que hacer (hilo de tarea «Integrar la clase final»)
1. Partir de `main` en una rama nueva `claude/clase-final`. Traer `clase-ronda2` y `clase-guia-v3` (resolver conflictos; la guía v3 manda en las hojas, ronda2 manda en personajes, barra y dúo).
2. Traer el arte aprobado de `claude/project-thread-scqvgr` (ya contiene sjn5gw): personajes nuevos, hojas, portada por capas, libro en 5 planos, posturas. Quitar las versiones viejas de personajes del código.
3. Poner el guion final como fuente: Estrellita completa con tres entradas del dúo, cuatro posturas (cuadro del niño al lado), Hora del lápiz con 3 hojitas, cinta «dónde vamos» (línea de tinta, 7 sellos), reloj que cuenta solo piano. Los ids de voz del guion ya existen en `voces/clase-1/`.
4. Conectar voces de Mozart (Charlee) y Tic (Winki); Tic: cuenta «un, dos, tres, cuá» y clic con cuadros der/izq; péndulo dibujado por el código al tempo.
5. Partitura grande (≈85 %), solo se ve el niño de la clase; Bach y Mozart solo aparecen al hablar.
6. Bolitas de los dedos en AZUL; el arcoíris es solo para las notas.
7. Pruebas: niño simulado (`pruebas/clase-nino.js`) en Preludio y Lección 1, 0 errores, y el detector de choques de encuadre (nada recortado ni tapado).
8. Entrega: PR en borrador a `main`, sin publicar. Reportar a los tres guardianes.

## Revisión de los guardianes (después de 8, en este orden)
- **Diseño:** animaciones (parpadeo 3–6 s, boca según la voz, venia y guiño, aplauso), encuadres en tablet apaisada y en horizontal/vertical, bordes y sombras, que no haya personajes duplicados, ojos grandes en todos.
- **Pedagogía:** que el guion se cumpla (pasos, tiempos, errores y ayudas a 4/8 s, silencios), que no falte ninguna frase, que la lección dure 15 min de piano + guías.
- **Juego:** recorrido desde que se abre la app hasta la vela, qué pasa sin piano, pausa y reanudar, panel de papá, que todo se maneje con el teclado.
- **Cerebro:** lista final de lo que falta (voces, imágenes, sonidos), tema de K. 265 firmado por Daniel, y la decisión de unir el PR 6 junto.

## Pendientes que no bloquean
- Voz de Beethoven (Daniel quiere elegirla).
- Firma de Daniel del MIDI del tema de K. 265 (partituras/transcripciones/mozart-k265-tema.mid).
- Música real del PC (Salamander) vs piano oficial («EW Piano de cola 290», tope de velocity 122).
