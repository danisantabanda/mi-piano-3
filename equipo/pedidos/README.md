# Pedidos de arte y voces

Este README explica cómo se piden el arte y las voces de cada clase, cuántas piezas lleva cada una y qué nombres usan.

## Archivos

- **`sorpresas.md`**: catálogo de 20 sorpresas baratas y la regla de no repetir en 10 clases.
- **`banco-bach.json`**: banco ÚNICO de Bach (une el de Diseño y el de Pedagogía): 267 frases y 17 clips numéricos, sin nombres de niño; los campos `solo` y `solo_si` dicen cuándo se puede usar cada frase. Se genera UNA sola vez y se guarda en `audio/voces/banco/<id>.mp3`.
- **`plantillas/u00-arte.json` y `u00-voces.json`**: el formato del manifiesto de cada unidad. Para cada unidad se copian como `u<N>-arte.json` y `u<N>-voces.json`.

## Nombres fijos

| Qué | Nombre |
|---|---|
| Arte de una clase | `c045-arte-<qué>.webp`, guardado en `arte/u<N>/` |
| Frase de Bach de una clase | `b-c045-012` |
| Frase de Mozart o de Tic | `m-c045-001` o `t-c045-001` |
| Frase del banco | `b-banco-001` … `b-banco-267`, clips `b-banco-bn1…bv6` |

## Límites por clase

- De 0 a 2 imágenes nuevas y de 8 a 12 frases nuevas.
- El resto sale del banco (por id) y de arte ya aprobado.

## Límites por unidad (12 clases)

- Unas 20 imágenes y unas 120 frases.
- Tope de 15.000 créditos de ElevenLabs.

## Flujo de un lote

1. El Cerebro aprueba la escaleta de 30, que trae la línea `Sorpresa:` en cada clase.
2. Diseño llena `u<N>-arte.json` y Pedagogía llena `u<N>-voces.json`.
3. El revisor Fable revisa los manifiestos **antes** de gastar créditos.
4. Gemini: primero se hace la pieza `prueba_primero`, después el resto. **Gemini bloquea las hojas de Tic**: lo de Tic va por código o con poses ya hechas.
5. ElevenLabs: un flow por lote. **Nunca reintentar** una generación.
6. Bajar los audios desde el PC con un script por lote, porque la nube da 403 con elevenlabsusercontent.
7. Diseño revisa el arte contra el manual y Sonnet saca las capturas. Al final se marca `estado: aprobado`.
