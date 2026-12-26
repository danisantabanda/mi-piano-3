---
name: lectura-continua
description: Cómo funciona el maestro de primera vista del Conservatorio y sus reglas. Leer antes de tocarlo o de reusarlo.
---
# Lectura continua (primera vista)

Vive en `conservatorio/js/lectura.js` (la sentada) y `conservatorio/js/lc/` (motor, corre en navegador y en Node).

## Módulos
| Archivo | Qué hace |
|---|---|
| `nucleo`, `habilidades`, `niveles` | formato del ejercicio, catálogo de habilidades, dimensiones 1 a 10 |
| `ritmo`, `melodia`, `armonia`, `generar` | composición con reglas y semilla |
| `validar`, `huella` | revisión antes de mostrar y detección de repetidos |
| `alinear`, `evaluar`, `perfil`, `elegir` | alinear lo tocado, medir la lectura, acumular evidencia, escoger la siguiente |
| `lecciones`, `resumen`, `horizontes` | tarjetas cortas, cierre de la sentada, ejemplos a futuro |

Ejercicio: `{version, semilla, compas, armadura, modo, tempo, claves, voces[{mano, compases[[{d, n, lig, art, din, dedo}]]}], params, habilidades, razon}` (negra = 12).
Semilla + parámetros + versión de reglas reproducen la misma hoja.

## Reglas que no se rompen
- Primera vista: sin audio previo, sin teclas iluminadas, sin nombres de notas, sin esperar la nota correcta, sin interrumpir.
- Una hoja vista no vuelve como nueva. Repetir es estudio y se registra aparte.
- El comentario solo dice lo medido por MIDI. Si no sonó nada, la lectura no existe.
- Sube una dimensión a la vez. Se decide con evidencia de varias lecturas, no con una.
- Correrse un tiempo y seguir cuenta como una parada, no como media hoja mala.
- Una hoja es buena con 90 % de notas o una sola fallada, ritmo firme y sin paradas. «Consolidada» pide dos días distintos.
- Otro día abre con dos hojas de lo último ganado; si las dos salen mal, baja sin comentario.
- Ninguna sesión llama a un modelo de IA.
- Se guarda el MIDI crudo, para poder reevaluar.
- Los ejercicios generados no se usan con niños sin permiso expreso: la regla del proyecto es que la IA no compone lo que ellos tocan.

## Componer pedagógicamente
- Frase con motivo, respuesta y final; el carácter (marcha, vals, pregunta y respuesta) da forma y ayuda a predecir.
- La habilidad objetivo aparece varias veces; lo demás queda en terreno conocido.
- Al juntar las manos, cada una lee un nivel por debajo del que lee sola.

## Pruebas
`node pruebas/lectura-generador.js` (masiva, unos 90 s), `lectura-alinear.js`, `lectura-adaptar.js`, `lectura-lecciones.js`, `lectura-sesion.js <carpeta>` (navegador, MIDI simulado) y `conservatorio.js`. Una prueba no juzga si la pieza es bonita: hace falta oírla.

## Pendiente
Probar la alineación con lecturas reales, usar la duración sostenida (se guarda, aún no decide), lectura sin clic, bambuco, swing y jazz, polifonía, probar con teclado real y medir latencia. Los cortes de subida y bajada son juicio, sin estudio detrás.

## Para otra app (Mi Piano)
Se reusan `lc/` y el formato; cambian niveles, tiempos de preparación, comentarios y pantalla según la edad.
