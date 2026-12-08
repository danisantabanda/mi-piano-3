"""Interfaz (SOLO la interfaz) para un futuro MCP de ECOSET que renderice MIDI a audio.

ACTUALIZADO 7-dic-2026: el MCP de ECOSET ya existe y se usa desde Claude (no desde Python):
  1. python3 herramientas/interprete/a_ecoset.py partituras/interpretadas/<id>.interpretado.mid  → <id>.ecoset.json
  2. ecoset_nueva_cancion (bpm = tempo de la carta, compás, tono)
  3. ecoset_agregar_pista «EW Piano de cola 290» (una sola pista: las dos manos juntas, como un piano real)
  4. ecoset_escribir_notas con las notas de MD+MI ordenadas ([nota, inicio, duracion, vel], en negras)
  5. ecoset_mezclar (reverb −16 dB) → ecoset_exportar mp3
El ritardando y los microtiempos ya van dentro de los tiempos: la canción va a tempo fijo.
Pendiente: el pedal (CC64) no tiene herramienta propia en el MCP; por ahora no se envía.
Esta clase queda como interfaz para un render sin Claude, si algún día ECOSET expone una API directa.

Qué recibe  : un MIDI interpretado (el `<id>.interpretado.mid` de interpretar.py,
              tipo 1, pista MD y pista MI, velocity/microtiempo/pedal ya aplicados)
              y el instrumento: 'piano' o 'clave'.
Qué devuelve: un archivo de audio WAV o MP3 escrito en `salida_path`
              (estéreo, 44,1 kHz o más) y la ruta final como cadena.
Respaldo    : mientras ECOSET no exista se usa `vista_previa.py` (muestras
              Salamander; solo piano; el clave suena con piano o sintético).
"""


class RenderizadorEcoset:
    INSTRUMENTOS = ('piano', 'clave')

    def renderizar(self, midi_path, instrumento, salida_path):
        """Renderiza `midi_path` con el instrumento de ECOSET y escribe `salida_path` (WAV/MP3).

        TODO: conectar con el MCP de ECOSET cuando exista. Hasta entonces, usar
        vista_previa.py como respaldo.
        """
        if instrumento not in self.INSTRUMENTOS:
            raise ValueError("instrumento debe ser 'piano' o 'clave'")
        raise NotImplementedError('El MCP de ECOSET aún no existe; usa herramientas/interprete/vista_previa.py')
