---
name: post-clase-y-revision
description: Pantalla de después de la clase (confirmar DO/RE) y arreglos de la revisión externa del 15-dic
---
# Después de la clase: confirmar, voz que coincide, y 4 arreglos de la revisión externa

Autor: Guardián de juego · 15-dic · decisión del Cerebro: se respeta lo que eligió Daniel (DO repite la de hoy, RE adelanta la de mañana), pero **pidiendo confirmación** y con **voz que coincide con la acción**.

## 1. Pantalla `yaHizo` (clase/src/flujo.js)
**Hoy:** una sola tecla (DO=60 o RE=62) arranca otra clase; Bach acaba de decir «te espera mañana» (b-gen-036).

**Cambio — «armar y confirmar»:**
1. Primera pulsación de DO o RE **arma** la opción: la tarjeta se ilumina y las demás se atenúan; la tecla sigue brillando. No arranca nada.
2. Bach pregunta con voz (nueva) y la tarjeta muestra un reloj de arena de 6 s:
   - DO armado: «¿Otra vez la de hoy? Toca DO de nuevo.» (`b-gen-045`)
   - RE armado: «¿Hacemos ya la de mañana? Toca RE de nuevo.» (`b-gen-046`)
3. Segunda pulsación de **la misma** tecla dentro de 6 s → confirma. Cualquier otra tecla, o 6 s sin tocar → se desarma en silencio (la tarjeta vuelve) y Bach no dice nada.
4. Un aporreo (3 teclas en <1 s) nunca confirma: se ignora (no cuenta como segunda pulsación).
5. Aguda = Mozart y grave = otro niño **no** piden confirmación (son reversibles y ya tienen su propio camino).
6. `lg('ya-armar',{op})`, `lg('ya-confirmar',{op})`, `lg('ya-desarmar',{op})` para el panel.

**La voz coincide con la acción:**
- Al llegar a la pantalla Bach dice b-gen-005 («seguimos en la próxima lección») y b-gen-030, **pero ya no b-gen-036** («te espera mañana»): suena a promesa y choca con tener RE brillando.
- Si **confirma RE** (se adelantó): Bach dice nueva `b-gen-047` «Hoy adelantamos la de mañana. ¡Vamos!» y la lección de mañana queda marcada como hecha **hoy** (mañana toca la siguiente, nunca la misma).
- Si **confirma DO** (repite): `b-gen-048` «Otra vez la de hoy. ¡Esta vez con más calma!».
- El texto de la tarjeta de RE no dice «mañana» sino «Adelantar la siguiente lección».
- Si no hay siguiente lección (fin de unidad), RE no se ofrece y la voz es b-fin-001/002 como hoy.

- (23-dic) RE solo se ofrece si `Registro.puedeAvanzar` de la clase de hoy (ver `registro-de-notas.md` §3).

**Criterios de prueba:** (a) un solo RE no cambia de pantalla; (b) RE, RE → entra a la siguiente y Bach dice b-gen-047; (c) RE, DO → desarma; (d) 6 s sin segunda → desarma; (e) en la pantalla nunca suena b-gen-036; (f) el niño simulado que aporrea no arranca clase.

## 2. Estrellas 2 de 3 y elogio seguido
- **Estrellas:** la tercera exige hoy cantar Estrellita «de memoria» y por eso casi nadie la ve. Regla nueva y dicha por Bach: ⭐ hiciste la clase · ⭐⭐ + lo nuevo salió con 3 de 4 intentos · ⭐⭐⭐ + tocaste la obra completa sin que Bach te ayudara. Mismo criterio en **todas** las lecciones (la 2 hoy no muestra estrellas en el cierre: debe mostrarlas igual).
- **Elogio:** hoy suena «¡Muy bien!» tras casi cada ejercicio y «¡Bravo! Lo lograste» (b-gen-037) cada 4 logros. Regla: **máx. 1 elogio verbal cada 3 logros**, intercalado con el solo pito (`A.pito`) y variando entre ≥4 frases; el elogio específico («¡Esa nota salió redonda!») vale más que el genérico. «¡Bravo! Lo lograste» solo 1 vez por clase, al cerrar un momento difícil.

## 3. El DO a dos alturas
En pantalla el DO del medio se dibuja en el **tercer espacio** (clave de sol, 3.º espacio = DO agudo) y en el papel en la **línea adicional**. Para un niño que mira ambos es la misma nota «en dos casas». Decisión: **un solo DO de aprendizaje, el del medio (línea adicional)** en pantalla y en papel, con la misma cabeza de nota, color y tamaño; el DO agudo (tercer espacio) no aparece hasta que una lección lo nombre. Revisar `partitura.js` (yDeNota) y las hojas `clase/guia/hojas.js`.

## 4. «Nadie corrige la mano»
La app dice «con el dedo que quieras» pero nunca mira la mano. No podemos medir dedos con un teclado MIDI; sí:
- Bach pide la mano **por voz y luz** (la tecla brilla en el color del dedo) y, si la clase usa un dedo, en el cierre pregunta «¿Con qué dedo tocaste el DO?» con 3 tarjetas de la mano (autoinforme sencillo).
- El **panel de papá** muestra una nota «Mira su mano en la lección N: dedo 1 en DO» en la sección «Para la clase del viernes», porque ese ojo lo pone el adulto.
- Desde la 14 (pulgar) hay una frase fija de Bach «mira tu mano» antes del ejercicio.

## 5. Voces nuevas (≤ 5)
b-gen-045 ¿Otra vez la de hoy? Toca DO de nuevo. · b-gen-046 ¿Hacemos ya la de mañana? Toca RE de nuevo. · b-gen-047 Hoy adelantamos la de mañana. ¡Vamos! · b-gen-048 Otra vez la de hoy. ¡Esta vez con más calma! · b-gen-049 ¿Con qué dedo tocaste? (Pedagogía/Diseño confirman redacción y números libres.)
