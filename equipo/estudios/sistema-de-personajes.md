---
name: sistema-de-personajes
description: Reglas del sistema central de personajes del editor de clases: hojas, poses, bocas, nombres y cómo cambiarlos sin tocar clases
---
# Sistema central de personajes · reglas de Diseño (23-dic-2026)

**Para qué sirve.** Cuando lleguen los personajes de La Academia (fase 4), o cuando mejoremos a Sarah o a David, se cambia la carpeta del personaje y **ninguna clase se toca**.

**Regla de oro.** Una clase nunca nombra un archivo. Pide un personaje, una vista, una pose y una expresión. Por ejemplo: `bach · frente · señala · alegre`. El motor busca la mejor pieza disponible. Si no la encuentra, usa la más parecida y lo avisa en el editor.

## 1. Carpeta y nombres

```
personajes/<id>/
  personaje.json        ← la ficha (abajo)
  frente/  tres-cuartos/  perfil/      ← una carpeta por vista
    cuerpo-<pose>.webp                 ← modo «por cuadros» (lo de hoy)
    cabeza.webp torso.webp pelo.webp   ← modo «por piezas» (La Academia)
    brazo-der-sup.webp brazo-der-ant.webp mano-der-<gesto>.webp
    ojos-<estado>.webp cejas-<estado>.webp boca-<forma>.webp
  hojas/                ← las hojas de referencia aprobadas (no las usa el motor)
```

- Los ids van en minúscula y sin tildes: `bach`, `mozart`, `beethoven`, `sarah`, `david`, `tic`, `dani`, `vale`.
- Las piezas se nombran en minúscula con guiones, en español y sin números: `mano-der-senala`, no `mano2`.
- Cada versión de un personaje sube `version` en la ficha. La carpeta anterior queda guardada en el historial.

## 2. La ficha `personaje.json`

| Campo | Qué es |
|---|---|
| `id`, `nombre`, `version`, `modo` | `por-cuadros` o `por-piezas` |
| `altura` | relativa a Bach (= 1,00): Mozart 0,95 · Beethoven 0,93 · Sarah 0,62 · David 0,52 · Tic 0,34 |
| `voz` | voice_id de ElevenLabs y su nombre (Bach = Oslo, Mozart = Charlee, Tic = Winki, Beethoven = «Beethoven · Mi Piano») |
| `vistas` | qué vistas existen |
| `poses` | lista con nombre, vista y archivo o piezas |
| `expresiones` | combinación de ojos, cejas y boca en reposo |
| `bocas` | `reposo`, `mbp`, `a`, `e`, `o` (y `sonrisa`) |
| `anclas` | pivote de cada pieza (cuello, hombro, codo, muñeca) y el punto «pies» para apoyarlo en el piso |
| `mira` | hacia dónde mira en cada vista, para poder espejarlo |
| `aprobado` | fecha y quién lo aprobó (Daniel) |

## 3. Lo mínimo que necesita cada personaje

**Personajes que hablan** (Bach, Mozart, Beethoven, Sarah, David, Dani y Vale):

- **Vistas:** frente, tres cuartos y perfil. La espalda solo para los niños, porque tocan de espaldas al piano.
- **Poses (10):** de pie, sentado al piano, señala, brazos arriba, brazos abiertos, manos al pecho, saluda, escucha (mano en la oreja), aplaude y venia. Además, 1 o 2 poses de su oficio: Bach con el cuaderno, Beethoven dirige, Mozart al clave.
- **Expresiones (6):** alegre, tierno, asombrado, escucha (ojos cerrados), serio y ríe.
- **Bocas (5 + 1):** reposo, mbp, a, e, o y sonrisa. La boca sigue la voz: hoy por volumen, y después por marcas de tiempo de ElevenLabs, cuando esté verificado.
- **Ojos:** abiertos, cerrados y medio cerrados, para un parpadeo suave.

**Tic:** sin piernas, con cohetes. El péndulo lo dibuja el código. Gemini bloquea sus caras, así que sus estados (quieto, balanceo, vuela, contento) son cuadros completos.

**Personajes que no hablan** (Friedemann en los recuerdos): 3 poses y 2 expresiones bastan.

## 4. Estilo, igual para todos

- 2K y sobre croma #00FF00. Contorno exterior parejo por código (MaxFilter 9, tinta #1b1626).
- Ojos grandes y tiernos.
- Máximo 6 cuadros por hoja de referencia.
- Mismo largo de línea y misma luz cálida de la izquierda.

Un personaje de La Academia se adapta a esta regla. La regla no se cambia por él.

## 5. Cómo entra un personaje nuevo, o una versión nueva

1. Se copia a una rama de laboratorio, sin tocar los actuales.
2. Diseño revisa la hoja de contacto (todas las vistas, poses y bocas en una sola imagen) contra este documento.
3. Se prueba en una copia de la clase 1.2 y se mide en la tablet: 30 fps como mínimo.
4. Daniel lo aprueba. Se sube `version` y todas las clases lo usan solas.
5. Si falta una pose que una clase pide, el editor la marca en ámbar («usa la más parecida»). Nunca se rompe la clase.

## 6. Lo que el editor muestra

En la biblioteca, cada personaje aparece con su foto, su voz, cuántas hojas tiene, si es por cuadros o por piezas, y si está aprobado. En el inspector se ven las poses como fotos, y las expresiones y la boca («sigue a la voz» o «cerrada») como fichas.

La maqueta está en `charlas/editor-maqueta/`.

## 7. Estado al 23-dic (personajes nuevos del 22-dic)

- **Decisión de Daniel:** el editor y las clases usan los personajes nuevos (hojas Gemini del 22-dic, en `personajes-academia/hojas-gemini/` de la carpeta del proyecto). Las piezas de `main` de La Academia son los dibujos anteriores.
- **Decisión del Cerebro:** se empieza **por cuadros** (formato de La Academia: lienzo 1600×1536, pie en 800,1488, figura de pie de 1440 px, archivos `<pose>-<boca>.webp`). El mismo contrato sirve después para títeres por piezas.
- **Qué cambió de verdad (comparaciones en `charlas/clase-1-diseno/comparar/`):** Bach igual de rostro, un poco más redondo y con puños anchos, 4 vistas con espalda. Sarah igual de rostro; vestido más saturado con ribetes dorados. David igual de rostro; traje nuevo de caballero, sin firmar. Mozart cambia más: más joven y delgado, peluca más clara. Tic pierde el péndulo a la vista y gana una perilla: el péndulo lo sigue dibujando el código. Beethoven tiene dos versiones (A del 15-dic, B «invitado»): Daniel elige.
- **Bach nuevo, poses:** las 8 de su hoja (de pie, saluda, señala, dirige, escucha, piensa, asombro, aplaude) + `libro`, `escribe` y `rodillas` (23-dic, `charlas/clase-1-diseno/bach-nuevo/cuadros/`, id Gemini 2026-12-23-bach-nuevo-libro-escribe-rodillas-fa3c823c). «De rodillas» sale un poco más grande de cabeza: revisar al montar. Falta recortar «sentado» y las bocas media/abierta y ojos cerrados de cada pose (la hoja 5 trae las bocas).
