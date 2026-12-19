# La fábrica de clases · diseño (Guardián del juego, 14-dic-2026)
Meta: cada clase nueva = **un archivo de datos**, no 450 líneas. Daniel aprobó escaletas de 30 en 30 y 2–3 clases por día. Hoy cada momento es una función (`clase/src/lecciones.js`, 449 líneas para 2 lecciones; los ejercicios ya son objetos que entran a `ej(c)`, lo que facilita el paso).

## 1. El archivo de una clase
`clase/datos/u01-l001.json` (id estable, nunca se reutiliza ni cambia al reordenar; el orden vive aparte en `clase/datos/secuencia.json`).
```json
{ "id": "u01-l001", "version": 3, "unidad": "u01", "titulo": "El pulso y el DO",
  "para": ["sarah", "david"], "preludio": false,
  "obra": { "id": "k265-tema", "trozo": { "sarah": [0, 2], "david": [6, 7] } },
  "momentos": [ { "tipo": "bienvenida", ... }, { "tipo": "repaso", ... }, ... ],
  "entrega_al_repaso": ["hab.do-medio", "hab.negra-tan"],
  "marca_dominado": { "hab.do-medio": { "ejercicio": "r1", "min": 0.8 } },
  "voces": ["b-c1-001", ...], "arte": ["estudio-dia", ...], "guia": "hojas/u01-l001.pdf" }
```
Todo id (voz, arte, obra, hoja, habilidad) debe **existir** o la clase no pasa el validador.

**Ejercicio** (el mismo objeto que hoy recibe `ej`): `{ id, voz, tag, notas:[60,[62,2]], modo:"espera|ritmo|tempo", bpm, pista, pal, dedos:{60:1}, fuerza:{min,max}, parte:true, diag }`.

**Tipos de momento** (catálogo fijo; cada uno es código reutilizable que lee sus datos):
| Tipo | Datos | Sale de hoy |
|---|---|---|
| `bienvenida` | postura completa/corta, respira, recuerdo, voces | `mBienvenida` |
| `repaso` | habilidades a repasar (las elige el motor, máx. 3), reto de entrada de Sarah | `mRepaso` |
| `obra_capas` | obra, capas (cantar/palmas/tocar), anclas de nota | `mEstrellita` |
| `lo_nuevo` | idea, demostración, ecos, escalera de ejercicios | `mLoNuevo`, `mVecinas` |
| `serie` | lista de ejercicios, tope de minutos, «la ronda X nunca se salta» | `mPractica` |
| `cuerpo_canto` | pulso con el cuerpo (bpm), canto con voz | Preludio |
| `guia` | hoja, casillas, tiempo máximo | `mGuia` |
| `duo` | obra, compases, parte del niño | `mMozart` |
| `cierre` | página de hoy y de mañana, gancho, aplauso, cinta | `mCierre` |
Lo que no entre en ninguno de los nueve se agrega **como tipo nuevo** en código, una vez, con su prueba; nunca como caso suelto dentro de una clase.

## 2. Batería automática por clase (antes de que la vea Fable o Daniel)
Un solo comando: `node pruebas/clase-lote.js u01-l001`, resultado en una tabla y una hoja de contacto. Umbrales:
1. **Validador:** esquema válido, todos los ids existen, cada ejercicio con 3 notas o más tiene `voz`, ninguna obra sin firma de Daniel en `partituras/`. Falla = no corre lo demás.
2. **Niño bueno** (Sarah y/o David según `para`): cierra con vela, 0 errores de consola, 0 choques de encuadre.
3. **Duración simulada:** total 12–20 min; piano ≤ 15 min; ningún momento por encima de su tope (declarado en la clase); la guía ≤ 3 min.
4. **Aporreo:** al 3.er aporreo del mismo momento sale (escuchar a Mozart + «mañana seguimos»); la clase corta cuesta ≤ 6 min.
5. **Quieto:** pausa sola a los 180 s. **Duda:** ningún paso se queda más de 2 min sin avanzar (si no, Bach demuestra).
6. **Cortar y retomar:** cortar en cada momento y reanudar el mismo día y al otro día (repaso primero, luego «Lo nuevo»).
7. **Frases:** ≥ 85 % de frases únicas en el niño bueno; ninguna frase de voz fuera de `voces` (Bach no dice nada sin guion aprobado).
8. **Dominio:** el niño bueno marca dominado solo lo declarado; el aporreador no marca nada.
9. **Peso:** timers vivos ≤ 15, memoria JS estable (±10 MB entre el minuto 3 y el final), DOM ≤ 600.

## 3. Convertir Preludio y Lección 1 sin romper nada
Orden y condición de salida de cada paso: **la prueba actual (`clase-nino.js` a, b, c, d, e, f) verde igual que hoy**.
1. Escribir el esquema y el validador. Correr el validador contra datos vacíos.
2. Extraer `ej` y las rondas de `mPractica`, `mVecinas`, `mLoNuevo` a datos literales (copia, sin reinterpretar) y hacer que esos momentos lean el JSON. Probar.
3. Extraer los tipos restantes uno por uno (`obra_capas`, `duo`, `guia`, `cierre`), cada uno con prueba.
4. Comparar **antes y después** en l1 (Sarah y David) y preludio: mismos momentos, mismas etiquetas de ejercicio, mismas frases dichas (±3 por aleatoriedad de `sfx()`), duración ±5 %, resultado `ok` por ejercicio igual.
5. Borrar las funciones viejas solo cuando 1–4 estén verdes. Meta: `lecciones.js` ≤ 150 líneas de tipos de momento.

## 4. Versionar una clase publicada sin romper el progreso
- **Cada clase tiene `version`** y el progreso guarda `{id, version, fecha}`.
- **Cambios menores** (frase, voz, arte, texto): sube la versión, no pasa nada para quien ya la hizo.
- **Cambios mayores** (otros ejercicios o habilidades): nueva versión; quien ya la hizo conserva «hecha»; quien la tenía a medias la reinicia por el repaso; las habilidades nuevas aparecen en el repaso, no se marcan dominadas.
- Nunca se reordena ni se reusa un id; el orden es `secuencia.json`; insertar una clase = id nuevo.
- Antes de publicar un cambio mayor: `pruebas/clase-migrar.js` carga un progreso viejo de muestra y verifica que abre sin errores.

## 5. Riesgos al llegar a 300 lecciones
| Riesgo | Qué se hace |
|---|---|
| **Repaso en cajas** crece: leer todo el historial cada día | Máx. 3 habilidades por día; cada habilidad guarda solo `caja`, `proxima` y `ultimo`; el repaso elige por `proxima ≤ hoy` y desempata por la más vencida. Test: 300 clases simuladas, repaso ≤ 3 min. |
| **Dominio por clase** no sirve | Pasa a **por habilidad** (`hab.do-medio`, `hab.negra-tan`, `obra.k265.trozo1`…), ids estables fuera del orden de clases; dominada = 2 pases en días distintos y el «dominado» de Daniel vale un pase. |
| **localStorage ~5 MB** | Hoy guardamos `sesiones` (máx. 120) y `reg` por lección. Con 300 clases ≈ 0,6–1 MB por niño: aceptable, pero comprimir `reg` a un resumen tras 20 clases y mover a IndexedDB si pasa de 2 MB. Test de tamaño en la batería. |
| **Retomar** | Retomar mismo día en su momento; otro día vuelve al repaso y luego a «Lo nuevo» (hoy sin resolver; hacer antes de la fábrica). |
| **Panel de papá** | Por unidad (30 clases), no una lista de 300; primera vista = hoy y viernes (`modo-padres.md`). |
| **Audio** | ≈ 130 voces por clase: carga perezosa por unidad y caché del service worker por paquete. |
| **Calidad** | Fable revisa el informe de pruebas y la hoja de contacto, no el código. **Daniel prueba al piano 1 de cada 10 clases** y fija el ritmo con Sarah y David en las primeras 5. |

## 6. Orden de construcción
1. Retomar otro día + «Seguir» sin reiniciar el momento (modo padres): son motor, no datos.
2. Esquema, validador y `secuencia.json` (sección 1).
3. Conversión de Preludio y Lección 1 (sección 3), prueba verde igual.
4. Habilidades y repaso en cajas por habilidad (sección 5); prueba de 300 clases simuladas.
5. `clase-lote.js` con la batería y la hoja de contacto (sección 2).
6. Plantilla para escribir clases + revisor Fable; entonces sí, 2–3 clases por día, en tandas de 30 escaletas aprobadas.

## 7. Estado (15-dic-2026)
- **Hecho:** paso 1 (Seguir/retomar) y pasos 2–3 en su forma mínima: `clase/datos/u01-l002.json` es la primera clase hecha **solo por datos**; `clase/src/fabrica.js` compila sus momentos (`bienvenida`, `pasos`, `guia`, `duo`, `cierre`) y agrega «sostener la tecla» (`Sost`, `ejSost`: la blanca se mide por cuánto mantiene la tecla, ≥ 75 % de sus pulsos). El orden de lecciones de cada niño sale de `secuenciaDe(n)` (código + fábrica).
- **Batería:** `node pruebas/validar-clase.js u01-l002` (esquema, voces con mp3+ogg y duración, hoja existente, palabras prohibidas «pega/recorta», todo ejercicio de ≥ 3 notas con voz) y `node pruebas/clase-lote.js u01-l002` (validador + niño bueno de principio a fin: cierra con vela, 0 errores, 0 choques, 12–20 min, todos los momentos, ejercicios resueltos). `node pruebas/clase-nino.js l2` corre cualquier clase de la fábrica.
- **Lo que NO se hizo todavía:** convertir Preludio y Lección 1 a datos (siguen en código, con su prueba a/b/c/g verde); el aporreo, quieto/duda, cortar-y-retomar, frases únicas, dominio y peso de la batería; habilidades y repaso en cajas; el **DO largo dentro del dúo** (hoy se pide justo antes del dúo, no sobre la entrada de Mozart); David solo hace la lección 2 cuando existan sus Preludios 2–8.
- **Regla para clases nuevas:** voces en `clase/datos/<id>.json → textos` y mp3+ogg en `voces/clase-1/{bach,mozart}`; correr el lote antes de abrir PR.

## 8. Regla desde el 19-dic-2026 (reestructuración FORGE)
La clase se escribe **una sola vez, en su JSON**. No hay guion en prosa aparte: el guion legible para Daniel, la lista de voces nuevas y la guía se generan desde el JSON (Fase 1). Los guiones de `equipo/guion/` 3–60 son fuente de consulta para el redactor y se archivan cuando su clase se construye. Plan y fases: `../PLAN.md`.
