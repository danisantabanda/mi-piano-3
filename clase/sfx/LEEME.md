# Sonidos opcionales (ElevenLabs) de «El cuaderno de Bach»

Pon aquí archivos `<id>.mp3` y vuelve a armar (`node build.js`): el build los copia a `web/clase/sfx/`, los lista en la app y el service worker los guarda para usar sin internet.
Si un archivo no existe, la app usa un respaldo que **no suena a MIDI** (ver la última columna). Mono o estéreo, 44,1 kHz, sin silencio al inicio, volumen normalizado a ≈ −16 LUFS.

| id | Qué debe sonar | Dónde suena | Respaldo si falta |
|---|---|---|---|
| `sello` | Sello de lacre sobre papel grueso: golpe sordo y corto (≈ 0,4 s), con un leve crujido de papel; nada de tono | Cae el sello JSB del logo | Golpe sordo de baja frecuencia (ruido filtrado) |
| `arpa-seccion` | Glissando de arpa real, cálido, ≈ 1,5 s, ascendente, termina resonando | Al tocar DO en la portada y en cada cambio de momento de la clase (en la clase solo suena si existe el archivo) | Glissando suave con pedal en el piano Salamander (muestras reales); nunca el arpa sintética |
| `arpa-cierre` | Arpa/arpegio de cierre que resuelve en DO mayor, ≈ 2–3 s | Cuando el niño cierra el cuaderno al final de la clase | El acorde de DO mayor en el piano |
| `pluma` | Pluma escribiendo sobre pergamino, ≈ 0,9 s | Cuando Bach escribe en el cuaderno | Ruido filtrado de pluma |
| `pagina` | Pasar una página de papel grueso, ≈ 0,5 s | Aparece la página del cuaderno / la próxima página | Roce de papel (ruido filtrado) |
| `sello-pagina` | Sello de la página del día sobre el cuaderno: golpe de lacre con crujido de papel | Cuando se marca la casilla y se sella la página | Golpe sordo de baja frecuencia |
| `vela-soplo` | Soplo suave que apaga una vela, ≈ 0,9 s | Bach sopla la vela al final | Soplo de ruido filtrado |
| `aplauso-sala` | Aplauso pequeño de 3 personas (Bach, Tic, Mozart), ≈ 2 s | Cierre de la clase | Palmas sintetizadas |
| `campanita-tic` | Campanita brillante de Tic, ≈ 0,6 s | Tic llega o saluda | Pitido corto de flauta y celesta |
| `respira-in` / `respira-out` | Inhalar y exhalar calmados, ≈ 3,4 s cada uno (ElevenLabs sound effects v3) | El círculo de respirar | Soplo de ruido filtrado |
