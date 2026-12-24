---
name: fase-hasta-0.5-y-1.5
description: Fase de producción 0.2-0.5 y 1.3-1.5: quién hace qué, flujo, archivos y estados
---
# Fase: hasta la 0.5 y la 1.5 (24-dic, encargo de Daniel)

**Guardián del Diseño dirige, diseña y revisa (primer filtro). El Cerebro orquesta. Nadie reemplaza el criterio del Guardián.**
Referentes aprobados (no se tocan sin que Daniel lo pida): 0.1, 1.1, 1.2.

## Quién escribe qué
| Frente | Entrega | Dónde |
|---|---|---|
| Diseño | directrices antes de delegar, escenas de las 7 clases, revisión, método, skills, componentes visuales, catálogo de voces | `charlas/mi-piano/`, `equipo/estudios/` (método, componentes, calidad) |
| Pedagogía | matriz de progresión 0.1–0.5 y 1.1–1.5, guiones, repertorio (sin Estrellita en la 1.3; vuelve en la 1.4), calentamiento | `equipo/estudios/progresion-musical.md`, `repertorio.md`, `equipo/guion/` |
| Juego | medición (pulsaciones, notas distintas, aciertos, habilidades, minutos tocando), identidad de la rutina de calentamiento, modelo de perfil del estudiante | `equipo/estudios/registro-de-notas.md`, `perfiles.md` |
| Constructor | motor y componentes compartidos, pruebas que protegen 0.1/1.1/1.2, perfiles en el código | por acordar con Diseño (ver abajo) |
| Cerebro | este plan, tablero de estados, dependencias, propagación de correcciones, visión para más niños | `equipo/pedidos/`, `equipo/propuestas/` |

## Base técnica (propuesta del Cerebro)
Lo que Daniel aprobó es la app de `charlas/mi-piano/` (publicada en `/pruebas/mi-piano-nuevo/`). Esa es la base de la fase. El motor de `clase/` (PR 62) queda como fuente de piezas; no se mantienen dos motores.

## Reglas para no estorbarse
- Cada clase nueva vive en su archivo (`c-U-C.js`, `textos-U-C.json`, `voces/U-C/`); solo su autor lo toca.
- Lo compartido (`motor.js`, `ejercicios.js`, `casa.js`, `registro.js`, estilos) tiene UN dueño a la vez; los demás piden el cambio.
- Antes de integrar un cambio compartido, las tres clases aprobadas deben pasar igual (niño simulado y capturas).
- Las voces nuevas se piden en una sola lista por tanda, con id asignado por Pedagogía; se inventaría antes lo ya grabado.
- Los textos pedagógicos nuevos no llevan nombre propio: el nombre va en grabación suelta.
- Una corrección de Daniel que sirva para varias clases va primero a DECISIONES y se avisa a todos.

## Estados de cada clase
en producción → revisada por el Guardián → para Daniel → aprobada por Daniel. Cada clase revisada se le muestra apenas esté.

| Clase | Estado |
|---|---|
| 0.1, 1.1, 1.2 | aprobadas |
| 0.2, 0.3, 0.4, 0.5, 1.3, 1.4, 1.5 | por empezar (primero la matriz) |

## Orden
1. Datos reales de las aprobadas, inventario de voces y componentes (en marcha).
2. Matriz de progresión (Pedagogía + Diseño) antes de producir.
3. Producción en paralelo: un Preludio y una clase de la unidad 1 a la vez (0.2 y 1.3 primero).

## Más niños (punto 14): solo proyectar
Separar perfil del estudiante (nombre, progreso, historial) del personaje; sin datos personales innecesarios. Propuesta en `equipo/propuestas/`. No frena las clases.
