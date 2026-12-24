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
 "tipo":"eco","hab":"eco-3","fecha":"2026-12-23","t":1766470000000,"intento":1,
 "guia":"eco","ayuda":0,"aporreos":0,"fin":"completo",
 "notas":[[0,60,60,850,null,"ok",0,420,72],[1,62,64,1900,null,"mal",0,300,70],[1,62,62,2600,null,"ok",1,380,68]],
 "lograda":null,"criterio":null}
```
- `nino` = identificador del **perfil de estudiante**, cualquiera (`sarah` y `david` son dos de ellos). Nada en el registro ni en el panel puede suponer que solo existen dos, ni decidir por el nombre (23-dic, camino A para más niños). · `clase` id estable `uNN-lNNN` / `u00-pNNN` · `escena` «U.C.E» · `ej` id estable dentro de la escena (no cambia entre versiones).
- `tipo`: `eco | melodia | obra | duo | pulso | busca | libre`. `hab`: qué se prueba (id estable, p. ej. `nota-do`, `pulso`, `eco-3`, `silencio`).
- `guia` (cómo se pidió): `tecla` (tecla azul) | `eco` (Bach la toca a la vista) | `voz` («Toca RE») | `casita` | `partitura` | `oido` (solo oyó, sin verla).
- `ayuda` (lo extra que necesitó): 0 ninguna · 1 pista tras fallar · 2 Bach lo demuestra · 3 Bach toca con él.
- `notas`: `[p, pedida, tocada, ms, desfase, res, luz, dur, fuerza]`.
  - `p`: número del pedido dentro de la fila. **Primer intento** = la primera entrada de ese `p`.
    - Comparten `p` **solo** los reintentos: la app sigue esperando ese mismo pedido. Si la app avanza aunque haya fallado (a tempo, ecos sin luz), lo siguiente es `p` nuevo aunque sea la misma nota: se pasa `{avanza:true}` en `f.nota`.
  - `pedida`: MIDI (60 = DO del medio) o texto: `"cualquier:DO"` (cualquier octava), `"zona:grave"`, `"zona:aguda"`, `"grupo:2"`, `"grupo:3"`, `"fuerte"`, `"suave"`, `"corto"`, `"largo"`, `"silencio"`, `"cualquier"`.
    - `"cualquier"` = pulso libre: vale cualquier tecla y `ok` significa que cayó en el tic. Cuenta para el pulso y como tocada; **nunca** como prueba de una nota.
    - `"cualquier:DO"` sí prueba esa nota (cuenta como DO, en cualquier octava).
  - `ms` desde el inicio · `desfase` con el clic en ms o `null` · `res`: `ok | mal | omitida (tocada=null) | extra (pedida=null)`.
  - `luz`: 1 si **esa nota** tenía pista encendida al tocarla (incluida la de Bach en un eco, o la que aparece a los 4,5 s); 0 si no.
  - `dur` en ms hasta soltar · `fuerza` 1–127 (`null` en teclado de pantalla).
  - Silencio: una entrada por hueco; `ok` con `tocada=null`, `mal` con la nota que sonó.
- En `libre`, `pedida=null` y `res="extra"`: cuentan como tocadas, nunca como fallos.
- `fin`: `completo | saltado | cortado`. Un momento saltado por papá no cuenta.
- `lograda` y `criterio`: quedan en `null` hasta el criterio de Pedagogía (`progresion-musical.md`); `criterio` guardará su versión, para poder recalcular desde `notas`.

**No se registra:** teclas de control (seguir, otra vez, elegir niño), demostraciones de la app, el papá en modo prueba o recorrido. Un aporreo suma en `aporreos`, sus teclas no entran en `notas`.

## 2. Interfaz (la misma en motor y escenas)
```js
const f = Registro.abrir({nino, clase, escena, ej, tipo, guia, intento});
f.nota(pedida, tocada, {desfase, luz, fuerza, avanza}); // el registro pone p y res
f.suelta(tocada);                   // completa dur
f.omitida(pedida);
f.silencio();                       // abre un hueco; lo que suene dentro es mal
f.ayuda(2);                          // guarda el máximo
f.cerrar('completo');                // guarda la fila
```
Vive en `clase/src/registro.js` (constructor); las escenas copian ese archivo tal cual. Guardar al cerrar cada fila y también en `visibilitychange`.

## 3. Lo que se calcula (no se guarda suelto)
Por niño y por clase, y acumulado, siempre en **cuatro columnas separadas** (criterio `prog-1`, `progresion-musical.md` §2):
- **Solas:** `luz=0` y `guia` = `voz | casita | partitura`. Solo estas prueban una nota.
- **Eco:** `guia="eco"`. Prueba la habilidad eco, nunca el nombre.
- **Con luz:** `luz=1` o `guia="tecla"`. Cuenta como tocada, no prueba nada.
- **De oído:** `guia="oido"` y `luz=0` (solo oyó, sin verla). Cuenta como tocada en su propia columna; no prueba el nombre.

Además: **tocadas** (todas), primer intento sin ayuda (`ayuda=0`) y **nuevas** (primera vez que esa nota sale `ok` sola en su historia). `lograda` y `criterio="prog-1"` se calculan desde `notas` según esa tabla. Dedo, mano, postura y canto no se miden.

`Registro.perfil(nino)` → `{porNota:{"60":{tocadas,solas,solasOk,eco,conLuz,ultima,diasLograda,frio}}, conocidas:[], aReforzar:[]}`. La clase siguiente toma de `aReforzar` (máx. 2) para el repaso; nunca cambia la lección ni la frena sin el criterio de Pedagogía.

### Repetir o avanzar (decisión de Daniel, 23-dic)
`Registro.puedeAvanzar(nino, clase)` = cumple «Para avanzar» (`progresion-musical.md` §2.5 y §3) **o** ya hizo la clase 3 veces (la primera y 2 repeticiones). Ya no se exige «dominada» para abrir la siguiente; lo débil entra en `aReforzar` (máx. 2). «Dominada» sigue igual para el registro y el repaso.
- Cuenta una vez por día: clases completas en días distintos. Repetir con DO el mismo día no suma (juicio de Juego).
- **1.1 (confirmado por Pedagogía, 23-dic):** 39 de 49 notas **acertadas** (la tecla pedida, `res="ok"`), con o sin luz, en la mejor de las dos vueltas; o 3 días terminándola (la primera y 2 repeticiones). Las demás clases abren la siguiente al terminar mientras no estén construidas; después aplica «Para avanzar» de `progresion-musical.md` §3 (0.1–0.8 y 1.2).
- Si aún no puede avanzar, la pantalla de después de la clase no ofrece RE (juicio de Juego).
- En el panel, desde la 1.2, lo que debe crecer son las notas **solas**.

## 4. Dónde se ve
- **Panel de papá, «Esta semana»:** por niño, tocadas, solas, con ayuda, nuevas y «a reforzar».
- **Niño:** ningún contador, barra ni premio. Como mucho, la página de Bach muestra los puntos de color de las notas de hoy, sin números.

## 5. Sobrevivir sesiones y aparatos
- Vive en el aparato, sin internet, aparte de `mi-piano-clase-v1`.
- Filas de más de 90 días se compactan en `resumen["nino|clase|disp"]` por nota y día: pedidos solos, aciertos solos, **primer pedido en frío** (el primero del día, antes de cualquier luz o muestra: acertado o no) y los conteos de eco y con luz.
- Entre aparatos: en el panel, **Guardar copia** (archivo JSON) y **Unir copia**. Unir = sumar filas por `id` y resúmenes por llave; repetir la unión no duplica.
- Las escenas sueltas (artifacts) guardan en su propia página: sirve para probar, no pasa solo a la app.
- **Pendiente de Daniel:** sincronizar solo por internet (guardaría datos de los niños en la nube). No se hace sin su sí.
