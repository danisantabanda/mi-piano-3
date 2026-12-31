# Partituras de Mi Piano 3

Aquí vive el repertorio real. La IA nunca compone: todo sale de una partitura de dominio público.

- `manifiesto.json`: cada obra con su edición elegida, enlace de IMSLP, para qué se usa y su estado (elegida → descargada → transcrita → revisada → firmada).
- `candidatas.md`: lo que encontró la búsqueda (todas las ediciones), para elegir.
- `originales/`: los PDF tal como vienen de IMSLP.
- `transcripciones/`: cada pieza en código, con su fuente, compases y nivel de fidelidad (1 literal, 2 transportado, 3 recortado, 4 reducción de época).

## El equipo de reclutamiento
| Paso | Quién | Modelo |
|---|---|---|
| Buscar ediciones en IMSLP | Buscador | Haiku |
| Elegir edición y fragmento | Guardián de la pedagogía | Opus |
| Descargar | Daniel, a mano en el navegador; `herramientas/bajar-partituras.py` solo comprueba el archivo | — |
| Transcribir | Transcriptor | Sonnet |
| Comparar compás por compás con el PDF | Revisor | Sonnet (Opus si hay duda) |
| Escuchar y firmar | Daniel | — |

## Descargar
No se descarga por programa ni se salta el aviso de una fuente. `python herramientas/bajar-partituras.py` muestra el enlace de cada PDF que falta; se abre en el navegador, se aceptan las condiciones y se guarda con el nombre indicado. Al volver a correrlo, comprueba que sea un PDF y anota su huella (sha256).
