# Mapa de Mi Piano 3 · «Mi Piano · El cuaderno de Bach»

Desde el 7-dic-2026 la app es otra: **cada día, una lección de 15 minutos al piano** con Bach como maestro, música real de los grandes (nunca compuesta por IA) y un cuaderno que Bach escribe para cada niño. Sarah (6) y David (4) empiezan a finales de enero de 2027. El juego de la ciudad (noviembre) queda como archivo.

## Lo primero que se lee
1. `equipo/CANON.md` — el norte y las reglas que no se discuten.
2. `equipo/DECISIONES.md` — todo lo que Daniel decidió, en orden. Manda sobre todo lo demás.
3. Este mapa.

## Dónde vive cada cosa
| Qué | Dónde | Lo cuida |
|---|---|---|
| Norte, reglas, equipo, modelos | `equipo/CANON.md`, `EQUIPO.md`, `MODELOS.md` | Cerebro |
| Decisiones de Daniel | `equipo/DECISIONES.md` | Cerebro |
| Pendientes y plan | `equipo/ABIERTO.md`, `equipo/PLAN.md` | Cerebro |
| Qué aprenden y en qué orden | `equipo/estudios/plan-de-estudios.md`, `pedagogia-base.md`, `repertorio-maestros.md` | Pedagogía |
| Cómo es la clase (método) | `equipo/estudios/el-como.md` | Pedagogía |
| Guion de cada lección, palabra por palabra | `equipo/guion/clase-1.md` | Pedagogía |
| Recorrido desde el logo hasta la vela | `equipo/estudios/flujo-desde-el-logo.md` | Juego y experiencia |
| Arte aprobado (logo, portada, escenarios, poses) | `charlas/clase-1-diseno/` (imágenes e ids de Gemini) | Diseño |
| Manual de marca v2 (el cuaderno de Bach) | página «Mi Piano · Galería de arte y manual de marca» (https://claude.ai/artifact/CJtFRrGmeawhSHRSGCUfvB) y `charlas/clase-1-diseno/`. Reemplaza a `marca/` (época del pixel y la ciudad) | Diseño |
| Voces (frases, URLs, audios) | `voces/clase-1/` | Diseño (las genera el Cerebro) |
| Partituras originales (PDF) | `partituras/originales/` | Cerebro |
| Transcripciones para el código | `partituras/transcripciones/` | Cerebro, las firma Daniel |
| Páginas de preguntas para Daniel | `charlas/` | quien pregunta |
| El juego de noviembre (archivo) | `src/`, `web/`, `build.js`, `PROYECTO.md`, `ESTADO.md` | — |

## Las piezas de la lección 1
- **Música:** Mozart K. 265, tema (transcrito, falta firma) · Bach, Invención 1 BWV 772 para la portada (Mutopia + BGA 1853).
- **Voz de Bach:** «Oslo – Grandpa Storyteller», 133 frases generadas. Mozart y Tic: voces por elegir.
- **Arte:** logo con la M iluminada, portada en el gran salón, sala con el clave, estudio, rincón, sala con Mozart.

## El equipo (hilos del proyecto)
- **Equipo · Cerebro de Mi Piano:** coordina, decide el orden, guarda decisiones, partituras y voces.
- **Equipo · Guardián de pedagogía**, **Guardián del diseño**, **Guardián de juego y experiencia.**
- Las tareas puntuales van en hilos aparte, con nombre de tarea.

## Ramas y publicación
- Todo el trabajo nuevo vive en la rama `claude/project-thread-scqvgr` (PR #2). Los guardianes trabajan en sus ramas y el Cerebro las une ahí.
- `main` se publica sola en app.ecofamiliar.org/pruebas/mi-piano-3/. Nada entra a `main` sin el visto bueno de Daniel.
