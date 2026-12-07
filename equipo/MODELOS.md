# Modelo justo (regla de Daniel, 7-dic: eficientes y estratégicos con los tokens)

Cada trabajo va con el modelo que necesita, ni más ni menos. Fable nunca.

| Modelo | Cuándo | Esfuerzo |
|---|---|---|
| **Opus** | Cerebro y guardianes cuando deciden; diseño nuevo; pedagogía y progresión; motor de audio, MIDI, latencia; fallas sin causa clara; lo que va a los niños; lo que puede perder datos (git, borrar, publicar) | alto |
| **Sonnet** | Construir con un brief cerrado; textos y guiones; voces en ElevenLabs con guion aprobado; correr pruebas y resumir; capturas y hojas de contacto; revisar pantallas contra una lista; maquetas que siguen un boceto aprobado | medio |
| **Haiku** | Buscar dónde está algo; contar o comparar listas; ortografía y tildes; sacar las fallas de un registro | bajo |

## Cómo se aplica
1. Ayudante (Agent): poner siempre `model` y, si es Sonnet o Haiku, `effort` medio o bajo (este archivo es la instrucción que lo autoriza). Encargo corto: qué hacer, qué archivos leer, qué devolver (máx. 15 líneas).
2. Si mezcla, manda lo más delicado; lo mecánico de adentro va a un ayudante más barato.
3. Hasta 3 ayudantes a la vez de rutina; más, o rondas grandes, solo con el visto bueno de Daniel.
4. Subir a Opus sin preguntar: dos intentos fallidos con el mismo error; aparece audio en tiempo real o MIDI; hay que decidir diseño o pedagogía; el cambio pasa de ~5 archivos o del brief; contradice el CANON.

## Ahorro
- Leer CANON + la ficha del área + lo necesario con grep. No releer charlas enteras: leer sus respuestas (db_list).
- Briefs que apuntan a archivos en vez de copiar decisiones.
- Una hoja de contacto por momento, no capturas sueltas. No re-renderizar lo que no cambió.
- Generaciones de Gemini y ElevenLabs cuestan créditos: nunca repetir una llamada para «reintentar»; probar con 1–2 piezas antes de una tanda.
