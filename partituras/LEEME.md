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
| Descargar | `herramientas/bajar-partituras.py` (sin IA) | — |
| Transcribir | Transcriptor | Sonnet |
| Comparar compás por compás con el PDF | Revisor | Sonnet (Opus si hay duda) |
| Escuchar y firmar | Daniel | — |

## Descargar
La red de las sesiones en la nube no deja entrar a imslp.org. En el PC: `python herramientas/bajar-partituras.py` desde la carpeta del repo, y luego subir `partituras/` al repo.
