# Mapa de Mi Piano · El cuaderno de Bach (v2, 19-dic-2026)

Cada día, una lección de 15 minutos al piano con Bach como maestro, música real de los grandes (nunca compuesta por IA) y un cuaderno que Bach escribe para cada niño. Sarah (6) y David (4) empiezan el 26 de enero de 2027.

## Lo primero que se lee
1. `equipo/CANON.md` — el norte y las reglas que no se discuten.
2. Este mapa.
3. `ESTADO.md` — dónde vamos y qué sigue.
4. `equipo/DECISIONES.md` solo con grep, por tema.

## Cómo se produce una clase (la línea)
Escaleta aprobada → **la clase se escribe una sola vez, como datos** en `clase/datos/<id>.json` → la fábrica genera lo demás → batería automática → voces en lote → revisor → PR → pruebas. Detalle: `equipo/estudios/fabrica-de-clases.md`. Nunca se escribe un guion en prosa aparte: el legible se genera del JSON.

## Dónde vive cada cosa
| Qué | Dónde | Lo cuida |
|---|---|---|
| Norte, reglas, equipo, modelos | `equipo/CANON.md`, `EQUIPO.md`, `MODELOS.md` | Cerebro (lo mantiene Canon) |
| Decisiones de Daniel | `equipo/DECISIONES.md` | Canon |
| Pendientes y plan | `equipo/ABIERTO.md`, `equipo/PLAN.md` | Cerebro |
| Qué aprenden y en qué orden | `equipo/estudios/plan-de-estudios.md`, `escaleta-*.md`, `reglas-de-clase.md`, `fundamentos-tecnicos.md` | Pedagogía |
| **Las clases (fuente única)** | `clase/datos/<id>.json` (orden en `secuenciaDe` de `clase/src/fabrica.js`) | Pedagogía escribe, Juego cuida el motor |
| Guiones en prosa 1–60 y Preludios | `equipo/guion/` — **solo fuente de consulta** para escribir cada JSON; se archivan al construirse | Pedagogía |
| Motor de la clase | `clase/src/` (`fabrica.js`, `lecciones.js`, `motor.js`, `nucleo.js`…) | Juego |
| Pruebas | `pruebas/validar-clase.js`, `clase-lote.js`, `clase-nino.js`, `modo-padres.js` | Juego |
| Arte aprobado | `charlas/clase-1-diseno/` (personajes, portada, escenarios) y página de marca https://claude.ai/artifact/CJtFRrGmeawhSHRSGCUfvB | Diseño |
| Voces | `voces/clase-1/{bach,mozart,tic}`, `voces/banco/`, `voces/beethoven/` | Diseño (las genera el script de voces) |
| Partituras | `partituras/originales/` (PDF), `partituras/transcripciones/` (firmadas por Daniel) | Partituras |
| Nivel de Daniel | `daniel/`, `clase/src/daniel.js` — **sale a un proyecto aparte** (pendiente) | — |
| Piano Salamander | `clase/piano/piano-datos.js` (build lo copia a `web/`) | — |
| El juego de la ciudad (noviembre) | rama `archivo/ciudad-belen` | archivo |

## El equipo (hilos)
Cerebro · Canon · Guardián de pedagogía · Guardián de juego · Guardián de diseño · Constructor de la fábrica (uno por tanda). Ver `equipo/EQUIPO.md`.

## Ramas y publicación
- Trabajo en ramas `claude/<tema>` con PR a `main`; nada entra a `main` sin el visto bueno de Daniel.
- `main` se publica sola (`.github/workflows/pruebas.yml`): `node build.js` y sube `web/`.
- Las ramas se borran al unirse. No se guardan builds en git.
