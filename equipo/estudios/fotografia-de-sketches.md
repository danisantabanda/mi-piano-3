---
name: fotografia-de-sketches
description: Reglas de Daniel para los sketches de cine (2 a 5 planos, la fotografía de la escena del libro) y cómo pedirlos a Gemini
---
# La fotografía de los sketches (regla de Daniel, 23-dic)

1. **Cada sketch tiene de 2 a 5 planos. Nunca más.**
2. **Los sketches nuevos tienen la misma fotografía que los viejos**, pero con los personajes nuevos (las hojas del 22-dic y los cuadros de `personajes-academia/cuadros/`).
3. La escena del libro de la 1.1 (`charlas/clase-1-diseno/libro/`, del 8-dic) **no se toca**: es la referencia.

## Qué es «la fotografía» (medido en los 5 planos del libro)
| | Cómo es |
|---|---|
| Formato | 16:9 y 2K. Pantalla completa, sin marco |
| Encuadres | Escalera de cine: **plano general** del lugar → **primer plano** de la cara → **plano medio** de la acción → **primerísimo plano** de un detalle (mano, pluma, tecla) → **plano medio** de vuelta. Se usa la que pida la historia, de 2 a 5 |
| Cámara | A la altura de los ojos del personaje, frontal o en tres cuartos suave. Sin picados fuertes ni ángulos raros |
| Profundidad | El fondo va **desenfocado** (bokeh suave) en los primeros planos y en los primerísimos; en el plano general está nítido. El sujeto siempre nítido |
| Luz | **Cálida y dorada**, de una sola fuente que se ve: la ventana de día (rayo de luz diagonal) o la vela de noche. Sombras suaves, nunca negras |
| Color | Ámbar, miel, madera y crema. El recuerdo (pasado) va más **sepia** y oscuro, con la vela como único punto brillante. Sin azules fríos ni colores saturados |
| Textura | Pintado digital suave sobre papel, con contorno fino oscuro. Más «película» que lámina plana |
| Composición | El sujeto en un tercio y la mirada hacia el centro. Una sola idea por plano. Mucho aire alrededor |
| Texto | Nunca va dentro de la imagen; las notas y las letras las dibuja el código |

## Cómo se pide
- **Referencias de Gemini, siempre dos:** (a) el plano viejo del mismo tipo (`libro/1-estudio` para el general, `2-primer-plano` para un primer plano, `3-friedemann` para un recuerdo, `4-pluma` para un detalle, `5-cuaderno-nuevo` para un plano medio) como **fotografía**, y (b) el cuadro nuevo del personaje como **personaje**.
- La frase clave del prompt: «misma fotografía, luz, color, encuadre y profundidad que la primera referencia; el personaje exactamente como la segunda».
- Primero se hace 1 plano de prueba y se compara al lado del viejo. Si la luz o el color se van, se corrige el prompt antes de seguir con los demás.
- Nunca se repite una generación para «reintentar».

Los planos nuevos con Friedemann (`libro-nuevo/`, 23-dic) salieron en acuarela clara y **no** tienen esta fotografía. Sirven de ejemplo de lo que no hay que hacer.
