---
name: registro-de-notas
description: Formato único del registro de notas tocadas y logradas (motor y escenas)
---
# Registro de notas · formato único v1
Juego, 23-dic. Lo usan el motor (constructor) y las escenas (`charlas/`, Diseño). Si algo no cabe, se avisa a Juego; no se inventan campos.

## 1. Qué se guarda: una fila por intento de ejercicio
Llave `localStorage`: `mi-piano-registro-v1` = `{v:1, disp:"<id aleatorio del aparato>", filas:[], resumen:{}}`
```json
{"id":"k3f9-1766470000000-1","nino":"david","clase":"u00-p001","escena":"0.1.3","ej":"eco-1",
 "tipo":"eco","fecha":"2026-12-23","t":1766470000000,"intento":1,
 "guia":"tecla","ayuda":0,"aporreos":0,"fin":"completo",
 "notas":[[60,60,850,null,"ok"],[62,64,1900,null,"mal"],[62,62,2600,null,"ok"]],
 "lograda":null,"criterio":null}
```
- `nino` `sarah|david` · `clase` id estable `uNN-lNNN` / `u00-pNNN` · `escena` «U.C.E» · `ej` id estable dentro de la escena (no cambia entre versiones).
- `tipo`: `eco | melodia | obra | duo | pulso | libre`.
- `guia` (lo que veía/oía): `tecla` (tecla azul) | `partitura` | `oido`.
- `ayuda` (lo extra que necesitó): 0 ninguna · 1 pista tras fallar · 2 Bach lo demuestra · 3 Bach toca con él.
- `notas`: `[pedida, tocada, ms desde el inicio, desfase con el clic en ms o null, res]`. MIDI (60 = DO del medio). `res`: `ok | mal | omitida (tocada=null) | extra (pedida=null)`.
- En `libre`, `pedida=null` y `res="extra"`: cuentan como tocadas, nunca como fallos.
- `fin`: `completo | saltado | cortado`. Un momento saltado por papá no cuenta.
- `lograda` y `criterio`: quedan en `null` hasta el criterio de Pedagogía (`progresion-musical.md`); `criterio` guardará su versión, para poder recalcular desde `notas`.

**No se registra:** teclas de control (seguir, otra vez, elegir niño), demostraciones de la app, el papá en modo prueba o recorrido. Un aporreo suma en `aporreos`, sus teclas no entran en `notas`.

## 2. Interfaz (la misma en motor y escenas)
```js
const f = Registro.abrir({nino, clase, escena, ej, tipo, guia, intento});
f.nota(pedida, tocada, desfaseMs);   // el res lo pone el registro
f.omitida(pedida);
f.ayuda(2);                          // guarda el máximo
f.cerrar('completo');                // guarda la fila
```
Vive en `clase/src/registro.js` (constructor); las escenas copian ese archivo tal cual. Guardar al cerrar cada fila y también en `visibilitychange`.

## 3. Lo que se calcula (no se guarda suelto)
Por niño y por clase, y acumulado: **tocadas** (todas), **correctas al primer intento** (`ok`, `intento=1`, `ayuda=0`), **correctas con ayuda** (`ok` con `intento>1` o `ayuda>0`), **nuevas** (primera vez que esa nota sale `ok` en su historia).

`Registro.perfil(nino)` → `{porNota:{"60":{tocadas,ok1,okAyuda,ultima,dias}}, conocidas:[], aReforzar:[]}`. La clase siguiente toma de `aReforzar` (máx. 2) para el repaso; nunca cambia la lección ni la frena sin el criterio de Pedagogía.

## 4. Dónde se ve
- **Panel de papá, «Esta semana»:** por niño, tocadas, solas, con ayuda, nuevas y «a reforzar».
- **Niño:** ningún contador, barra ni premio. Como mucho, la página de Bach muestra los puntos de color de las notas de hoy, sin números.

## 5. Sobrevivir sesiones y aparatos
- Vive en el aparato, sin internet, aparte de `mi-piano-clase-v1`.
- Filas de más de 90 días se compactan en `resumen["nino|clase|disp"]` (mismos conteos por nota).
- Entre aparatos: en el panel, **Guardar copia** (archivo JSON) y **Unir copia**. Unir = sumar filas por `id` y resúmenes por llave; repetir la unión no duplica.
- Las escenas sueltas (artifacts) guardan en su propia página: sirve para probar, no pasa solo a la app.
- **Pendiente de Daniel:** sincronizar solo por internet (guardaría datos de los niños en la nube). No se hace sin su sí.
