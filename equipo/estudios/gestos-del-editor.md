---
name: gestos-del-editor
description: Contrato de gestos de la línea de tiempo de TALLER, heredados de ECOSET (pedido de Daniel, 23-dic)
---
# Gestos del editor (TALLER) · contrato v0

Daniel pidió (23-dic) que el editor tenga **todos los gestos de ECOSET**. Fuente: manual de diseño de ECOSET (cap. 05 y 08) y su Guardián del diseño. La maqueta (`charlas/editor-maqueta/`) los cumple. La prueba es `herramientas/editor/prueba-gestos.js` (Playwright).

| Gesto | Qué hace | Detalle |
|---|---|---|
| Clic en un bloque | Lo elige | Un solo marco blanco a la vez; el inspector cambia |
| Doble clic en un bloque | Edita el nombre en el sitio | `Enter` confirma, `Esc` deshace, perder foco confirma |
| Arrastrar un bloque | Lo mueve | Empieza a los **4 px**. Con «Correr lo que sigue» encendido, lo de después en la misma pista se corre igual |
| Arrastrar un borde (6 px) | Estira o recorta | Mínimo 0,5 s. El borde derecho corre lo que sigue |
| Imán | Pega a bordes de otros bloques y al cabezal (8 px) | Si no hay borde cerca, rejilla de 0,5 s |
| `Alt` arrastrando | Suelta el imán | Posición libre |
| `Mayús` arrastrando | Rejilla fina | 0,1 s, sin imán a bordes |
| `X` | Parte el bloque elegido en el cabezal | Solo si el cabezal está dentro del bloque (≥0,2 s de cada borde); si no, avisa |
| `Ctrl D` | Duplica el bloque justo después | Corre lo que sigue si «Correr» está encendido |
| `Supr` / `Retroceso` | Quita el bloque | La pista nunca queda vacía |
| `Ctrl Z` · `Ctrl Mayús Z` / `Ctrl Y` | Deshace · rehace | **Un gesto = un paso** (un arrastre entero es uno) |
| `Ctrl` + rueda | Zoom bajo el cursor | 4–60 px/s; el punto bajo el cursor se queda quieto |
| `Mayús` + rueda | Desplaza la línea de tiempo | — |
| `Alt` + rueda | Alto de la pista bajo el cursor | 22–80 px |
| Clic o arrastre en la regla | Mueve el cabezal | **Solo parado.** Sonando, no salta (regla del en vivo de ECOSET) y avisa |
| `←` `→` (`Mayús`: fino) · `Inicio` | Cabezal ±1 s (±0,1) · al comienzo | Solo parado |
| `Espacio` | Reproduce y para | — |
| `?` | Muestra la lista de gestos | `Esc` cierra |

Cada cambio dice en la barra de arriba qué se guardó («Guardado · Moví «De pie · habla»»). Nada se guarda en silencio y nada pide confirmación: todo se deshace.

**Lo que no se copia de ECOSET:** su marca (coral #ff5a1f, la E) y su inspector abajo; en TALLER el inspector va a la derecha (por decidir con Daniel).
