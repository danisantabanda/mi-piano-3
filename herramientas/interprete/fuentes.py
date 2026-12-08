"""Carga de obras cuantizadas a una lista común de notas.

Cada nota: {'voz': 'md'|'mi', 'compas': 1.., 'tiempo': negras desde el inicio,
            'duracion': negras, 'altura': número MIDI (C4 = 60)}
cargar(ruta) -> (notas, info) con info = {'compas': (num, den), 'tempo_original': bpm|None,
                                          'compases': n}
"""
import json
import os
import re
from fractions import Fraction

import midi

_BASE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
_RE_NOTA = re.compile(r'^([A-Ga-g])([#b♯♭]*)(-?\d+)$')

REJILLA = 96  # los tiempos se cuantizan a 1/96 de negra


def nombre_a_midi(nombre):
    m = _RE_NOTA.match(nombre.strip())
    if not m:
        raise ValueError('nombre de nota no válido: %r' % nombre)
    n = _BASE[m.group(1).upper()]
    for c in m.group(2):
        n += 1 if c in '#♯' else -1
    return n + 12 * (int(m.group(3)) + 1)


def _num(x):
    return float(Fraction(x).limit_denominator(REJILLA))


def compas_a_tupla(txt):
    a, b = str(txt).split('/')
    return int(a), int(b)


def negras_por_compas(num, den):
    return num * 4.0 / den


def _desde_json(ruta, compas=None):
    d = json.load(open(ruta, encoding='utf-8'))
    num, den = compas_a_tupla(compas or d.get('compas', '4/4'))
    npc = negras_por_compas(num, den)
    notas = []
    ncomp = 0
    for clave, voz in (('mano_derecha', 'md'), ('mano_izquierda', 'mi')):
        compases = d.get(clave, [])
        ncomp = max(ncomp, len(compases))
        for i, comp in enumerate(compases):
            t = 0.0
            for nombre, dur in comp:
                dur = _num(dur)
                if str(nombre).strip().upper() not in ('R', 'S', 'SILENCIO'):
                    notas.append({'voz': voz, 'compas': i + 1, 'tiempo': _num(i * npc + t),
                                  'duracion': dur, 'altura': nombre_a_midi(nombre)})
                t += dur
            if t > npc + 1e-6:
                raise ValueError('%s compás %d: dura %.3f > %.3f negras' % (clave, i + 1, t, npc))
    notas.sort(key=lambda n: (n['tiempo'], n['voz'] != 'md', n['altura']))
    return notas, {'compas': (num, den), 'tempo_original': None, 'compases': ncomp}


def _desde_midi(ruta, compas=None):
    m = midi.leer(ruta)
    div = m.division
    cand = []
    for ev in m.pistas:
        ns = midi.notas_de_pista(ev)
        if ns:
            cand.append(ns)
    if not cand:
        raise ValueError('el MIDI no tiene notas: ' + ruta)
    if len(cand) == 1:  # una sola pista: separar por altura (agudo = md)
        todo = cand[0]
        med = sorted(n[3] for n in todo)[len(todo) // 2]
        cand = [[n for n in todo if n[3] >= med], [n for n in todo if n[3] < med]]
    else:  # las dos pistas más agudas/graves por altura media
        cand.sort(key=lambda ns: -sum(n[3] for n in ns) / len(ns))
        cand = [cand[0], cand[-1]]
    tc = midi.compas_inicial(m) or (4, 4)
    num, den = compas_a_tupla(compas) if compas else tc
    npc = negras_por_compas(num, den)
    notas = []
    for ns, voz in zip(cand, ('md', 'mi')):
        for (t0, t1, _ch, alt, _v) in ns:
            ini = _num(Fraction(t0, div))
            dur = _num(Fraction(t1 - t0, div))
            notas.append({'voz': voz, 'compas': int(ini // npc + 1e-9) + 1, 'tiempo': ini,
                          'duracion': dur, 'altura': alt})
    notas.sort(key=lambda n: (n['tiempo'], n['voz'] != 'md', n['altura']))
    fin = max(n['tiempo'] + n['duracion'] for n in notas)
    tempo = midi.tempo_inicial(m)
    return notas, {'compas': (num, den), 'tempo_original': 60e6 / tempo,
                   'compases': int(-(-fin // npc))}


def cargar(ruta, compas=None):
    ext = os.path.splitext(ruta)[1].lower()
    if ext == '.json':
        return _desde_json(ruta, compas)
    if ext in ('.mid', '.midi'):
        return _desde_midi(ruta, compas)
    raise ValueError('formato no soportado: ' + ruta)
