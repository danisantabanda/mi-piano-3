# Intérprete de Mi Piano 3

Toma una obra **ya escrita** (transcripción JSON o MIDI) y le aplica una *carta de interpretación*.
**Regla sagrada: la IA nunca compone.** Solo cambia fuerza (velocity), microtiempo, duración
(articulación) y pedal. Jamás agrega, quita ni cambia alturas.

## Uso
```
python3 herramientas/interprete/interpretar.py partituras/interpretacion/<id>.json [--salida DIR]
python3 herramientas/interprete/vista_previa.py entrada.mid salida.mp3 [--sintetico]
python3 herramientas/interprete/verificar.py cuantizado.mid interpretado.mid [--max-ms 15] [--zona-desde NEGRAS]
```
`interpretar.py` escribe en `partituras/interpretadas/` (o `--salida`): `<id>.cuantizado.mid` (mismas notas a tempo,
velocity 80, duración completa), `<id>.interpretado.mid` (tipo 1, pista MD y MI, 480 ppq) e `<id>.informe.md`.
Siempre llama a la verificación; si falla, sale con código 1.

## Archivos
`midi.py` lector/escritor MIDI · `fuentes.py` carga JSON/MIDI a notas comunes · `interpretar.py` reglas (constantes
con nombre al inicio) · `verificar.py` · `vista_previa.py` (muestras Salamander de `web/piano-datos.js`) ·
`ecoset.py` (solo interfaz del futuro MCP de ECOSET; respaldo: `vista_previa.py`) · `pruebas/` cartas de prueba.

## Garantías (verificar.py)
Mismo número de notas, mismas alturas y orden por voz; ningún inicio a más de `max_ms` de su rejilla (salvo la
zona del ritardando final); sin deriva acumulada (cada nota se calcula contra su rejilla, nada se arrastra);
velocities 1..127.

## Carta (JSON)
`obra`, `titulo`, `fuente` (ruta desde la raíz), `epoca` (`barroco`|`clasico`), `instrumento` (`piano`|`clave`),
`tempo` (negras/min), `compas` (opcional), `melodia` (`md`|`mi`|`iguales`),
`frases`: `[{"compases":[1,4], "cumbre":3, "dinamica":"pp|p|mp|mf|f|ff", "final":"respira|cadencia|enlaza"}]`,
`entradas` (opcional): `[{"voz":"md","compas":1,"tiempo":0.25}]` (tiempo en negras dentro del compás),
`final`: `{"ritardando":0.06,"tiempos":2,"fermata":true}`, `pedal` (`nada`|`ligero`), `max_ms` (15; clave 10),
`semilla`, `notas_del_interprete`.

## Decisiones de interpretación de las reglas
- Cumbre = la nota más aguda de la voz de melodía (md si «iguales») en el compás `cumbre`.
- Semicorcheas: 2.ª/4.ª posición −2; la 3.ª (contratiempo de corchea) −3.
- Acompañamiento (piano con `melodia` md o mi): sigue arco y acentos a 0,6 de su tamaño y 4 más abajo.
- Respiración y terminación suave: solo en la voz de melodía (ambas si «iguales» o clave).
- Arpegio final: 12 ms entre notas consecutivas, de abajo arriba (piano). Ritardando lineal en el tempo.
- Pedal: en piano, notas ≥ 1 negra en tiempo fuerte del último compás de cada frase; sube 10 ms antes de la nota siguiente de esa voz.
