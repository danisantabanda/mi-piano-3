# Hojas de personajes (cuadros completos) — especificación para el Guardián del diseño

La app anima cada personaje cambiando entre **cuadros completos** (nada de recortes ni disolvencias): parpadea, mueve los labios con el audio real, mira al niño y cambia de pose con un fundido de 150 ms entre cuadros.
Si un personaje no tiene `hojas.json`, la app sigue usando los recortes de las láminas de hoy.

## Carpeta y archivos
`clase/personajes/<id>/` con `<id>` = `bach`, `mozart`, `tic`, `sarah`, `david`; dentro, `hojas.json` y los cuadros. El build (`node build.js`) copia solo lo que lista `hojas.json` a `web/clase/personajes/<id>/`.

## Reglas de los cuadros (todos los de un personaje)
- PNG o WEBP **con fondo transparente** (alfa limpio, sin halo del papel).
- **Todos del mismo tamaño y mismo encuadre** (la cámara no se mueve entre cuadros; solo cambia la pose/cara). Recomendado: **1024 × 1536 px** (vertical, cuerpo completo) para Bach, Mozart, Sarah y David; **1024 × 1024** para Tic. Margen transparente ≤ 4 % alrededor del dibujo.
- Cuerpo completo (de la cabeza a los pies; Tic con su cuerpo y alas, **sin péndulo**: el péndulo lo dibuja el código).
- Estilo de referencia: Letras 2 (línea algo más gruesa si hace falta para que se lea a 500 px de alto). Los pies/apoyo en el mismo punto en todos los cuadros (si cambian, se indica en `pie` por cuadro).
- Nombres de archivo: `<pose>-<boca>[-<ojos>].webp`, p. ej. `libro-cerrada.webp`, `libro-abierta.webp`, `de-pie-cerrada-ojoscerrados.webp`, `de-pie-miranino.webp`.

## `hojas.json`
```json
{
  "id": "bach",
  "ancho": 1024, "alto": 1536,
  "altoVisible": 1480, "anchoVisible": 700,
  "pie": [512, 1520],
  "cara": [512, 260, 300],
  "cuadros": [
    { "archivo": "de-pie-cerrada.webp", "pose": "de-pie", "boca": "cerrada", "ojos": "abiertos" },
    { "archivo": "de-pie-abierta.webp", "pose": "de-pie", "boca": "abierta", "ojos": "abiertos" },
    { "archivo": "de-pie-cerrada-ojoscerrados.webp", "pose": "de-pie", "boca": "cerrada", "ojos": "cerrados" },
    { "archivo": "de-pie-miranino.webp", "pose": "de-pie", "boca": "cerrada", "ojos": "mira-nino" }
  ]
}
```
- `ancho`, `alto`: tamaño de los cuadros. `altoVisible`: alto del personaje dibujado (cabeza a pies) dentro del cuadro; `anchoVisible`: su ancho. La app lo escala para que ese alto mida lo que pide la escena (≈ 500 / 360 / 250 px).
- `pie`: punto de apoyo `[x, y]` (centro de los pies) en píxeles del cuadro; también puede ir en cada cuadro si cambia. La app apoya ese punto en el suelo o sobre el teclado.
- `cara` (opcional): `[x, y, lado]`, centro y lado del cuadrado de la cara, para el retrato redondo de la cartela (Mozart y Tic).
- Cada cuadro: `pose` (`de-pie`, `libro`, `escribe`, `canta`, `sentado`, `aplaude`, `saluda`, `senala`; Tic: `posado`, `vuela`, `duerme`, `aplaude`), `boca` (`cerrada` | `media` | `abierta`), `ojos` (`abiertos` | `cerrados` | `mira-nino`).
- La app elige el cuadro que más se parece a lo pedido (pose primero, luego boca, luego ojos), así que no hace falta cubrir todas las combinaciones.

## Lista mínima por personaje
**Bach (~12):** 5 poses × boca cerrada y boca abierta (`libro`, `escribe`, `canta`, `sentado`, `aplaude`) = 10, más `de-pie` base con **ojos cerrados** (para el parpadeo; si quieres que parpadee en cada pose, un cuadro más por pose) y `de-pie` **mira-nino** (mirando a los ojos del niño). Extra deseable: `media` en la pose base y `senala`.
**Mozart (~6):** `de-pie` cerrada / abierta / ojos cerrados, `aplaude` cerrada / abierta, mira-nino.
**Tic (~7):** `posado` cerrada / abierta / ojos cerrados, `vuela` cerrada / abierta, `duerme` (ojos cerrados), `aplaude`.
**Sarah y David (~6 c/u):** `de-pie` cerrada / ojos cerrados, `saluda` (la venia) cerrada / abierta, `sentado` y `aplaude`.

Prueba: `node pruebas/clase-ronda2.js` y, para ver un personaje suelto, abrir `…/clase/?hojas=/ruta&hojasIds=bach` (la ruta contiene `<id>/hojas.json`; solo para pruebas).
