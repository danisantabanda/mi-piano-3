# Preludios de David: lo que pide la app y las guías por rehacer (15-dic-2026)
Sale de `estudios/preludio-v2.md` y `guion/preludio-1.md`…`8.md`. Reemplaza al Preludio único de `guion/clase-1.md` §3 (ese queda solo de referencia).

## Lo que pide la app (modos de juego nuevos)
1. **Zonas de registro** como respuesta válida: osito < MIDI 48 ≤ medio < 72 ≤ pajarito (calibrables). Ecos de zona de 1–3 sonidos; el animal aparece después de la respuesta (P1–P4).
2. **Grupos de negras:** reconocer «dos negras juntas» (las dos de un grupo de 2 en ≤1 s) y «tres negras juntas» (≤2 s); «¿dos o tres?» por cantidad (P1, P2, calentamientos).
3. **Buscar en todo el teclado:** «todos los DO de abajo arriba / de arriba abajo», cada uno queda dorado (P2); «las negras guiñan: toca su DO» en ≤4 s (P2).
4. **Ecos por dirección y distancia:** 3 sonidos que bajan o suben (cada salto ≥5 semitonos, P1); «¿salto o pasito?» (salto ≥5, pasito ≤2 semitonos, P7).
5. **Tambor de dos manos:** alternar dos teclas a pulso con Tic (±25 %), con cambios de tempo sin aviso (P3).
6. **Estatua / puño:** Tic se calla N pulsos; éxito = 0 notas (P3–P6); también «puño en la parte B» de Estrellita.
7. **Corto y largo:** punto (soltar en <0,5 s) y barra que se llena (≥70 % de lo pedido); en Estrellita, la blanca de c. 8 y 24 ≥1,17 s a 72 (P4 en adelante).
8. **Pluma y tambor:** suave < 55, fuerte 80–115, > 115 = aporreo amable; «la fuerza que baja» (cada nota menor que la anterior) (P6). Calibración por piano.
9. **Estrellita por trozos:** toques de final de frase (c. 4, 8, 12, 16, 20, 24) con tecla o zona y ventana −0,5/+1,5 s; RE RE DO en c. 7–8 y 23–24; dúo por compases con Mozart (David c. 1–4, 7–8, 17–20, 23–24); parte B en trozos (P1–P8). Usa `partituras/transcripciones/mozart-k265-tema.json`.
10. **Mozart escondido:** en P1–P6 el piano de la sala toca solo (sin personaje); en P7 aparece («¡era yo!», m-p7-001), presentación partida por toques.
11. **Concierto del Preludio 8:** sala con velas, público (Bach, Mozart, Tic), aplauso único, grabación MIDI en «oír mi página» y en el panel de papá.
12. **Carpeta de hojitas:** en cada cierre Bach dibuja la hojita del día y la guarda; en la L1 las 8 pasan al cuaderno nuevo (escena del libro).
13. **Contador y panel:** «Preludio 1…8» (sin «lección»); pase por Preludio; un pase abre el siguiente; P8 abre la L1. Manos en teclas medidas por momento.
14. **Modo «menos letras» para David en la L1:** los 11 recortes de `preludio-v2.md` (consignas → teclas de color; p/f → pluma/tambor; «ECO», «TÚ», «TOCA ESTAS» → dibujos; resultados en estrellas).
15. **Banco de voces:** generar b-gen-b139 a b-gen-b144 (abajo) y las voces bpN-NNN de cada guion (73 en total: 72 de Bach + m-p7-001).

### Frases nuevas propuestas para el banco (sirven a los 8 Preludios y a las lecciones)
| id | Texto |
|---|---|
| b-gen-b139 | Abajo, como un osito. |
| b-gen-b140 | Arriba, como un pajarito. |
| b-gen-b141 | Toca tres negras juntas. |
| b-gen-b142 | ¿Osito o pajarito? Escucha y toca igual. |
| b-gen-b143 | Cuando Tic se calla, puño. |
| b-gen-b144 | Largo, largo… hasta que la barra se llene. |

## Guías por rehacer (`clase/guia/hojas.js`; solo lápiz y colores; ≤5 palabras; un bloque «Repaso»; un renglón)
| Hoja | Hoy (bloques) | Nueva: (1) · (2) Repaso · (3) renglón |
|---|---|---|
| `david-preludio` | estrellas en DO, DO/RE, palmas | Une cada animal · Colorea la mano redonda · Pinta el punto de arriba |
| `david-preludio-2` | tres dedos DO RE MI, estrellas, puntos | Colorea cada DO · Une cada animal · Colorea las tres estrellas |
| `david-preludio-3` | corto/largo, huellas, puntos | Colorea los ocho corazones · Colorea cada DO · Rodea el puño |
| `david-preludio-4` | arriba/abajo, graves/agudos, flecha | Une sonido y camino · Colorea los ocho corazones · Traza la barra larga |
| `david-preludio-5` | el puño, silencio | Colorea RE entre negras · Une sonido y camino · Colorea DO y RE |
| `david-preludio-6` | cinco dedos, cinco teclas | Colorea la pluma suave · Colorea RE entre negras · Rodea los puntos chiquitos |
| `david-preludio-7` | pasito y salto | Traza el salto grande · Colorea la pluma suave · Une los puntos |
| `david-preludio-8` | portada, firma de la mano, estrella en DO | Colorea la estrella grande · Traza el salto grande · Colorea la escalera |
Dibujos nuevos para Diseño: osito, pajarito, corazones del pulso, puño, punto y barra (corto/largo), pluma y tambor, saltamontes, escalera, carpeta de cuero con hojitas. Se pueden reusar de `hojas.js`: `teclado`, `dRen`, `corLar`, `puno`, `tecladoArcos`, `estrella`, `mano`.
