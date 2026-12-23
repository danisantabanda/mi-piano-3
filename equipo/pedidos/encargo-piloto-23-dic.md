---
name: encargo-piloto-23-dic
description: Reparto del encargo de Daniel tras la 1.1 (progresión musical, registro de notas, estándares)
---
# Encargo del piloto (23-dic): reparto y contratos

Daniel dio el encargo al Guardián del Diseño (documentar el método, 0.1 y la siguiente clase terminadas, progresión, registro de notas, estándares para todos). **Diseño dirige y responde por las clases.** El Cerebro mueve lo que cruza frentes (puntos 4 y 5). Daniel quiere revisar dos clases al despertar.
Las dos clases son la **0.1** y la **1.2** (confirmado por Daniel).

## Pedagogía (primero la 0.1: Diseño la espera)
Entrega en `equipo/estudios/progresion-musical.md`:
1. Criterio de progresión por clase: notas tocadas, notas nuevas, notas conocidas reforzadas, coordinación y continuidad, dificultad, secuencias, dominio.
2. **Tocada ≠ lograda**: criterio verificable de «lograda» y de «dominada» (no inventar dominio).
3. Tabla Preludios 0.1 → 0.8 → 1.1 → 1.2: qué notas, ejercicios y habilidades trae cada una, cuántas notas toca el niño (más en cada clase) y qué debe lograr para avanzar. Empieza más abajo que hoy y llega a lo que la 1.1 aprobada supone (DO RE MI, ecos de 3 notas, FA y SOL tocadas sin nombrar, Estrellita con la derecha). Primero las filas de la 0.1 y la 1.2.
4. Qué hay que cambiar en los guiones de los Preludios.

## Juego
Diseño del registro en `equipo/estudios/registro-de-notas.md`: qué se guarda por niño y por clase (tocadas, correctas al primer intento, correctas con ayuda, nuevas, acumulado), perfil que alimenta la clase siguiente, dónde se ve (panel de padres; para el niño, sin contadores decorativos ni exceso de gratificación), y que sobreviva entre sesiones y dispositivos (hoy hay dos pianos: cada niño en el suyo). Sobre el criterio de Pedagogía.

## Registro: un solo formato
Diseño construye el registro en las escenas (`charlas/`, rama sjn5gw) y el constructor en el motor. **Juego fija el formato único** y se lo pasa a los dos.

## Constructor
Implementa el registro en el motor cuando esté el diseño de Juego (PR 62, sin tocar main): todo ejercicio y escena que pida tocar reporta cada nota; pruebas con el niño simulado que verifiquen que lo registrado coincide con lo tocado. Puede preparar ya el enganche de eventos de nota.

## Estándares para todos
- Los escribe Diseño (skills y .md del método). Cerebro los pasa a `equipo/CANON.md` y a memoria; lo propio de la 1.1 se distingue de lo que es estándar. Estándares sólidos, no camisa de fuerza.
- Ya firmes (en DECISIONES): una sola clase para ambos; sin «ahora tú»; instrucciones cortas; la orden de tocar siempre en voz; poca gratificación y sin animaciones mientras toca; tecla indicada azul y tocada dorada; sketches de 2–5 planos; canto siempre acompañado.

## Cómo avisar
Pocos mensajes entre hilos hoy (el Cerebro está casi al tope): deja la entrega en el archivo, avisa a quien la espera y manda al Cerebro un solo mensaje al cerrar.
