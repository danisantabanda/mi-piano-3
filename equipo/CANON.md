# CANON de Mi Piano · «El cuaderno de Bach» · v2.0 (19-dic-2026)

Es la ley del equipo. Lo leen el Cerebro y los tres guardianes antes de pensar. Si algo de aquí cambia, lo cambia el Cerebro con el visto bueno de Daniel, y se reemplaza (no se apila).
Mapa del repo: `../MAPA.md`. Lo que se va decidiendo ahora: `DECISIONES.md`. Lo estudiado: `estudios/BIBLIOTECA.md`.

## 0. El norte (Daniel, 7-dic, «empecemos de cero»)
**Músicos excelentes que aman la música y la disfrutan.** Toda idea pasa por tres preguntas: ¿aprenden más? ¿aman más la música? ¿los distrae del piano? Hermoso y divertido, pero al servicio de la música. Se usa **sentados al piano**, no para explorar: **cada jornada con la app es una clase** (repaso, enseñanza, guía para llenar, práctica dirigida). Propuesta desde cero: https://claude.ai/artifact/RvAQTZmfesb2RhitN8XrSh Daniel aceptó la propuesta (ver DECISIONES.md); lo que choque abajo con esto queda superado.
**La música:** real, bella y escrita por personas; sus profesores son Bach, Mozart, Beethoven y los grandes; también himnos, música colombiana y folclor, siempre con belleza. **La IA nunca compone lo que tocan.** Partituras reales (IMSLP), transcritas y verificadas a oído.

## 1. Para qué existe
Que Sarah (6) y David (4) sean **pequeños músicos completos**: tocar, cantar, leer, acompañar e inventar. Meta visible: Sarah en el equipo de alabanza de la iglesia a los 9. David va por el mismo camino, a su paso, sin techo.
La app enseña y hace practicar de martes a jueves (15 min de piano puro para los dos, más una pizca extra para las guías; el reloj de la lección cuenta el piano y no corre mientras escriben en la hoja; luego juego libre). El viernes Daniel da la clase. Hay guías impresas.

## 2. Principios de Daniel (no se negocian sin él)
1. **Aprendizaje sólido primero.** Daniel cede gráficos o juego antes que pedagogía. Disciplina + juego: aporrear no avanza, pero el error es amable.
2. **Sonido antes que símbolo.** Sílabas: negra «tan», 2 corcheas «taca», blanca «taaan», redonda «taaaaan». DO RE MI fijo. Cuenta «un, dos, tres, cuá».
3. **Escalera de lo nuevo:** el juego espera → a tu ritmo → a tempo; demostración a los 3 fallos, toca con él a los 5. Pulso siempre audible y visible (Tic).
4. **Repetición con variación:** nunca más de 3 iguales seguidas; cada repetición cambia una cosa y se nota.
5. **Todo lindo.** Nada sale feo ni a medias a los niños. Cada entrega se ve como producto terminado.
6. **Proactivos.** El equipo propone sin esperar a que pregunten; trae opciones con una recomendada.
7. **Avanzar pronto.** Por momentos, no por fechas. Cada arreglo se sube a pruebas para que Daniel lo juegue.
8. **La fe con naturalidad:** mensajes de música y de Dios, Biblia RV1960, sin forzar.
9. **Licencias limpias:** dominio público o propio. Nada de personajes con derechos de terceros.

## 3. Fechas y alcance
- **Los niños empiezan el 26 de enero de 2027.** No arranca con Navidad.
- La app es **la clase diaria** («Mi Piano · El cuaderno de Bach»). El juego de la ciudad (Belén, mapa, misiones) está archivado en la rama `archivo/ciudad-belen` y no se usa.
- El Nivel de Daniel no es parte de la app de los niños: sale a un proyecto aparte (Daniel, 19-dic).
- Orden de prueba: niño simulado → Daniel → los niños.

## 4. Lo que ya está decidido (resumen; el detalle en DECISIONES.md)
- **La clase:** 15 min de piano puro + la Hora del lápiz aparte; una lección nueva por día; avance por dominio; escaletas de a 30 aprobadas por Daniel. Reglas fijas en `estudios/reglas-de-clase.md` y `estudios/lista-de-calidad-de-clase.md`.
- **El acompañamiento sigue al niño** (Daniel, 9-dic): úsese en todas las obras.
- **Personajes:** Bach (maestro principal), Mozart niño, Beethoven, Tic (robot-metrónomo de cobre que flota), Sarah y David con su parecido real. Ojos grandes en todos.
- **Estilo fijado:** manuscrito iluminado con fondos pintados y personajes una pizca hacia caricatura (7-dic). Manual de marca v2: https://claude.ai/artifact/CJtFRrGmeawhSHRSGCUfvB. Arcoíris DO–SI solo para las notas; bolitas de dedos en azul.
- **Voces: ElevenLabs** (cuenta de Daniel): Bach «Oslo – Grandpa Storyteller», Mozart «Charlee», Tic «Winki», Beethoven «Beethoven · Mi Piano». **Nunca clonar ni imitar la voz de Daniel.**
- **Técnica:** HTML/PWA sin internet, tablet apaisada o PC, MIDI + teclado en pantalla + piano Salamander. Push a `main` → publica solo en app.ecofamiliar.org/pruebas/mi-piano-3/.

## 5. Cómo se produce (regla de Daniel, 19-dic: reestructuración FORGE)
- **Una clase se escribe una sola vez, como datos** (`clase/datos/<id>.json`). El guion legible, la guía y la lista de voces se generan de ahí. No se escribe guion en prosa aparte; los guiones 3–60 de `guion/` son solo fuente de consulta y se archivan al construirse.
- Línea: escaleta aprobada → JSON (Pedagogía, Opus) → fábrica genera → batería automática → voces en lote → revisor distinto (Sonnet) → PR → pruebas. Daniel juega 1 de cada 10 y firma partituras en lote.
- Lo que no entra en los tipos de momento se agrega como tipo nuevo en código, una vez, con su prueba.
- Nada de builds en git; ramas `claude/<tema>` que se borran al unirse.

## 5b. Glosario
- **Clase / lección:** un día de la app; id estable `uNN-lNNN` (Preludios de David `u00-pNNN`).
- **Momento:** un bloque de la clase (bienvenida, repaso, lo nuevo, guía, dúo, cierre…). **Tipo de momento:** el código reutilizable que lo dibuja.
- **Fase:** una entrega de la reestructuración (0 a 3).
- **Dominada:** sale bien en 2 días distintos (80 % sin ayuda); el «dominado» de Daniel vale un pase.
- **Niño simulado:** prueba automática que juega como niño (`pruebas/clase-nino.js`).
- **Batería:** las pruebas automáticas de una clase (`pruebas/clase-lote.js`).
- **Charla:** cuestionario de opción múltiple para que Daniel decida (skill `charla-cuestionario`).

## 6. Cómo trabaja el equipo
- El **Cerebro** decide lo que cambia el producto o cruza áreas, guarda lo estudiado y **crea y mantiene las skills del equipo** (regla de Daniel, 7-dic). **Canon** mantiene CANON, DECISIONES, ABIERTO y MAPA al día y avisa contradicciones. Los guardianes deciden en su área y proponen.
- Toda propuesta trae 3–5 opciones, una recomendada y por qué en una frase. Lo que es juicio y no evidencia, se dice.
- Decisiones grandes → charla con Daniel. Decisiones chicas dentro de un área → el guardián decide, lo anota y avisa.
- Ayudantes con el modelo justo (regla de Daniel, 7-dic): ver `MODELOS.md`.
- **Regla de Daniel (7-dic):** toda página con preguntas para él lleva, bajo cada pregunta, una caja de comentario que se guarda sola (db, colección «respuestas»), la opción «Otra: la escribo abajo» y una caja final de comentario libre. Ninguna opción viene marcada de antemano.
- Reportes cortos. Una hoja de contacto por momento. No releer charlas enteras: leer sus respuestas.

## 7. Estándares del piloto (23-dic; prevalecen sobre lo anterior de este canon)
- El piloto de calidad es la 1.1 «El Cuaderno de Bach». Cómo se hace una clase: `equipo/estudios/como-se-hace-una-clase.md`, `componentes-de-clase.md` y `lista-de-calidad.md` (PR 68, rama claude/project-thread-sjn5gw; copia en la carpeta del proyecto, `mi-piano-3-proyecto/equipo/`).
- Método: cada momento se define con Daniel, conversando con Diseño, y se le muestra jugable. Las clases se llaman `U.C · Nombre`.
- Una sola clase para Sarah y David. Sin «ahora tú». Instrucciones cortas. La orden de tocar siempre en voz. Poca gratificación: sin animaciones mientras toca, una al final, elogio solo si tocó. Tecla indicada azul, tocada dorada. Sketches de 2 a 5 planos. El canto va acompañado.
- Progresión: `equipo/estudios/progresion-musical.md` (tocada no es lograda). Registro de notas: `equipo/estudios/registro-de-notas.md`.
- La clase no avanza si el niño no ha tocado. Toda instrucción se anuncia. La nota y la tecla se colorean antes de tocar. Al repetir, «Otra vez». (Detalle: como-se-hace-una-clase.md §3.)
- Lo propio de una clase no es estándar: hay libertad creativa.
