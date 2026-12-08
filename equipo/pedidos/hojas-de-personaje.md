# Pedido · Hojas de personaje completas (Bach, Sarah, David, Mozart, Tic)

Pide Daniel (8-dic-2026): **4 a 5 hojas por personaje** que sirvan de perfil, de frente, para animar los brazos, etc. Las dibuja el Guardián del diseño. Las usa el prototipo para animar con código (un personaje = piezas que se mueven), así que importa más la **consistencia** que el lujo.

## Reglas para todas las hojas
1. **Un solo diseño por personaje**: el aprobado en `charlas/clase-1-diseno/personajes/` (Sarah y David con su parecido real, pelo corto, David más fuerte; Bach con ojos grandes; Mozart como estaba; Tic robot metrónomo de cobre con ojos celestes, péndulo al centro, sin alas, cohetes). Pasar siempre sus `-base.webp` como referencia de Gemini.
2. **Misma escala y mismo recorte** en todas las hojas de un personaje (misma altura de cabeza y de pies), para que se puedan cambiar de cuadro sin saltos.
3. **Fondo liso de un solo color** (el pergamino claro de siempre o un color plano) y sin sombra en el piso, para recortar limpio. Sin texto, letras ni notas.
4. **Ojos grandes** en todos. La luz y el pincel iguales a la galería aprobada.
5. Cada hoja = una imagen `.webp` con 4 a 8 cuadros alineados en cuadrícula; los cuadros del mismo tamaño y separados.
6. Si una hoja sale con un defecto (mano de más, ropa cambiada), se repinta ESA hoja, no se descarta el personaje.

## Las 5 hojas de cada personaje
| # | Hoja | Contenido | Para qué sirve |
|---|---|---|---|
| 1 | **Giro** | De pie, brazos relajados: frente, tres cuartos izquierda, perfil izquierdo, perfil derecho, tres cuartos derecha, espalda | Que el personaje camine, se gire y mire a la tablet o al otro personaje |
| 2 | **Brazos y manos** | El mismo personaje de frente, 6 poses de brazos: abajo, arriba (celebra), señala a la derecha, señala a la izquierda, manos juntas al pecho, saluda. Y aparte, **los brazos solos** (hombro a mano) en 3 ángulos para animarlos como pieza | Animar saludos, señalar partitura, venia, aplauso |
| 3 | **Cara** | 8 cuadros del mismo cuello para arriba: ojos abiertos, ojos cerrados, boca A, boca O, boca E, sonrisa, asombro, concentrado | Parpadeo y boca según la voz; emoción en la escena |
| 4 | **Acción de su oficio** | Lo que hace en la clase (ver abajo) en 5 poses | Lo propio de cada uno en las escenas |
| 5 | **Piezas separadas** | Cabeza, torso, brazo izquierdo, brazo derecho, piernas/pies (y el objeto principal) sobre fondo liso, para recortar y mover | Animación por piezas con código |

## Lo propio de cada uno (hoja 4)
- **Bach:** abre el cuaderno, escribe con pluma, canta con la mano levantada, dirige con la mano, escucha con la mano en la oreja. (No lleva lágrimas; la peluca y el traje de la galería.)
- **Sarah:** sentada al clave con la mano de burbuja, escribe con lápiz, canta, toca con las dos manos, hace la venia.
- **David:** igual que Sarah, más aplaude y se ríe; con su cajón para los pies.
- **Mozart:** reverencia, escucha al clave, toca una tecla, sonríe de lado, aplaude. (Gesto de niño-joven alegre; sin violín salvo que Daniel lo pida.)
- **Tic:** para Tic las hojas 2 y 5 cambian: en vez de brazos, **el péndulo** en 5 posiciones (centro, izquierda, derecha, parado, golpecito) y los cohetes (encendidos y apagados). Cuadros der/izq para el clic. Hoja 1 en giro de 3 vistas bastan.

## Orden y entrega
1. **Primero Bach, hoja 1 (giro) y hoja 2 (brazos)**: muéstralas a Daniel apenas salgan, antes de hacer los demás. Si le gustan, sigue con Bach 3–5 y luego Sarah, David, Mozart y Tic.
2. Cuando Daniel apruebe una hoja, avísame y la uno a la rama.
3. Archivos en `charlas/clase-1-diseno/hojas/<personaje>/<n>-<nombre>.webp` (ej. `bach/1-giro.webp`) y un `IMAGENES.md` con ids de Gemini y prompts. Ancho máximo 2000 px, calidad 85.
4. Total: 25 hojas (5 personajes × 5). Gemini en tandas de 3 a 4 imágenes, sin pasar de 1 reintento por hoja.

## Qué NO entra
Fondos, escenas, el libro en planos, la mano de niño para la guía y las posturas al piano (siguen en su lista aparte).
