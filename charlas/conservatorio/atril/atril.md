---
name: atril-lectura-continua
description: Diseño del atril de la lectura continua: recorrido, API, banco de frases y reglas de hojas largas
---
# El atril · lectura continua de El Conservatorio (Diseño, 26-dic-2026)

Encargo: `cmsg_019dLx5fuF4wCjbR1UsQgryoSgqvihouLffmFY5b2evP3k`, puntos 8 y 9. **[J]** = criterio de Diseño, se ajusta cuando Daniel lo use.

## Recorrido: todo pasa en el mismo sitio, debajo de la hoja
1. **Mirar.** La hoja sola. Abajo, un hilo dorado que se acorta, los segundos, el compás y el tempo. Nada suena.
2. **Entrada.** 1 2 3 4 en grande, con el clic. No se da la tonalidad ni la melodía.
3. **Tocar.** Solo los puntos del pulso. El compás que pasa se borra: empuja la vista hacia adelante. Nadie habla ni se mueve.
4. **Comentario.** Vuelve la hoja, con velo dorado donde costó. Una línea escrita y la voz de Bach. No hay rojo.
5. **La siguiente.** Pasa la hoja y vuelve a empezar.

## Desde el piano
- La primera vez aprende las dos puntas de su teclado (`aprender()`; guardar `extremos`).
- **La más grave: pausa. La más aguda: empezar ya, o saltar el comentario.** Mientras toca, la grave solo pausa si la hoja no llega cerca de ella (`notas`).
- En pausa contesta con las blancas, en cualquier octava: DO seguir, RE más despacio, MI más rápido, FA más tiempo, SOL menos tiempo, LA voz, SI terminar.
- También: espacio pausa y sigue, Escape pausa y termina, Enter empieza ya.
- Una hoja sin una sola nota: `pausa('silencio')`. No debe entrar al perfil.

## Archivos
`js/frases.js`, `js/maestros.js`, `js/atril.js` (en ese orden), `css/atril.css`, `img/*-medallon.webp`, `voces/lectura/`. Fuera del atril, los maestros hablan así: `const M = CONS.maestros(); await M.decir(['bk-mira','bk-repite'], cara)`, con `cara` = `<div class="at-cara">`.

## API (solo vista: no evalúa, no elige, no guarda)
```js
const A = CONS.atril.abrir(raiz, { alOrden, extremos, voz, bpm, segundos });
if (!A.extremos) guardar(await A.aprender());
const r = await A.mirar({ pintar, bpm, compas:[4,4], segundos, rotulo, notas:[min,max] }); // {motivo:'tiempo'|'tecla'|'salir', segundos, toco}
A.contar(n, de); A.compas(i); A.pulso(n, de);           // van directo en alContar, alCompas y alPulso de aTempo
await A.comentar({ frases:['p-sigue','n-c3',{texto:'…'}], pesos:{2:.8} });
await A.pausa('silencio'); A.seguir();
await A.cerrar({ hojas, minutos, frase }); A.salir(); A.completa(); // pantalla completa: pide un clic o una tecla del computador
```
- `pintar(hoja)` llama a `CONS.partitura.pintar(hoja, modelo)`. El atril hace el borrado, los velos y el paso de página; no los repitan.
- `alOrden(orden, {bpm, segundos, voz})`: `pausa`, `seguir`, `lento`, `rapido`, `mirar-mas`, `mirar-menos`, `voz`, `terminar`. Los valores ya vienen cambiados: guárdenlos.
- Si `pausa` llega mientras toca, cancelen la pasada; al `seguir`, hoja nueva. Si llega mirando, el tiempo se congela solo.
- `toco`: teclas tocadas mientras miraba. Vale la pena guardarlo: esa lectura no fue del todo a primera vista.
- Cuatro compases van en un solo renglón: abrir la partitura con el ancho de la ventana menos 72 y escala 75.

## Comentarios
- **Dos frases y, si cambia algo, el anuncio de la siguiente.** Nunca más de tres. Primero lo que sostuvo, después lo que costó.
- Cada frase exige un hecho medido. Si no hay hecho claro: `x-buena`, o ninguna.
- La voz no repite lo que ya dijo en los últimos comentarios; escrito sale siempre. Lo que no tenga grabación se pasa como `{texto}`.
- `x-hombros`: una vez cada ocho hojas, más o menos. [J]

| Condición medida | Frase |
|---|---|
| Sin paradas | `p-firme` o `p-firme2` |
| Nota cambiada o faltante y siguió a tempo | `p-sigue` |
| Se perdió un tramo y volvió a entrar | `p-recupera` |
| Una parada · dos o más | `p-paro` · `p-paros` |
| Sesgo claro adelante · atrás | `p-corre` · `p-atras` |
| Ninguna mal · ninguna mal y a tempo · 90 % o más | `n-todas` · `n-limpia` · `n-casi` |
| Ritmo bien y notas flojas · al revés | `n-notas` · `r-ritmo` |
| Una mano claramente más floja | `n-der`, `n-izq` |
| Un compás concentra los errores | `n-c1` … `n-c8` |
| Etiqueta floja | `n-saltos`, `n-terceras`, `n-fa`, `n-sol`, `n-alt`, `r-corcheas`, `r-puntillo`, `r-silencio` |
| Por qué viene la siguiente | `s-…` |
| Sesión | `x-…` |

### Bach: 54 frases
| id | texto |
|---|---|
| `p-firme` | El pulso, firme de principio a fin. |
| `p-firme2` | No soltaste el pulso ni una vez. |
| `p-sigue` | Se fue una nota, y seguiste. Eso es leer. |
| `p-recupera` | Te perdiste un momento, y volviste a entrar. Eso vale mucho. |
| `p-paro` | Hubo una parada. La próxima, sigue, aunque falte una nota. |
| `p-paros` | El pulso se soltó varias veces. Vamos con calma. |
| `p-corre` | Te estás adelantando un poquito. |
| `p-atras` | Vas un poquito detrás del pulso. |
| `n-todas` | Todas las notas, en su sitio. |
| `n-limpia` | Limpia, a la primera. |
| `n-casi` | Casi todas las notas, en su sitio. |
| `n-notas` | El ritmo, bien. Las notas piden más atención. |
| `r-ritmo` | Las notas, bien. El ritmo pide más atención. |
| `n-der` | A la derecha le costó más. |
| `n-izq` | A la izquierda le costó más. |
| `x-buena` | Buena lectura. |
| `n-c1` | El primer compás fue el más pesado. |
| `n-c2` | El segundo compás fue el más pesado. |
| `n-c3` | El tercer compás fue el más pesado. |
| `n-c4` | El cuarto compás fue el más pesado. |
| `n-c5` | El quinto compás fue el más pesado. |
| `n-c6` | El sexto compás fue el más pesado. |
| `n-c7` | El séptimo compás fue el más pesado. |
| `n-c8` | El octavo compás fue el más pesado. |
| `n-saltos` | Los saltos fueron lo más difícil. |
| `n-terceras` | Las terceras se te escaparon un poco. |
| `n-fa` | La clave de fa pide un poco más. |
| `n-sol` | La clave de sol pide un poco más. |
| `r-corcheas` | Las corcheas quedaron disparejas. |
| `r-puntillo` | El puntillo quedó corto. |
| `r-silencio` | Al silencio le faltó aire. |
| `n-alt` | Ojo con las alteraciones. |
| `s-parecida` | Otra parecida. |
| `s-melodia` | Lo mismo, con otra melodía. |
| `s-ritmo` | Ahora, otro ritmo. |
| `s-sube` | Subimos un escalón. |
| `s-sencilla` | Una más sencilla. |
| `s-izq` | Esta es para la izquierda. |
| `s-der` | Esta es para la derecha. |
| `s-dos` | Ahora, las dos manos. |
| `s-conversan` | Ahora, las manos conversan. |
| `s-terceras` | Vamos con terceras. |
| `s-fa` | Un poco más de clave de fa. |
| `s-repaso` | Esta trae algo de hace días. |
| `s-larga` | Esta es más larga. |
| `s-lento` | Un poco más despacio. |
| `s-rapido` | Un poco más rápido. |
| `x-mira` | Mira la hoja. Yo te doy la entrada. |
| `x-espero` | Te espero. |
| `x-seguimos` | Seguimos. |
| `x-hombros` | Suelta los hombros. |
| `x-nooi` | No te oí. Aquí te espero. |
| `x-fin` | Hasta aquí, por hoy. |
| `x-descansa` | Descansa. |

### Bartók: 30 frases (Mikrokosmos)
Reglas en `../maestros.md`. Preguntas antes de tocar (una o dos, nunca todas), una frase al terminar. `bk-unisono`, `bk-separan` y `bk-sigue` solo si la partitura lo cumple.

| id | texto |
|---|---|
| `bk-hola` | Buenas noches, Daniel. |
| `bk-empezar` | Volvamos a empezar. Esta vez, mirando de verdad. |
| `bk-mira` | Antes de tocar, mira. |
| `bk-repite` | ¿Dónde se repite? |
| `bk-cambia` | ¿Y dónde cambia? |
| `bk-frases` | ¿Cuántas frases ves? |
| `bk-alta` | ¿Dónde está la nota más alta? |
| `bk-descansa` | ¿En qué nota descansa? |
| `bk-dentro` | Léelo por dentro, antes de tocarlo. |
| `bk-unisono` | Las dos manos dicen lo mismo. |
| `bk-separan` | Las manos se separan. Escucha a las dos. |
| `bk-sigue` | Una mano empieza, y la otra la sigue. |
| `bk-der` | Primero, la derecha sola. |
| `bk-izq` | Primero, la izquierda sola. |
| `bk-juntas` | Ahora, juntas. |
| `bk-respira` | Respira donde termina la frase. |
| `bk-cantar` | Ya la leíste. Ahora, hazla cantar. |
| `bk-sinmirar` | Otra vez, sin mirar las manos. |
| `bk-despacio` | Más despacio. Hay mucho que oír. |
| `bk-pedazo` | Solo este pedazo. |
| `bk-leyendo` | ¿La estás leyendo, o ya te la sabes? |
| `bk-nueva` | Probemos con una que no conoces. |
| `bk-ya` | Esta ya está. Vamos a la siguiente. |
| `bk-vuelve` | Esta la dejamos descansar. Mañana vuelve. |
| `bk-dias` | Esta ya la tocaste hace días. ¿Sigue ahí? |
| `bk-bien` | Bien leída. |
| `bk-largo` | Cuida el largo de cada nota. |
| `bk-voces` | Que las dos voces pesen igual. |
| `bk-sencilla` | Sencilla no quiere decir fácil. |
| `bk-manana` | Hasta mañana, Daniel. |

## Hojas largas
- Si no cabe, se parte en dos medias páginas. Al entrar a la de abajo, la de arriba ya cambia por lo que sigue. **Lo que viene siempre está a la vista** y nada se desplaza mientras lee.
- En el comentario vuelve al pedazo que más costó.

## Probado
Con piano simulado, en 1024×600, 1366×768, 1600×900 y 1920×1080, con hojas de 4 y 32 compases (`prueba.js`). Sin probar: el sonido de oído, su teclado real y el uso de verdad.
