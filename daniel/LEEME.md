# Nivel Daniel

Pantalla dentro de la app (botón «Nivel de Daniel» en «¿Quién toca hoy?», código en `clase/src/daniel.js`) para que Daniel toque y el sistema diga si está bien o mal. No es una clase: es partitura + revisión.

- **Bartók** (Mikrokosmos, libro 1) y **Solfeo** son dos secciones de `piezas.json`.
- **Paso a paso:** la nota dorada espera; si tocas otra, te dice cuál tocaste.
- **A tempo:** cuenta de entrada con metrónomo y revisa altura y ritmo de cada nota (tolerancia ±0,22 tiempos). El informe nombra el compás y qué falló.
- Entrada: piano MIDI (Chrome), teclado del computador o teclado en pantalla.
- Pendiente: revisar duración de cada nota, mano izquierda, armadura, solfeo cantado con micrófono.

## Sumar una pieza
1. Transcribir desde la partitura real (nunca componer) en `partituras/transcripciones/<id>.json`, mismo formato que `mozart-k265-tema.json` (`mano_derecha`: compases de `[nota, duración en negras]`, `"R"` = silencio).
2. Compararla compás por compás con el PDF.
3. Agregar la línea en `daniel/piezas.json` y correr `node build.js` (los datos pasan por `daniel/piezas.js`).

## Paso que Daniel corre en su PC (bajar Mikrokosmos)
El PDF de Mikrokosmos 1 se baja a mano en el navegador; `python herramientas/bajar-partituras.py`, desde la carpeta del repo, muestra el enlace y luego comprueba el archivo. El PDF `partituras/originales/bartok-mikrokosmos-1.pdf` se queda en el PC: no se sube (el repo es público y en EE. UU. la obra sigue protegida). La nube no puede bajar de IMSLP (la página pide verificación de navegador).

## Derechos
Pozzoli (†1957) sigue protegido en Colombia hasta finales de 2037 y en la UE hasta finales de 2027: se retiró de la app el 23-dic-2026 por decisión de Daniel. Antes de agregar una pieza, revisar el año de muerte del autor (Colombia: vida + 80).
