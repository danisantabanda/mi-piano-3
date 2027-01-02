---
name: componentes-de-clase
description: Piezas para armar una clase (motor, ejercicios, registro, hojas) y cómo se usa cada una
---
# Componentes de clase

Carpeta `charlas/mi-piano/`. Una clase es **un archivo**, `c-<clase>.js`, con una lista de momentos. `armar.py` hace el resto.

| Archivo | Qué es |
|---|---|
| `motor.js`, `motor.css` | `M`: escenario, cámara, personajes, voz, piano, pad, esperas, teclado |
| `ejercicios.js` | `E`: los ejercicios y la notación |
| `registro.js` | `Registro`: qué tocó y qué logró cada niño |
| `hojas.js` | `Hojas['0.1'](nombre)`: hojas A4 en SVG |
| `panel.js`, `panel.css` | Ventana de papá: lo tocado y las lecciones, sin deslizar |
| `inicio.js` | Entrada, cuaderno de páginas, costura, vuelta al menú |
| `app.js` | Une todo: piano MIDI, barra de revisión, panel de papá, y las diez escenas de la 1.1 |
| `textos.json`, `voces/` | Lo que dice cada voz y su audio |
| `armar.py` | Copia dibujos, iguala voces, hace un paquete de sonido por clase y revisa que no falte nada |

## La clase más corta posible
```js
(()=>{const {fondo,gente,teclas,dice,dorm}=M;
const moms=[
 ['Hola',async()=>{fondo('dia-blur',.9);gente({b:{x:470,s:.74,y:800}},.9);teclas(true,'grande');await dorm(.6);
   await dice('G-unatecla',0);await E.libres(2,{ej:'saludo'})}],
 ['Eco',async()=>{await dice('mismo',.1);await E.eco([[60,1],[62,1],[64,2]],{ej:'eco-1',largo:true})}]];
CLASES['1.3']={id:'1.3',reg:'u01-l003',tit:'El silencio',packs:['base','1-3'],fotos:['dia-blur'],gente:['b'],moms}})();
```
Para verla en la app: agrega el `<script>` en `index.html`, la clase en `LISTAS`, `REG` y `FOTO` de `inicio.js`, y el botón en `app.js`. `armar.py` encuentra solo los sonidos escritos entre comillas simples; los nombres armados (`n2('hola')`) van en `SIEMPRE`.

Cada momento debe poder **empezar solo** (la barra salta a él): pone su fondo, su gente y su teclado. Recibe `true` cuando se llegó saltando.

## Ejercicios (`E`)
La orden se dice **antes**, con `dice`. Todos ayudan, cancelan y registran solos. Una frase es `[[tecla, negras], …]`.

| Componente | Para qué | Opciones útiles |
|---|---|---|
| `libres(n,{ej})` | n teclas cualesquiera | `cada(i,tecla,t)` |
| `eco(frase,{ej})` | Bach toca, el niño repite; dos intentos | `T` s por negra, `v` fuerza, `luz`, `largo` (hay que sostener), `muestra:false`, `marca` |
| `sigue(frase,{ej})` | Tocar en orden, sin prisa | `luz`: todas, primera, no · `guia`: tecla, voz, partitura · `ayuda:[s,s]` |
| `comprueba(frase,{ej,hab,marca})` | Leer a primera vista, sin muestra. Si no sale: más lento con luz, y la lee otra vez | máximo dos por clase; es lo único que cuenta como «leída sola» (`vista:1`) |
| `imita({ej})` | El niño inventa y Bach lo copia | |
| `ticSigue(n,{ej})` | Tic aprende el paso del niño y lo devuelve en segundos | |
| `pulso(n,per,{ej})` | Tocar con Tic; guarda el desfase | `seq`, `luz` |
| `sosten(tecla,seg,{ej})` | Nota larga; la tecla se llena de luz | `barra:false` para medir de verdad, `alSonar`, `alSoltar` |
| `fraseTic(frase,per,{ej})` | Frase corta con el pulso que no espera | `luz`, `marca` |
| `cancion(i0,i1,{ej})` | Estrellita K. 265: la mano izquierda sigue al niño | `luz`, `dura`, `tipo:'duo'` |
| `aTempo(per,{ej})` | La misma, con Tic | `dura` |
| `trozo(i0,i1,per)` | El maestro toca un pedazo | |
| `postura([['espalda',voz],['mano',voz]])` | El medallón | |
| `lapiz(svg,[[voz,[x,y,zoom]]])` y `avisa()` | Hora del lápiz | |
| `velas(dedos,{numeros})` | Las cinco velas. Devuelve `mueve`, `apaga`, `sopla` | `numeros:false` en los Preludios |
| `zona('a'/'b',n,{ej})` | Tocar arriba o abajo | `luz`, `guia`, `cada` |
| `grupo(2/3,{ej})` | Trenes de teclas negras, en cualquier orden | `de:[teclas]`, `luz`, `cada` |
| `fuerza('s'/'f',n,{ej})` | Tocar suave o fuerte; con MIDI mide, sin MIDI acepta | `signo`, `cada` |
| `signo()` | La pluma y el tambor. `pon`, `golpe`, `quita` | |
| `busca('DO',{ej})` | Encontrar una nota en cualquier casa | `menos` (la que acaba de tocar), `al` |
| `casitas()` | Una casita sobre cada tecla. `pon`, `toca`, `quita` | `w` |
| `estatua([n,n],{ej})` | Toca libre y se queda quieto | `puno`, `quieto`, `alCallar`, `alVolver` |
| `turnos([[i,j]],{ej})` | Una obra a turnos; el maestro espera las notas del niño | `alCompas`, `min`, `max` |
| `tren()`, `semaforo()`, `sanson()` | Lo que vive en el escenario de los Preludios | |
| `obra(OBRAS.x)` | Cambia la obra de `cancion`, `aTempo`, `trozo` y `turnos`. Sin nada, Estrellita | partituras de hasta 3 páginas; `[nota,negra,dura,fuerza]` en el acompañamiento |
| `aTempo(...,{maestro,descansa})` | Por turnos con el maestro; el niño descansa con el puño | |
| `tarde(min)` | Verdadero si la clase va larga: se saltan refuerzos | nunca lo que toca solo, la canción ni el cierre |
| `nombre()` | El nombre escrito del niño, desde un solo lugar | |
| `frase`, `tarjetas`, `partitura` | Papeles en pantalla | `sinPapel()` para quitarlos |

**¿Prueba o práctica?** Para que una nota cuente como «sola» usa `luz:'no'` y `guia:'voz'` o `'partitura'`, sin muestra justo antes. Con partitura, además, `vista:1` (lo pone `comprueba`): una canción que ya oyó cuenta como repetida, no como leída.

**Si no sale** (`firme:true` en la clase, ya incluido en `sigue`, `eco` y `cancion`): a la segunda se enciende la tecla; a la tercera y a la sexta la toca el maestro; si pasan 12 segundos y nueve intentos, la tocan juntos y la clase sigue. En `eco`, la segunda vuelta va un 25 % más lenta y, si sigue costando, la frase se parte en dos.

## Escenario (`M`)
- `fondo(k,d)` · `cam(x,y,zoom,d)` · `plano(k,{de,a,d})` y `sinPlano()` para cine.
- `gente({b:{x,y,s,pose}},d)`: b Bach, m Mozart, s Sarah, d David. **Quien no se nombra se va.** El pie va en `y`.
- `volar(x,y,tamaño,d)` mueve a Tic; `K.pose='celebra'`.
- `teclas(false|true,'medio'|'grande')`, `rango(60,84)`, `brilla(tecla)`, `turno('maestro'|'nino')`.
- Clase llevada por Tic: `S.tic=true` en `limpia()` (la ayuda hablada pasa a su voz), `K.casa=[x,y,z]` (donde espera quieto) y `S.salta=true` (salta a cada tecla que toca el maestro).
- `dice(clave,pausa)`: voz, boca y globo. Prefijo `F-` = Tic, `mz-` = Mozart, lo demás = Bach.
- `padEntra('pad-vela',.1)`, `padSale(2)`, `son(clave,canal)`, `toca(tecla,cuándo,dura)`.
- `await dorm(s)`, `hasta(t)`, `cuando(f,tope)`: **nunca `setTimeout`** dentro de un momento.
- `S.organo=true` cambia el piano por el órgano.

## Registro
Formato único: `equipo/estudios/registro-de-notas.md`. Vive en el aparato (`mi-piano-registro-v1`). Los componentes ya lo llenan; a mano: `const f=M.abreFila({ej,tipo,hab,guia})`, `f.nota(pedida,tocada,{luz})`, `M.cierraFila()`.
- `Registro.clase(niño,'u01-l002')`: tocadas, bien a la primera, solas, eco, con luz, cadena más larga y nuevas.
- `Registro.perfil(niño)`: por nota, si está lograda o dominada, y `aReforzar`, lo que la clase siguiente debe repasar.
- No se guarda lo de «Solo mirar» ni lo que se juega saltando desde la barra.

## Pendiente
- El constructor lleva estas piezas al motor real (`clase/src/`) y al editor. Aquí son la referencia que funciona.
- La 1.1 sigue en sus diez escenas; `armar.py` le agrega el registro desde afuera.
- `E.cancion`, `E.aTempo` y `E.trozo` tienen fija la Estrellita. Con la segunda obra, pásales la partitura por parámetro.

## Desde la 1.6 (25-dic): piezas listas para armar una clase
Ejemplos: `charlas/mi-piano/c-1-7.js` a `c-1-10.js`.
- **`E.comun`**: posiciones, dedos y atajos. `lugar(fondo)` pone a Bach detrás del teclado (o en `x:170` si hay papel); `solos(fondo)` deja la escena sin nadie; `papelDe(obra)` abre su partitura.
- **`E.leer(L)`**: muestra y luego solo, con números. **`E.vista(L)`**: sin haberlo oído. **`E.leerTic(L)`**: las mismas, a tempo.
- **`E.pregunta(P,R)`**: el maestro pregunta y el niño contesta; luego al revés. **`E.deOido(s)`**: suena sin encender teclas.
- **`E.nombres(lista)`**: dice la nota y el niño la busca, sin luz. **`E.velas(dedos)`**: `.mueve`, `.apaga`, `.sopla`.
- **`E.porLaLuz(x,y,lugar)`**: cambio de lugar entrando por una luz. **`E.lucero`**: una estrella que crece. **`E.cuadernoFin`**: el cuaderno se escribe y se cierra. **`E.aplauso`**: solo si tocó.
- **`E.cancion(…,{ayuda:[4,7]})`**: sin luz; la ayuda llega a los 4 s y crece a los 7 s.
- **Sonidos**: `S.timbre='marimba'` o `'cajita'`, y volver a `null`. Sorpresas: `M.golpes3`, `M.resorte`, `mz-risa`. Una o dos por clase, nunca mientras el niño toca.

## Cierre amable a los 20 minutos (Daniel, 25-dic)
Pasados 20 min la clase termina entre dos momentos, nunca en medio de una canción: celebra, cierra el cuaderno y la próxima vez empieza la misma. A la tercera vez sigue a la siguiente (regla de repetir una o dos veces). En el código: `M.TOPE`, `CLASES.amable`, `Inicio.corta`. Lo opcional va en `if(!E.tarde(min))`. **Cuidado:** al que va tarde no se le deja la vuelta con Tic, porque si falla se repite y alarga la clase.

