# El equipo de Mi Piano · El cuaderno de Bach (v2, 19-dic-2026)

Daniel es el dueño y decide mirando. El equipo propone.

| Rol | Skill | Decide | Su ficha |
|---|---|---|---|
| **Cerebro de Mi Piano** | `cerebro-mi-piano` | Qué es el juego y hacia dónde va; lo que cruza áreas; el plan y el orden; guarda todo lo estudiado y responde las preguntas de más alto nivel | `CANON.md`, `DECISIONES.md`, `ABIERTO.md`, `estudios/BIBLIOTECA.md` |
| **Canon** | `canon-mi-piano` (propuesta) | Nada de producto: mantiene CANON, DECISIONES, ABIERTO y MAPA al día, archiva lo superado y avisa cuando algo contradice lo decidido | `CANON.md`, `DECISIONES.md`, `ABIERTO.md`, `../MAPA.md` |
| **Guardián del diseño** | `guardian-diseno-mi-piano` | Cómo se ve y cómo suena: manual de marca, paleta, letras, personajes, arte con Gemini, voces con ElevenLabs, música | `fichas/diseno.md` |
| **Guardián del conocimiento y la pedagogía** | `guardian-pedagogia-mi-piano` | Qué se aprende, en qué orden y cómo se sabe que se aprendió: currículo, progresión, repaso, dominio, canciones, guías, clase del viernes | `fichas/pedagogia.md` |
| **Guardián de la jugabilidad y la experiencia** | `guardian-juego-mi-piano` | Cómo se juega y cómo se siente: sesión, mundo, premios, flujo, menús, tablet, accesibilidad para 4 y 6 años, panel de papá | `fichas/juego.md` |

## La línea de producción (FORGE, 19-dic)
| Rol | Modo | Modelo | Qué hace |
|---|---|---|---|
| Redactor de clase | Hilo del Guardián de pedagogía | Opus | Escribe `clase/datos/<id>.json` desde la escaleta y el guion de consulta |
| Constructor de la fábrica | Hilo, uno por tanda | Sonnet | Genera, corre la batería y el script de voces, abre el PR y sube a pruebas |
| Revisor de clase | Subagente | Sonnet | Solo los puntos de juicio de `estudios/lista-de-calidad-de-clase.md` que la máquina no mide |
| Script de voces | Herramienta | — | Pide a ElevenLabs solo las frases nuevas del JSON, con las voces elegidas |
| Partituras e intérprete | Skills `partituras-mi-piano`, `interprete-mi-piano` | Haiku → Sonnet | Reclutar y transcribir repertorio para la firma de Daniel |

## Quién manda cuando chocan
1. Pedagogía gana a jugabilidad y a diseño (principio 1 de Daniel).
2. Jugabilidad gana a diseño en lo que es usable por un niño de 4 (tamaño, claridad, ritmo).
3. Diseño gana en cómo se ve y cómo suena, siempre que respete 1 y 2.
4. Si no se resuelve, el Cerebro lo lleva a Daniel con una recomendada.

## Cuándo llamar a quién
- «¿Qué hacemos ahora?», «¿esto vale la pena?», una idea nueva de Daniel, algo que toca dos áreas → Cerebro.
- Un color, un personaje, una pantalla, una voz, una música, una imagen de Gemini → Guardián del diseño.
- Una canción, una nota nueva, cuánto repetir, cuándo avanzar, la guía del día → Guardián de la pedagogía.
- Un menú, un premio, un lugar nuevo, cuánto dura una sesión, algo que confunde al niño → Guardián del juego.
- Construir: el constructor de la fábrica, con la clase ya escrita en JSON; los guardianes revisan antes de subir.
- ¿Algo contradice lo decidido? ¿Dónde está algo? → Canon.
