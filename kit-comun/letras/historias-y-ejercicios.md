---
name: historias-y-ejercicios
description: Letras. Reglas para escribir o generar cuentos y ejercicios legibles que sean bonitos de verdad
version: 1.0 (31-dic-2026) · Cerebro
---
# Historias que el niño puede leer
Lo mismo que en la lectura a primera vista de El Conservatorio: **reglas estrictas por dentro, música por fuera.** Allá una hoja se genera con semilla y se evalúa sola. Aquí hay una diferencia: **un programa comprueba si se puede leer; si es bonito lo decide una persona.**

## Dos fábricas
| | Cuentos | Prácticas cortas |
|---|---|---|
| Qué | Historia con principio, problema y cambio | Notas, letreros, adivinanzas, órdenes («pon la luna en la mesa») |
| Quién las hace | Se escriben una por una, con Claude y revisión | Plantillas ya aprobadas; el aparato cambia las palabras, con semilla para repetir igual |
| Cuándo | Antes, nunca frente al niño | En el momento, según lo que le cuesta |
| Revisión | Programa, Guardián, Daniel si es piloto | Programa; las plantillas las aprobó el Guardián |

**Nunca se le muestra a un niño un texto recién inventado por la IA que nadie leyó.**

## Los seis mandos (se mueve uno a la vez)
1. sílabas permitidas · 2. largo de las palabras · 3. palabras por frase · 4. palabras nuevas · 5. páginas · 6. quién lee (reparto con el personaje)

## Pasos de un cuento
1. **La idea, sin pensar en letras:** alguien quiere algo, algo se lo impide, algo cambia. Una pregunta que solo se contesta leyendo.
2. **La ficha:** capítulo, mandos, tres palabras que vuelven.
3. Tres versiones distintas.
4. `node revisar-texto.js cuento.txt mapa.json 0.12`. Lo que no puede leer se cambia o pasa a la voz del personaje.
5. **En voz alta.** Si nadie lo contaría sin estar enseñando, se bota.
6. Lo revisa alguien que no lo escribió. Se guarda con ficha.

## Señales de cuento artificial
Frases que nadie diría («Mi mamá me mima») · palabras escogidas por la letra y no por la historia · nada cambia al final · moraleja dicha por un adulto · el dibujo ya contó todo.

## Lo que se adapta al niño
- Palabra que se le trabó: vuelve en el siguiente cuento, dentro de otra frase.
- Dos cuentos con mucha ayuda: el siguiente es igual de largo y más fácil.
- Dos sin ayuda: más páginas, no más sílabas nuevas.
- Se queda con un tema: hay otro de ese tema.
