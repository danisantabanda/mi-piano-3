---
name: escuchar-leer
description: Letras. Cómo acompañar la lectura en voz alta sin que la máquina se equivoque con el niño
version: 1.0 (31-dic-2026) · Cerebro
---
# Escuchar a los niños cuando leen
**Decisión para los pilotos: la app no reconoce voz ni graba.** El niño lee, muestra qué leyó, y el adulto es quien oye.

## Por qué
- En inglés, un buen reconocedor falla entre 40 y 42 palabras de cada 100 con niños de preescolar a primero, y más de 58 a los 3 a 5 años ([DrivenData, 2026](https://drivendata.co/blog/child-asr-benchmarking)).
- En español solo encontramos niños de 8 a 13 años: de 14 a 22 de cada 100 ([Interspeech 2025](https://www.isca-archive.org/interspeech_2025/vidal25_interspeech.pdf)). **De 4 a 7 años en español no hallamos cifras.**
- Al buscar errores de lectura, casi la mitad de las alarmas eran falsas (neerlandés, 6 a 13 años, [2024](https://arxiv.org/pdf/2406.07060)).
- El reconocimiento del navegador puede mandar la voz a un servidor, y hoy ni Safari de iPad ni Chrome de Android permiten exigir que se quede en el aparato ([caniuse](https://caniuse.com/mdn-api_speechrecognition_processlocally)).

## Siete maneras de leer
| Manera | Quién lee | Qué se anota | Quién comprueba |
|---|---|---|---|
| Oír una historia | El personaje | `oído` | nadie; vale por sí misma |
| Acompañada | Los dos a la vez | `guiada` | nadie |
| Por turnos | Uno y uno | sus renglones, aparte | app, si mostró qué decía |
| En voz alta | El niño | leyó, y si hubo ayuda | adulto |
| Autónoma | El niño, y responde o hace algo | `pide` | app |
| Silenciosa | El niño | tiempo y páginas | nadie, salvo que muestre qué pasó |
| Con un adulto | El niño le lee a alguien | «la leyó», «con ayuda», «todavía no» | adulto |

**Señales que sirven sin reconocer palabras:** tocar la palabra mientras la lee, escoger qué dice, hacer lo que dice el texto, pedir ayuda. **Que haya voz, o cuánto duró, no prueba que leyó bien:** a lo sumo sirve para esperar con paciencia.

## Cómo habla no es cómo lee
«Lión» o «peyo» no son errores de lectura. La rr y los grupos con r se afianzan entre los 5 y los 6 años y medio en estudios de Perú y España ([Susanibar, 2025](https://franklinsusanibar.net/wp-content/uploads/2026/09/2025-Susanibar-Adquisicion-desarrollo-y-aprendizaje-de-de-los-sonidos-del-habla-del-espanol-en-ninos-de-26-a-611-anos.pdf)). La app no corrige pronunciación ni diagnostica.

## Después, si Daniel quiere
Un experimento pequeño, **solo con su sí**: reconocedor dentro del aparato (Vosk en español, 39 MB, gratis), invisible para el niño, con el audio borrado al terminar. Solo podría **confirmar aciertos**, nunca marcar errores. Se acepta si, con cada niño, en 200 palabras o más y 5 días:
- de lo que él aprueba, el adulto aprueba al menos 95 de cada 100;
- reconoce al menos 60 de cada 100 bien leídas;
- deja pasar como mucho 5 de cada 100 mal leídas.
Son umbrales nuestros. Si no los cumple, se descarta.

Otra puerta, más sencilla: «Léele a Pluma», grabarse por gusto, queda en el aparato y se borra con un toque. No califica nada.

## Privacidad
- Nada de audio a servicios de afuera. Los términos de ElevenLabs excluyen usuarios menores de 18, y retiene por defecto.
- En la casa el riesgo es bajo. Si algún día otras familias usan la app: autorización del papá o la mamá, política clara y borrado (Ley 1581 de 2012 y Decreto 1377 de 2013; en Estados Unidos, COPPA). Eso lo revisa un abogado.
