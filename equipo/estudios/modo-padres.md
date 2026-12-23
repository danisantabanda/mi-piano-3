# Modo padres y revisión del recorrido (Guardián del juego, 11-dic-2026)
Pedido de Daniel: megaprueba antes de probar. Probado en `main` (ce89bc8) con niño simulado y medidor propio. **J** = juicio mío.

## 1. Modo padres (para construir)
**Qué resuelve:** apuntar durante la clase sin que arranque sola; saltar lo que ya sabe; avanzar sin escuchar.

**Cómo se abre (una sola entrada):** mantener 3 s el sello JSB (ya existe). Cambia lo que abre: durante una clase abre la **barra de padres**, no el panel completo. El panel se abre desde la barra («Panel»). Fuera de clase sigue abriendo el panel. Nada se abre con el piano (J: un niño que aporrea las teclas graves no debe poder abrirlo). Para pruebas en computador: P = pausa de padres, → = saltar momento (solo con `?sim=1` o `?padres=1`).

**La barra** (franja baja de 56 px sobre el fondo, se esconde sola a los 20 s; la clase queda en «pausa de padres»):
| Botón | Hace |
|---|---|
| ⏸ Pausa de apuntes (se enciende al abrir la barra) | Congela reloj, voces y música. **No arranca sola jamás**: ni la tecla aguda ni el tiempo la reanudan. Sin límite de tiempo. |
| ▶ Seguir | Sigue en el **paso actual** (no en el comienzo del momento; hoy «Seguir» reinicia el momento y repite «ya volvimos»). Si no se puede reanudar a mitad de una nota, reinicia solo el paso en curso y no repite la bienvenida. |
| ⏭ Saltar frase | Corta la voz que suena y sigue. |
| ⏩ Saltar momento | Cierra el momento actual y pasa al siguiente. |
| ◀ Momento anterior | Reinicia el momento previo. |
| ☰ Ir a… | Lista de los 8 (o 7) momentos con su nombre; un toque salta ahí. |
| Terminar por hoy | Guarda como incompleta. Pide mantener 1,5 s el botón (confirmación). |
| Panel | Abre el panel; al cerrarlo vuelve a la barra, **no reinicia el momento**. |

**Reglas para que no ensucie los datos:**
- Un momento saltado se anota `saltado por papá` y **no cuenta** para «dominado» ni para las gráficas de acierto.
- La lección cuenta como **hecha** solo si se llegó al Cierre (puede haberse saltado otros). Si no, queda `incompleta`.
- El panel muestra «saltó: Repaso, La guía» en la tarjeta de la lección.

**Cómo se evita que un niño lo active (J):** sello pequeño en la esquina, 3 s con anillo que se llena; los botones destructivos piden 1,5 s extra; la barra solo trae controles no destructivos arriba. El botón de pausa del niño (arriba a la derecha) sigue como hoy: pausa normal, la reanudan sus botones.

**Cómo se construye:** reutiliza `C.accion` + `M.cancelar()`: agregar `'saltar'` y `'ir'` en `Clase.correr` (flujo.js, `catch (e)`: igual que `reiniciar`/`terminar`, pero fijando `idx`). Pausa nueva `Pausa.abrir('padres', { tecla: false })`; `Quieto.dispara` ya no actúa en pausa.

## 2. Recorrido en main: qué probé y qué encontré
Niño simulado y medidor propio (timers, memoria, DOM cada 3 s) en la Lección 1 de Sarah completa (≈18 min simulados):
- **Motor liviano:** timers vivos entre 2 y 10 (globales 1–2), `M.pend` 1, memoria JS entre 24 y 35 MB sin tendencia a subir, DOM 177–236 nodos (509 solo en la hoja de la guía, vuelve a 221 al salir), cola de teclas ≤ 5, 0 errores. No hay temporizadores acumulados.
- **Aporreo:** ya sale al 3.er aporreo (Bach invita a escuchar a Mozart y cierra con «mañana seguimos»). ✓
- **Después de la clase:** la tecla aguda ya abre «escuchar a Mozart», no el dúo libre. ✓
- **Pausa y reanudar:** `Seguir` **reinicia el momento** (probado: «Lo nuevo» volvió a «ancla MI» y repitió 6 frases). Aceptable para pausas largas; no para apuntar 10 s. Arreglo: el modo padres.
- **Retomar otro día: sigue pendiente.** `flujo.js` retoma solo si es el mismo día; otro día empieza desde cero. Lo acordado: repaso primero y luego desde «Lo nuevo».
- **Cable desconectado:** pausa con dibujo y vuelve sola al reconectar, pero igual **reinicia el momento** (mismo arreglo).
- **Quieto:** niveles 1, 2 y 3 (pausa sola a los 180 s) funcionan. La pausa sola es del tipo «tecla aguda reanuda»; para el modo padres no aplica.
- **Duración:** el niño «bueno» tarda 18,6 min simulados en la Lección 1 de Sarah (con guías y Estrellita en tres capas). Pedagogía debe confirmar que son 15 min de piano y el resto guías.

## 3. Panel de padres: qué va en cada vista
Hoy es una sola página larga (resumen, 2 tarjetas con 4 gráficas cada una, ajustes, créditos, herramientas de prueba).

**Primera vista, sin bajar (1280×800):**
- Franja: hoy, piano conectado ✓/✗, [Volver a la clase] / [Salir].
- Dos tarjetas (una por niño): lección actual (`Lección 1` o `Preludio`) y su estado (`Hoy ya hizo` / `Le toca hoy` / `A medias en el momento 4`), minutos de hoy, racha, **una línea «⚠ le cuesta: …» con ▶ oír cómo lo tocó**, y «saltó: …» si aplica.
- Abajo, **«Para el viernes»**: 3 líneas por niño y botones **Imprimir plan**, **Marcar dominado**, **Repetir esta semana**.
- Pestañas: **Esta semana · Cifras · Ajustes · Pruebas**.

**Pestañas:**
- **Esta semana:** lo del viernes en detalle (dominado, le cuesta, lo que viene).
- **Cifras:** las 4 gráficas por niño y el detalle de la última clase.
- **Ajustes:** sonido del piano, medir teclado, teclado en pantalla, créditos.
- **Pruebas** (se abre con otro mantener 3 s dentro del panel): simular día siguiente, probar lecciones, borrar progreso (doble confirmación). Nada de esto en la primera vista.

El panel no debe pausar la clase de golpe ni reiniciarla al cerrar; ver `Panel.cerrar` y `Pausa.otra`.
