#!/usr/bin/env python3
"""Vista previa: renderiza un MIDI a MP3 con las muestras Salamander de web/piano-datos.js.

Uso: python3 vista_previa.py entrada.mid salida.mp3 [--sintetico]

Cómo suena (igual que cargarSalamander en src/sonido.js): zonas cada 3 semitonos
(36..96) y 3 capas por velocity (velMax 54/87/127). Para cada nota se elige la
capa por velocity, se usa la zona más cercana y se transpone por remuestreo
(lineal); ganancia según velocity; fundido de ~80 ms en el note off (o en el
levantar del pedal CC64 si estaba pisado); mezcla estéreo 44,1 kHz, normalizada
a -1 dBFS y MP3 192 kbps. Solo biblioteca estándar + /usr/bin/ffmpeg.
Si las muestras no sirven se usa un piano sintético simple y SE AVISA por stderr.
"""
import argparse
import base64
import json
import math
import os
import subprocess
import sys
import tempfile
from array import array

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import midi

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
DATOS_JS = os.path.join(RAIZ, 'web', 'piano-datos.js')
FFMPEG = '/usr/bin/ffmpeg'

SR = 44100
FUNDIDO_S = 0.080
COLA_S = 0.6
PICO_OBJETIVO = 0.89        # ~ -1 dBFS
GANANCIA_EXPONENTE = 0.9    # ganancia = (vel/127) ** exponente
MAX_MUESTRA_S = 12.0
BITRATE = '192k'


def cargar_manifiesto():
    s = open(DATOS_JS, encoding='utf-8').read()
    i = s.index('window.PIANO_SALAMANDER')
    i = s.index('=', i) + 1
    return json.loads(s[i:].strip().rstrip(';'))


class Salamander:
    def __init__(self):
        d = cargar_manifiesto()
        self.man, self.datos = d['manifiesto'], d['datos']
        self.zonas = {}
        for z in self.man['zonas']:
            hasta = z.get('velMax') or self.man['capas'].get(str(z.get('capa')), 127)
            self.zonas.setdefault(z['nota'], []).append((hasta, z['archivo']))
        for v in self.zonas.values():
            v.sort()
        self.notas = sorted(self.zonas)
        self.cache = {}
        self.tmp = tempfile.mkdtemp(prefix='salamander-')
        self.probar()

    def decodificar(self, archivo):
        if archivo in self.cache:
            return self.cache[archivo]
        ruta = os.path.join(self.tmp, archivo)
        open(ruta, 'wb').write(base64.b64decode(self.datos[archivo]))
        p = subprocess.run([FFMPEG, '-v', 'error', '-i', ruta, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                           capture_output=True)
        if p.returncode != 0 or len(p.stdout) < 8 * SR // 10:
            raise RuntimeError('no se pudo decodificar ' + archivo)
        a = array('f')
        a.frombytes(p.stdout[:len(p.stdout) // 8 * 8][:int(MAX_MUESTRA_S * SR) * 8])
        self.cache[archivo] = (a[0::2].tolist(), a[1::2].tolist())
        return self.cache[archivo]

    def probar(self):
        z = self.zonas[60 if 60 in self.zonas else self.notas[len(self.notas) // 2]]
        izq, _ = self.decodificar(z[0][1])
        if max(abs(x) for x in izq[:SR]) < 1e-4:
            raise RuntimeError('muestra en silencio')

    def muestra(self, altura, vel):
        z = min(self.notas, key=lambda n: (abs(n - altura), n))
        capas = self.zonas[z]
        arch = next((a for h, a in capas if vel <= h), capas[-1][1])
        return z, self.decodificar(arch)


def sintetizar(altura, vel, n):
    """Piano sintético simple (parciales con decaimiento); n = frames necesarios."""
    f0 = 440.0 * 2 ** ((altura - 69) / 12.0)
    parc = [(k, 1.0 / k ** 1.3, 3.0 / (1 + 0.4 * k)) for k in range(1, 9) if f0 * k < 9000]
    out = []
    for i in range(n):
        t = i / SR
        out.append(sum(a * math.exp(-t * d) * math.sin(2 * math.pi * f0 * k * t) for k, a, d in parc) * 0.3)
    return out, out


def eventos_notas(ruta):
    m = midi.leer(ruta)
    mapa = [(0, 500000)]
    for ev in m.pistas:
        for e in ev:
            if e[1] == 'tempo':
                mapa.append((e[0], e[2]))
    mapa = sorted(set(mapa))
    if len(mapa) > 1 and mapa[0][0] == 0 and mapa[1][0] == 0:
        mapa.pop(0)

    def seg(t):
        s, ult, us = 0.0, 0, mapa[0][1]
        for tk, u in mapa:
            if tk >= t:
                break
            s += (tk - ult) * us / 1e6 / m.division
            ult, us = tk, u
        return s + (t - ult) * us / 1e6 / m.division

    notas, pedal = [], []
    for ev in m.pistas:
        for (a, z, _c, alt, v) in midi.notas_de_pista(ev):
            notas.append((seg(a), seg(z), alt, v))
        pedal += [(seg(e[0]), e[4] >= 64) for e in ev if e[1] == 'cc' and e[3] == 64]
    pedal.sort()
    ivs, ini = [], None
    for t, down in pedal:
        if down and ini is None:
            ini = t
        elif not down and ini is not None:
            ivs.append((ini, t))
            ini = None
    if ini is not None:
        ivs.append((ini, float('inf')))
    return sorted(notas), ivs


def liberacion(t_off, ivs):
    for a, z in ivs:
        if a <= t_off < z:
            return z
    return t_off


def renderizar(entrada, salida, forzar_sintetico=False):
    notas, ivs = eventos_notas(entrada)
    if not notas:
        raise SystemExit('el MIDI no tiene notas')
    sal, aviso = None, None
    if not forzar_sintetico:
        try:
            sal = Salamander()
        except Exception as e:  # noqa
            aviso = str(e)
    if sal is None:
        print('AVISO: muestras Salamander no utilizables (%s); se usa un piano SINTÉTICO simple.' % (aviso or 'pedido'),
              file=sys.stderr)
    fin = max(liberacion(z, ivs) for _a, z, _al, _v in notas if True)
    fin = min(fin, max(z for _a, z, _al, _v in notas) + 30)
    total = int((fin + FUNDIDO_S + COLA_S) * SR)
    buf = array('f', bytes(8 * total))
    nf = int(FUNDIDO_S * SR)
    for (a, z, alt, vel) in notas:
        rel = liberacion(z, ivs)
        n = int((rel - a + FUNDIDO_S) * SR)
        g = (vel / 127.0) ** GANANCIA_EXPONENTE
        if sal:
            zona, (L, R) = sal.muestra(alt, vel)
            r = 2 ** ((alt - zona) / 12.0)
            n = min(n, int((len(L) - 2) / r))
            if n <= 1:
                continue
            ps = [i * r for i in range(n)]
            js = [int(p) for p in ps]
            sl = [L[j] + (L[j + 1] - L[j]) * (p - j) for p, j in zip(ps, js)]
            sr = [R[j] + (R[j + 1] - R[j]) * (p - j) for p, j in zip(ps, js)]
        else:
            sl, sr = sintetizar(alt, vel, n)
        n = len(sl)
        ini_f = max(0, n - nf)
        # fundido hacia el final (si la muestra se acaba antes, también cierra suave)
        for i in range(ini_f, n):
            h = 0.5 * (1 + math.cos(math.pi * (i - ini_f) / max(1, n - ini_f)))
            sl[i] *= h
            sr[i] *= h
        o = int(a * SR) * 2
        if o + 2 * n > len(buf):
            n = (len(buf) - o) // 2
        for i in range(n):
            buf[o + 2 * i] += sl[i] * g
            buf[o + 2 * i + 1] += sr[i] * g
    pico = max(max(buf), -min(buf)) or 1.0
    k = PICO_OBJETIVO / pico
    pcm = array('h', [int(round(x * k * 32767)) for x in buf])
    if sys.byteorder == 'big':
        pcm.byteswap()
    os.makedirs(os.path.dirname(os.path.abspath(salida)), exist_ok=True)
    p = subprocess.run([FFMPEG, '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-',
                        '-b:a', BITRATE, salida], input=pcm.tobytes(), capture_output=True)
    if p.returncode != 0:
        raise SystemExit('ffmpeg falló: ' + p.stderr.decode(errors='replace'))
    return 'sintético' if sal is None else 'Salamander'


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('entrada')
    ap.add_argument('salida')
    ap.add_argument('--sintetico', action='store_true', help='forzar el piano sintético')
    a = ap.parse_args(argv)
    motor = renderizar(a.entrada, a.salida, a.sintetico)
    print('%s -> %s (%s)' % (a.entrada, a.salida, motor))
    return 0


if __name__ == '__main__':
    sys.exit(main())
