"""Interfaz (SOLO la interfaz) para un futuro MCP de ECOSET que renderice MIDI a audio.

TODO(ECOSET): el MCP aún no existe. No se inventan sus herramientas aquí.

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
