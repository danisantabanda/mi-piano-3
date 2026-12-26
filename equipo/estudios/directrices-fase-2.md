---
name: directrices-fase-2
description: Cómo hacer que las clases 0.2 a 0.5 y 1.3 a 1.5 (y las que sigan) parezcan de una sola mano. Leer antes de tocar o escribir una clase.
---
# Directrices de la fase 2 (Guardián del Diseño)

El método completo está en `como-se-hace-una-clase.md`; las notas de cada clase, en `progresion-musical.md` §3. Aquí va lo que no se negocia y lo que cambia de una clase a otra.

## 1. Lo que tienen todas
1. **Primero tocan y luego entienden.** Antes de 45 segundos el niño ya tocó. Una nota se toca varias clases antes de tener nombre.
2. **Arco fijo, contenido nuevo:** saludo y dos teclas · en frío, lo que ya sabe · Las cinco velas · lo nuevo · juego de oído · leer (1.x) o eco (0.x) · hora del lápiz · la música · cierre con una tecla.
3. **Una sola cosa nueva por clase**, dicha con palabras; lo demás se explora sin exigirlo.
4. **Una identidad por clase:** lugar, luz y pad propios. 0.2 jardín · 0.3 estación · 0.4 salita de noche · 0.5 jardín y casitas · 1.3 luna · 1.4 salón de día · 1.5 galería: una puerta por casa de DO, y detrás de cada una, una música que ya conocen.
5. **La clase espera al niño.** Sin una tecla no avanza. Con Tic se repite dos veces como mucho.
6. **Azul se toca, dorado está sonando.** La pluma azul es suave y el tambor rojo es fuerte solo en la 0.4: van en un círculo, nunca en las teclas.
7. **Mientras toca, nada se mueve:** solo las teclas y la nota de la partitura. Los personajes reaccionan al terminar.
8. **Una celebración**, al final, y solo si tocó.
9. **La música es real**, con edición a la vista, y una canción nunca se corta. La IA no compone.

## 2. Las cinco velas (el calentamiento)
Es la rutina de La Academia: cada dedo enciende su vela y al final se soplan. Dura menos de un minuto. Crece así:
- **Preludios, sin números:** tres dedos y turnos (0.3) · cinco dedos, cada mano (0.4) · cinco dedos que pasan de una mano a la otra (0.5).
- **Desde la 1.3, con números:** derecha, izquierda, se turnan, arriba, más rápido, y luego sin parar con Tic · pegaditas (1.4) · en tres casas (1.5).

Reglas de Daniel (25-dic, al revisar la 1.3), para todas las clases:
- Las velas se apagan y se vuelven a encender en cada cambio de octava o de mano (`V.mueve` ya lo hace).
- Hasta la tercera clase, patrones de tres notas vecinas con luz (`I-pasitos`); los saltos en una frase larga son difíciles.
- «Una mano sube, y la otra baja»: en la muestra, una pausa entre las dos (`respiro:[4,1.5]` en `E.eco`).
- Antes de una lectura en frío se presenta la primera nota: `E.presenta(n)` enciende la nota y su tecla y dice cuál es.
- Al leer, los números de dedo van en el teclado (`M.numeros`); el pentagrama queda limpio.
- El cierre deja misterio: no se dice qué canción viene.
- El silencio con el puño le encantó: se conserva.

Reglas de Daniel (25-dic, al revisar la 0.2), para todos los Preludios:
- Que el niño toque más antes de la hora del lápiz: ejercicios de tres notas (DO RE DO, DO RE MI, MI RE DO) en el medio, arriba y abajo (`F-detres`, `F-igualarriba`, `F-yabajo`).
- Más participación dentro de la obra, no solo los finales.
- Todo pulso nuevo empieza despacio (60 por minuto) y luego un poquito más rápido (`F-poquito`).
- Un poquito de música mientras llega un personaje: un pedazo real de la obra del día, pasito.
- En la hoja se colorea con el color de las notas que se usan, con un puntito de muestra.

Los comentarios de Daniel viven en el Cuaderno de comentarios (https://claude.ai/artifact/BmmAnNvxWsUZSNk4byy7f1, fuente en charlas/comentarios/): colección `notas`, un documento por comentario con leccion, capitulo, ronda y texto. Al atenderlo se le escribe `respuesta`. Si un capítulo cambia de número, se mueven sus notas y se vuelve a armar la tira de fotos (`tira.py`).

## 3. Voces, para cualquier niño
- Se recorta y se reúsa antes de grabar. Catálogo: `charlas/mi-piano/textos.json`; la letra inicial dice de quién es (F, J, L y N, Tic; el resto, Bach; mz, Mozart).
- Genérico en masculino plural. Nunca el nombre dentro de una instrucción: solo en `hola-`, `bravo-` y `pronto-`.
- El nombre escrito sale de `E.nombre()`. Nada de «David» ni «Sarah» en títulos, ejercicios o archivos.
- Preludio = Tic. Bach, desde la 1.1.

## 4. El niño que va más lento
Un niño que tarda necesita entre 1,8 y 2,4 veces más tiempo. `E.tarde(minuto)` salta vueltas de refuerzo cuando la clase va larga. **Nunca** salta lo que toca solo, la canción ni el cierre.

## 5. De quién es cada cosa
- `charlas/mi-piano/` lo edita solo Diseño. Quien vea algo, lo dice en este hilo.
- Pedagogía: matriz y repertorio. Cerebro: orden, propuesta para más niños, decisiones. Juego: registro y panel. Constructor: medidor y prueba de protección.
- Una observación de Daniel sobre una clase se revisa en todas el mismo día.

## 6. Los cuatro estados
| Estado | Qué quiere decir |
|---|---|
| En producción | Se está escribiendo o armando |
| Revisada por Guardián | Pasó la lista de abajo |
| Disponible para Daniel | Está en la dirección de pruebas y él ya lo sabe |
| Aprobada por Daniel | Él lo dijo. Se guarda con `proteger/probar.js --guardar --solo` |

## 7. Antes de mostrarla
1. Recorrida entera en «Solo mirar», mirando las capturas de cada momento.
2. Tres niños simulados (`medidor/medir.js`): acierta, se equivoca y tarda. Los tres terminan.
3. Un niño que no toca: la clase lo espera.
4. Prueba de protección: las aprobadas siguen iguales.
5. Hoja de lápiz vista en pantalla y en `imprimir.html`.
6. Decirle a Daniel qué no pudimos oír: voces, efectos y acompañamiento son de su oído.

## 8. Repertorio que descansa y vuelve
Estrellita: 1.1, 1.2, **descansa en la 1.3**, vuelve por turnos en la 1.4 y descansa en la 1.5. Luna: 1.3, descansa en la 1.4, vuelve con la izquierda en la 1.5. Diabelli: finales (0.3), completo hasta el c. 8 (0.5), c. 1–16 (1.4), completo (1.5). Haydn: 0.4 y 0.5. Himno: 1.5. Una pieza solo vuelve si trae algo que antes no podía hacer.

## De la revisión de la 0.3 (Daniel, 25-dic)
- **Toda tecla que se pide se ve azul, también las negras.** El estilo solo existía para las blancas; ya está en `motor.css`. Antes de entregar, mirar una captura con la tecla pedida encendida.
- Si el niño toca lo correcto en otra octava, no se queda en silencio: Tic le dice «Es más abajo» o «Es más arriba» (`E.grupo` con `avisa`).
- Un concepto nuevo se presenta en este orden: se ve encendido, Tic lo toca, el niño lo toca, y luego lo busca en otro lugar.
- El pulso empieza despacio (unas 70 por minuto) y luego sube.
- Si la pantalla cuenta algo (un tren, un semáforo), se mueve con lo que toca el niño y termina en un final que se entiende: «¡Llegamos!».
- La lección tiene una historia pequeña de principio a fin (el tren perdió sus vagones y trae una música).
- La obra se nombra en voz y el niño la toca por pedazos y después completa.

## De la segunda vuelta de la 0.2 y de la 0.4 (Daniel, 25-dic)
- **El teclado azul siempre escucha.** Los ejercicios abren con `M.oirYa`: la nota tocada mientras la voz termina de hablar cuenta. El marco azul se apaga apenas se completa, no un segundo después. Una nota MIDI repetida sin soltar también suena y cuenta.
- **Tic canta** DO RE MI con el piano (`canta:'tic'` en `E.eco`, `E.ticCanta` en `alTocar`; notas `ti-60`…`ti-72`, hechas con `canta-tic.py`) e invita al niño a cantar.
- **Suave de verdad:** `S.fino=true` usa la grabación pasito del mismo piano (`piano-suave/`, Salamander, capa 4). Con piano MIDI pasa siempre que se toca suave.
- La obra va con partitura (`E.partitura({w,h,x,y})`), acompañada, comentada, y el niño hace siempre la misma parte, que se practica antes.
- Ningún silencio del niño de más de 45 segundos: lo mide el simulador («avisos»).
- Un fondo musical muy suave acompaña los ejercicios.
- **Acercamientos a Tic** (0.3 y 0.5): cuando saluda, cuenta un secreto o celebra, grande y sin teclado; el letrero baja (`cerca()` y `alto()` en `c-0-5.js`).
- Si la obra la empieza el maestro, la orden es «Yo empiezo. Escucha, y espera tu turno» (`F-espera`), nunca «Sigue la luz».
- Toda obra lleva partitura, también en los Preludios.

## De la 1.4 (Daniel, 25-dic)
- **Toda clase lleva una historia que engancha**, al comienzo, y vuelve en el centro y en el cierre. En la 1.4, los cinco hermanos de la mano: tres ya tienen su canción y los dos pequeños, no (`a/hermanos-1…4.webp`, mismo encuadre, solo cambian las caras).
- Una obra nueva se aprende **por pedacitos de cuatro notas**: el maestro toca, el niño repite, se juntan, y al final completa. Con luz y número de dedo.
- Lectura: patrones por pasos, a 70 por minuto o menos, y cada uno tres veces (eco y dos lecturas).
- Los silencios largos no se practican dentro de una canción que ya conocen: esa va de corrido.
- Lo que va dentro de una página nunca toca el marco.

## De la 1.5 (Daniel, 25-dic)
- **El calentamiento empieza respirando:** `E.postura([['respira','p05'],['espalda','espalda'],['mano','mano']])` (con Tic, `F-respira`). La burbuja crece al tomar aire y se achica al soltarlo, dos veces.
- **La clase no sigue si salió mal o no se hizo:** toda clase nueva lleva `firme:true`. La nota equivocada no avanza y se enciende la correcta; con Tic cuentan solo las notas correctas y, si no salió la mitad en dos intentos, se toca sin pulso y con luz. Desde el 26-dic lo tienen todas, también las aprobadas; la 1.1 espera con su propio motor.
- **El letrero nunca tapa una cara:** lo resuelve el motor (`aparta`). El medidor avisa «LETRERO SOBRE UNA CARA».
- Antes de tocar con Tic: quién es, qué se oye, qué se enciende y cuándo se empieza; el maestro lo muestra una vez con el pulso.
- Todo repaso lleva ayuda y partitura. La mano izquierda se escribe en clave de sol con un 8 debajo (`octava:true` en la obra).
- El nombre de Beethoven se graba escribiendo «Lúdvig fan Bétoven»; en pantalla, «Ludwig van Beethoven».
- La carta con sello (`a/carta.webp`, id 2026-12-26-carta-himno-1c2651d8) y toda la 1.5 con el Himno están en `charlas/mi-piano/guardado/himno-clase-1-5.js`, para cuando vuelva.
