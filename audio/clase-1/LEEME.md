# Audio de la clase 1

## Sonidos (`sfx/`)

Seis efectos generados con ElevenLabs (cuenta de Daniel): `sello-jsb`, `arpa-seccion`, `arpa-cierre`, `pagina-pasa`, `pluma-escribe` y `sello-pagina`.
Cada uno está en `.mp3`, tal como salió de ElevenLabs, y en `.ogg` (Opus 64 kbps, hecho con ffmpeg).

## Música de la portada (`musica/portada-bwv772.*`)

Es la **Invención 1 en Do mayor, BWV 772, de J. S. Bach**. Viene de la partitura; no hay nada compuesto por IA.

- **Fuente:** Mutopia Project, `partituras/originales/mutopia/bach-bwv772/bach-invention-01.mid` (referencia Mutopia-2008/06/15-40).
- **Edición base:** Bach-Gesellschaft Ausgabe (BGA), tomo 3, Breitkopf & Härtel, 1853.
- **Transcripción en LilyPond:** Jeff Covey.
- **Licencia:** Creative Commons Attribution-ShareAlike 3.0 (CC BY-SA 3.0). Hay que dar este crédito donde se use y compartir igual.

**Cómo se generó (2026-12-07):**

1. Se renderizó el MIDI de Mutopia, sin cambiar ninguna nota, con `herramientas/interprete/vista_previa.py`. Esa herramienta usa las muestras Salamander de `web/piano-datos.js`, las mismas del juego.
2. Se dejó el tempo del MIDI, negra = 80, que suena tranquilo. Dura unos 67 s con la obra completa.
3. Con ffmpeg se puso un fundido de entrada de 0,3 s y un fade-out suave de 3,5 s al final.
4. Salió en MP3 a 192 kbps y en `.ogg` (Opus 96 kbps).
