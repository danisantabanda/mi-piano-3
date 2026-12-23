"""Lector y escritor MIDI mínimo (formato 0 y 1). Solo biblioteca estándar.

Representación: Midi(formato, division, pistas) con pistas = lista de listas de
eventos (tick_absoluto, tipo, datos...), tipos:
  ('on', canal, nota, vel) ('off', canal, nota) ('cc', canal, num, valor)
  ('tempo', usegundos_por_negra) ('compas', num, den) ('nombre', texto) ('otro',)
"""
import struct


class Midi:
    def __init__(self, formato=1, division=480, pistas=None):
        self.formato = formato
        self.division = division
        self.pistas = pistas or []


def _vlq(data, i):
    v = 0
    while True:
        b = data[i]
        i += 1
        v = (v << 7) | (b & 0x7F)
        if not b & 0x80:
            return v, i


def _escribir_vlq(v):
    if v < 0:
        raise ValueError('tiempo negativo en MIDI')
    out = [v & 0x7F]
    v >>= 7
    while v:
        out.append((v & 0x7F) | 0x80)
        v >>= 7
    return bytes(reversed(out))


def leer(ruta):
    data = open(ruta, 'rb').read()
    if data[:4] != b'MThd':
        raise ValueError('no es MIDI: ' + ruta)
    _, formato, ntrk, division = struct.unpack('>IHHH', data[4:14])
    if division & 0x8000:
        raise ValueError('división SMPTE no soportada')
    i = 14
    pistas = []
    while i < len(data) and len(pistas) < ntrk:
        tipo, ln = data[i:i + 4], struct.unpack('>I', data[i + 4:i + 8])[0]
        i += 8
        if tipo != b'MTrk':
            i += ln
            continue
        fin = i + ln
        t = 0
        estado = None
        ev = []
        while i < fin:
            d, i = _vlq(data, i)
            t += d
            b = data[i]
            if b & 0x80:
                estado = b
                i += 1
                if b < 0xF0:
                    pass
            elif estado is None:
                raise ValueError('running status sin estado')
            if estado == 0xFF:
                mt = data[i]
                i += 1
                ln2, i = _vlq(data, i)
                cuerpo = data[i:i + ln2]
                i += ln2
                if mt == 0x51:
                    ev.append((t, 'tempo', int.from_bytes(cuerpo, 'big')))
                elif mt == 0x58:
                    ev.append((t, 'compas', cuerpo[0], 2 ** cuerpo[1]))
                elif mt in (0x03, 0x01):
                    ev.append((t, 'nombre', cuerpo.decode('latin-1')))
                elif mt == 0x2F:
                    ev.append((t, 'fin'))
                continue
            if estado in (0xF0, 0xF7):
                ln2, i = _vlq(data, i)
                i += ln2
                continue
            tp, ch = estado & 0xF0, estado & 0x0F
            if tp in (0xC0, 0xD0):
                i += 1
                continue
            a, b2 = data[i], data[i + 1]
            i += 2
            if tp == 0x90 and b2 > 0:
                ev.append((t, 'on', ch, a, b2))
            elif tp == 0x80 or tp == 0x90:
                ev.append((t, 'off', ch, a))
            elif tp == 0xB0:
                ev.append((t, 'cc', ch, a, b2))
        i = fin
        pistas.append(ev)
    return Midi(formato, division, pistas)


_ORDEN = {'tempo': 0, 'compas': 0, 'nombre': 0, 'off': 1, 'cc': 2, 'on': 3, 'fin': 9}


def escribir(m, ruta):
    out = [b'MThd', struct.pack('>IHHH', 6, m.formato, len(m.pistas), m.division)]
    for ev in m.pistas:
        ev = sorted((e for e in ev if e[1] != 'fin'), key=lambda e: (e[0], _ORDEN.get(e[1], 5)))
        b = bytearray()
        t0 = 0
        for e in ev:
            b += _escribir_vlq(e[0] - t0)
            t0 = e[0]
            k = e[1]
            if k == 'tempo':
                b += bytes([0xFF, 0x51, 3]) + e[2].to_bytes(3, 'big')
            elif k == 'compas':
                den = e[3].bit_length() - 1
                b += bytes([0xFF, 0x58, 4, e[2], den, 24, 8])
            elif k == 'nombre':
                s = e[2].encode('latin-1', 'replace')
                b += bytes([0xFF, 0x03]) + _escribir_vlq(len(s)) + s
            elif k == 'on':
                b += bytes([0x90 | e[2], e[3], e[4]])
            elif k == 'off':
                b += bytes([0x80 | e[2], e[3], 0])
            elif k == 'cc':
                b += bytes([0xB0 | e[2], e[3], e[4]])
        b += _escribir_vlq(0) + bytes([0xFF, 0x2F, 0])
        out += [b'MTrk', struct.pack('>I', len(b)), bytes(b)]
    open(ruta, 'wb').write(b''.join(out))


def notas_de_pista(ev):
    """Devuelve [(inicio_tick, fin_tick, canal, altura, vel)] emparejando on/off."""
    abiertas = {}
    res = []
    for e in sorted(ev, key=lambda e: (e[0], _ORDEN.get(e[1], 5))):
        if e[1] == 'on':
            abiertas.setdefault((e[2], e[3]), []).append(e)
        elif e[1] == 'off':
            lst = abiertas.get((e[2], e[3]))
            if lst:
                o = lst.pop(0)
                res.append((o[0], e[0], e[2], e[3], o[4]))
    return sorted(res)


def tempo_inicial(m, defecto=500000):
    for ev in m.pistas:
        for e in ev:
            if e[1] == 'tempo':
                return e[2]
    return defecto


def compas_inicial(m):
    for ev in m.pistas:
        for e in ev:
            if e[1] == 'compas':
                return (e[2], e[3])
    return None
