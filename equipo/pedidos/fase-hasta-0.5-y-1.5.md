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
| Diseño | directrices, guion exacto de las 7 clases (momentos, notas, textos), motor y componentes compartidos, integración, generación de voces (centralizada), revisión, mostrar a Daniel, método y skills | `charlas/mi-piano/` (nadie más lo edita sin avisarle), `equipo/estudios/` |
| Pedagogía | matriz de progresión 0.1–0.5 y 1.1–1.5, repertorio verificado, calentamiento; ids de voces | `equipo/estudios/progresion-musical.md`, `repertorio.md` |
| Juego | medición e identidad del calentamiento, modelo de perfil | `equipo/estudios/registro-de-notas.md`, `perfiles.md` |
| Constructor | lo que Diseño le pida; pruebas que protegen 0.1/1.1/1.2 | por acordar con Diseño |
| Cerebro | matriz y repertorio con Pedagogía, inventarios, tablero, propagación de correcciones, visión para más niños | `equipo/pedidos/`, `fase-2/` |

Números reales medidos (`fase-2/datos-clases-aprobadas.md`): 0.1 = 127 pulsaciones, 1.1 = 296, 1.2 = 352. Los Preludios crecen de 127 hacia 296; la 1.3 parte de 352.
Candidatas de Diseño: 1.3 «Al claro de la luna» (parte A, DO RE MI, blancas al final); 1.4 Estrellita; 1.5 «Himno a la alegría» (DO–SOL). Pedagogía las verifica contra edición de dominio público.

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
| 1.3 | aprobada por Daniel (25-dic, en el Cuaderno de comentarios, según Diseño) y protegida |
| 0.2, 0.3, 0.4, 0.5, 1.4, 1.5 | comentadas por Daniel; ajustes aplicados y publicados; esperan su visto bueno |

Notas pedidas hoy (Diseño, 25-dic): 0.1 = 127 · 0.2 = 214 · 0.3 = 195 · 0.4 = 238 · 0.5 = 252 · 1.1 = 295 · 1.2 = 352 · 1.3 = 316 · 1.4 = 384 · 1.5 = 434. Reemplaza los totales de la matriz.
Por cuidar: la 0.3 queda debajo de la 0.2. La 1.3 (316) queda debajo de la 1.2, pero Daniel la aprobó así: no se toca. Con el niño simulado que se demora mucho, la 1.4 dura 28 min y la 1.5, 34 (tope acordado: 15 de piano).
Pregunta abierta de Diseño a Daniel: poner la espera de la nota correcta y la respiración también en la 0.1, la 1.2 y la 1.3, ya aprobadas.

Directrices de Diseño: `fase-2/directrices-fase-2.md`. Matriz: `progresion-musical.md` §3.

## Orden
1. Datos reales de las aprobadas, inventario de voces y componentes (en marcha).
2. Matriz de progresión (Pedagogía + Diseño) antes de producir.
3. Producción en paralelo: un Preludio y una clase de la unidad 1 a la vez (0.2 y 1.3 primero).

## Más niños (decidido por Daniel, 23-dic): camino A
Alumno nuevo, con Sarah y David de compañeros. Las seis reglas están en `equipo/DECISIONES.md`. La entrada y los perfiles no se construyen en esta fase.
