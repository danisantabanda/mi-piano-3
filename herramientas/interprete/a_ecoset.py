"""Convierte un MIDI interpretado en las listas de notas que recibe ecoset_escribir_notas.

Uso: python3 herramientas/interprete/a_ecoset.py partituras/interpretadas/<id>.interpretado.mid
Escribe <id>.ecoset.json al lado: {"division", "pistas": {"MD": [[nota, inicio, duracion, vel], ...], "MI": [...]},
"pedal": [[inicio, fin], ...]}. Tiempos en negras desde el compás 1, al tempo de la carta (el ritardando
y los microtiempos ya vienen dentro de los ticks, así que la canción de ECOSET va a tempo fijo).
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import midi

def convertir(ruta):
    m = midi.leer(ruta)
    d = m.division
    out = {'division': d, 'pistas': {}, 'pedal': []}
    for i, p in enumerate(m.pistas):
        nombre = next((e[2] for e in p if e[1] == 'nombre'), f'P{i}')
        notas = [[n[3], round(n[0] / d, 4), round((n[1] - n[0]) / d, 4), n[4]] for n in midi.notas_de_pista(p)]
        if notas:
            out['pistas'][nombre] = notas
        abajo = None
        for e in sorted((e for e in p if e[1] == 'cc' and len(e) > 3 and e[3] == 64), key=lambda e: e[0]):
            if e[4] >= 64 and abajo is None:
                abajo = e[0]
            elif e[4] < 64 and abajo is not None:
                out['pedal'].append([round(abajo / d, 4), round(e[0] / d, 4)]); abajo = None
    return out

if __name__ == '__main__':
    r = sys.argv[1]
    o = convertir(r)
    dest = r.replace('.interpretado.mid', '.ecoset.json')
    json.dump(o, open(dest, 'w'), separators=(',', ':'))
    print(dest, {k: len(v) for k, v in o['pistas'].items()}, 'pedal', len(o['pedal']))
