# Diseño · megaprueba de calidad (main ce89bc8, 11-dic)

Fuente: niño simulado (pruebas/clase-nino.js a,b,c a 1280×800: 0 errores, 0 choques) + capturas de portada vertical y panel ?demo=1. Capturas en /tmp/capM del hilo de diseño (se pierden): repetir con el mismo script.

## (a) Defectos visuales: pantalla → qué hacer
1. **Portada (todas):** el primer cuadro sale NEGRO unos segundos (a-00, b-00). → Pintar `portada-fondo.webp` como fondo CSS del contenedor desde el HTML (no esperar al JS), con fundido de entrada de 400 ms.
2. **Portada:** el teclado tapa a Bach por debajo de las rodillas y a los niños por debajo del banco. → Subir las capas: la base de niños y Bach a ~8 px por ENCIMA del borde superior del teclado (calcular con getBoundingClientRect del teclado), escalar a 72 % del alto libre. «Toca la pantalla una vez…» va dentro de una píldora encima del teclado, no sobre las teclas.
3. **Vertical (800×1280):** todo queda en una franja de 16:10 con barras oscuras arriba y abajo. → En vertical: fondo `cover` a pantalla completa; logo arriba (ancho 80 %); Bach y los niños juntos en el centro (niños a la izq., Bach a la der., 45 % del alto); teclado abajo a todo el ancho, 18 % del alto. En la clase, el escenario sube y el teclado baja; la partitura usa el 90 % del ancho.
4. **Postura (a-01, b-01, c-01):** Bach sostiene una esfera semitransparente («burbuja») que parece un fantasma, y en c-01 el niño se ve semitransparente sobre el fondo. → Quitar la esfera (la mano de Bach ya hace la forma) y ningún personaje con opacidad < 1 salvo durante un fundido de ≤ 300 ms.
5. **Repaso de Sarah (a-02):** Tic aparece como fantasma semitransparente detrás de Bach. → Tic entra volando entero o no aparece; nada al 30–60 % de opacidad quieto.
6. **Elegir niño, día siguiente (c-00):** la portada del logo y el retrato de Sarah se ven encimados a la postura (fundido doble). → Fundido en dos tiempos: sale la pantalla anterior a 0 y LUEGO entra la nueva (nunca dos escenas a la vez > 150 ms).
7. **Aplauso (a/b/c-aplauso):** no se ve a nadie aplaudiendo; queda la pantalla de retratos medio transparente con Sarah de cuerpo entero encima. → Ver (b) premio final; quitar el cruce con «Quién toca hoy».
8. **Cierre (a-09, b-09, c-09):** b-09 vacío (sala de noche sin tarjeta); en a-09/c-09 la tarjeta tiene botones de borrador («Repetir esta lección», «La lección 2 llega pronto») y Tic queda fantasma detrás (c-09). → Reemplazar por el premio final (b). Los botones van al panel de papá, no a la clase.
9. **Ya hizo (a-10, b-10, c-10):** la tarjeta tapa los retratos; Bach chiquito a la izquierda. → Tarjeta al 46 % del ancho a la derecha, Bach de cuerpo entero a la izquierda al 60 % del alto, y el sello JSB de hoy estampado en la tarjeta.
10. **Dúo con Mozart (a-08, c-08):** Mozart no aparece (solo el niño pequeño abajo a la izquierda). → Mozart entra al lado derecho (como Bach, 55 % del alto) al empezar y saluda con la venia; sale al terminar. El niño de la clase a la izquierda a la misma escala (hoy está al 25 %).
11. **Partitura (dúo):** la etiqueta «Mozart · 12 variaciones K. 265 · tema» en cursiva de ~13 px. → mínimo 16 px. Las bolitas de color sobre las notas verdes de Estrellita en tres capas están bien.
12. **Tic:** ya sin péndulo doble. Bien.
13. **Hoja de la guía:** bien (3 bloques, cara a color, bolitas azules).

## (b) Premio final (reemplaza el cierre actual) · ~9 s, se salta con cualquier tecla tras 3 s
Escena: sala de noche con velas (sala-velas.webp).
- t=0: entra la tarjeta de la lección (pergamino, 46 % ancho, derecha) con lo aprendido, como hoy, SIN botones.
- t=0,6 s: **sello JSB animado**: cae desde arriba sobre la esquina inferior derecha de la tarjeta (escala 1,6→1 con rebote, 350 ms, ease-out-back), sonido `sello-pagina`, una onda de lacre (círculo carmesí que se expande al 140 % y se desvanece en 400 ms).
- t=1,0 s: **estrellas**: 7 estrellitas doradas (#e8b33c, 18–28 px, SVG de 5 puntas) salen del sello en abanico hacia arriba, giran 90° y se desvanecen en 1,4 s; luego quedan 3 estrellas quietas bajo el título (el puntaje: 3 si todo dominado, 2 si casi, 1 si practicó).
- t=1,4 s: **aplauso de los personajes**: a la izquierda, en fila sobre el piso (base común a 92 % del alto): Bach (60 % del alto), Tic flotando (30 %), Mozart (55 %). Usar los cuadros de las hojas: Bach 4-oficio o 2-brazos «celebra», Mozart 4-oficio «aplaude», Tic 4-oficio «aplaude». Alternar cada 220 ms entre manos juntas y abiertas (2 cuadros) durante 2,4 s; Tic además sube y baja 6 px. Sonido de aplauso suave (sfx), voz de Bach con su frase de cierre.
- t=3,8 s: **regalo visual**: en la tarjeta aparece la **página del cuaderno** de hoy en miniatura (la que se ve en «ya hizo») con la pluma que escribe el nombre del niño y la fecha (Cormorant cursiva), y una cinta dorada que se anuda (path SVG que se dibuja en 600 ms).
- t=6 s: el niño de la clase entra por la derecha y hace la **venia con guiño** (cuadros de la hoja 4).
- t=9 s: fundido a la vela (como hoy).
- Reglas: nada semitransparente quieto; todos con sombra de contacto; 60 fps (transform/opacity solamente).

### Respiración (todos los personajes en reposo)
- Animar SOLO la mitad superior: `transform-origin: 50% 100%` en el contenedor del personaje y `scaleY` del 1,000 → 1,012 y `scaleX` 1,000 → 0,996 (el pecho sube un poco), ciclo de 3,6 s (ease-in-out, alternate). Desfasar cada personaje (Bach 0 s, Mozart 1,1 s, niño 2,3 s) para que no respiren igual.
- Tic no respira: flota ±4 px en Y cada 2,4 s y sus llamitas titilan (opacidad .7↔1 cada 180 ms).
- Pausar la respiración mientras habla (la boca ya anima) y mientras aplaude.
- Con `prefers-reduced-motion`: sin respiración.

## (c) Panel de papá sin scroll (1280×800; en vertical se apilan las dos páginas)
Dos páginas con pestañas arriba: **«Esta semana»** (por defecto) y **«Ajustes»**. Cada página cabe en 1280×800 sin scroll.

Página 1 «Esta semana» (rejilla de 12 columnas, margen 28 px, separación 18 px):
- Fila 1 (alto 64): sello JSB + «Panel de papá» (Cormorant 40) a la izq.; a la der. una tira de estado de 3 chips (Hoy · Piano · Sonido) en una sola línea de 15 px; botones «Ver la guía» y «Volver».
- Fila 2 (alto ~600): dos tarjetas lado a lado (6 col. cada una), una por niño. En cada tarjeta:
  - cabecera (alto 64): cara a color (56 px) + nombre (Cormorant 32) + «Lección 1 · unidad 1» + anillo de avance (56 px) a la der.
  - 3 cifras grandes en fila (alto 72): minutos esta semana (y +/− vs. la anterior), días seguidos, lecciones completas. Número en Andika 34 bold, etiqueta 14.
  - gráfica de minutos 14 días (alto 170), barras redondeadas, hoy en oro, promedio punteado.
  - «Última clase» en 4 líneas como máximo: un mini-gráfico de aciertos en barras horizontales de 8 px (solo los 4 ejercicios más flojos, con «oír cómo lo tocó») y una línea «Ayudas: Bach 2 · Tic 1 · aporreos 0».
  - un enlace «Ver detalle» abre un panel lateral (no estira la página) con todo el detalle y la gráfica de ayudas.
- Créditos: se mudan a Ajustes.

Página 2 «Ajustes»: dos columnas.
- Izquierda: «Sonido del piano» (las dos opciones como tarjetas seleccionables), «Probar el sonido», estado MIDI en una línea.
- Derecha: «Herramientas» (Medir teclado, Teclado en pantalla, Simular día siguiente, Probar lecciones ×3) en rejilla de 2×3 de botones de 48 px; debajo «Borrar progreso» en carmesí con confirmación; al pie «Créditos» plegable.
