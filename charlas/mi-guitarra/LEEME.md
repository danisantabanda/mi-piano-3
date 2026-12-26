# Mi Guitarra · piloto
Clase 1 «El oso y el grillo», afinador y prueba del oído. Pedagogía, canciones y arquitectura: `equipo/guitarra/`.
- **Armar:** `python3 armar.py <salida>` (toma motor, Tic, fondos y voces de la rama viva de Mi Piano; no se copian aquí).
- **Probar:** `node pruebas/nino.js <salida> <acierta|confunde|nada|sinmic|negado> [momentos]` y `node pruebas/afinador.js <salida> <wav> <capturas>`. `pruebas/probar-oido.js` prueba el oído con cuerdas sintéticas.
- **Voces:** cada frase de `textos-g1.json` se lee en pantalla hasta que exista `voces/<clave>.mp3`; con solo dejar ahí el archivo, suena.
- **Piezas:** `guitarra.js` (instrumento en pantalla y sonido) · `escucha.js` (micrófono, pantalla y adulto con el mismo evento y su sello) · `canciones.js` (canciones como datos y banda) · `c-g1.js` (la clase) · `registro-g.js` (llave propia).
- **Regla de los sellos:** `mic` = se midió la altura · `ataque` = se oyó un golpe · `adulto` · `pantalla` · `sin_comprobar`. Nunca se mezclan; «no se pudo oír» no es error ni logro.
