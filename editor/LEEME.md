# Editor de clases v0 (solo lectura)

Armazón del editor de TALLER para «Mi Piano». Por ahora **solo muestra** una clase en el esquema v2; no edita ni guarda nada.

## Cómo abrirlo
Desde la raíz del repositorio:

    python3 -m http.server 8772
    # abrir http://localhost:8772/editor/index.html          (carga u01-l002)
    # otra clase: http://localhost:8772/editor/index.html?clase=u01-l003

Hace falta servirlo por HTTP (los módulos y el `fetch` no funcionan con `file://`). Sin dependencias, sin build, sin internet (tipografías del sistema).

## Qué hay
- `index.html`, `estilo.css`, `app.js`: la página (módulos ES nativos).
- `historial.js` + `historial.test.js`: pila de deshacer (un gesto = un paso). Pruebas: `node editor/historial.test.js`.
- `PEDIDOS.md`: campos que el editor necesita del esquema y hoy no existen.

La página lee `clases/<id>/clase.json`, `voces.json` y `escenas/eNN.json`, sin cambiarlos. Muestra:
1. Tira de escenas arriba y selector de escena (una a la vez).
2. Once pistas con clips posicionados por `inicio` y `dur`; los clips elásticos con borde punteado y rayas; `≈` en los de duración estimada.
3. Regla de tiempo con cabezal y botones de zoom (4–60 px/s).
4. Inspector a la derecha con los campos del clip elegido, en solo lectura.

## Gestos (del contrato `equipo/estudios/gestos-del-editor.md`, solo los de lectura)
| Gesto | Qué hace |
|---|---|
| Arrastrar en la regla | Mueve el cabezal; empieza a los 4 px. Un clic suelto también lo mueve |
| Ctrl + rueda / botones − + | Zoom (bajo el cursor con la rueda) |
| Mayús + rueda / barra | Desplazamiento horizontal |
| Clic en un clip | Lo elige y llena el inspector; clic en un carril vacío lo suelta |
| Ctrl Z · Ctrl Mayús Z / Ctrl Y | Deshace / rehace (hoy solo los movimientos del cabezal; cada gesto es un paso) |
| `←` `→` (Mayús: 0,1 s) · `Inicio` | Cabezal ±1 s · al comienzo |

## Qué falta
- Toda la edición: mover, estirar, partir, duplicar, quitar, imán, nombre en el sitio (el historial ya tiene el esqueleto).
- Reproducir (Espacio) y la vista previa; el inspector editable; `?` con la lista de gestos; Alt+rueda para el alto de pista.
- Guardar. Hoy no se escribe nada.
- Datos que faltan en el esquema: ver `PEDIDOS.md`.
- Al deshacer solo hay movimientos del cabezal (los gestos de vista como el zoom no se deshacen a propósito).
