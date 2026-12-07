#!/usr/bin/env python3
"""Verifica que un MIDI interpretado solo cambió fuerza, microtiempo, duración y pedal.

FALLA (exit 1) si respecto del cuantizado:
  - cambia el número de notas (por voz),
  - cambia alguna altura o el orden de alturas por voz,
  - algún inicio se aleja de su rejilla más de max_ms (salvo la zona del ritardando final),
  - hay deriva acumulada (el desvío medio de un bloque de notas se aleja de la rejilla),
  - hay velocities fuera de 1..127 o duraciones no positivas.
Uso: verificar.py cuantizado.mid interpretado.mid [--max-ms 15] [--zona-desde NEGRAS]
"""
import argparse
import sys

import midi

TOLERANCIA_MS = 0.6   # redondeo a ticks
BLOQUE_DERIVA = 16    # notas por bloque para medir la deriva
FRACCION_DERIVA = 0.6  # |media del bloque| <= max_ms * esto


def _voces(ruta):
    m = midi.leer(ruta)
    us = midi.tempo_inicial(m)
    pistas = [midi.notas_de_pista(ev) for ev in m.pistas if midi.notas_de_pista(ev)]
    if len(pistas) != 2:
        raise ValueError('%s: se esperaban 2 pistas con notas (MD y MI), hay %d' % (ruta, len(pistas)))
    seg = lambda t: t * us / 1e6 / m.division
    voces = []
    for ns in pistas:
        voces.append(sorted(((seg(t0), seg(t1), alt, v) for (t0, t1, _c, alt, v) in ns),
                            key=lambda n: (round(n[0], 4), n[2])))
    return voces, 60e6 / us


def verificar(cuant, interp, max_ms=15.0, zona_desde=None, fuente=None):
    """Devuelve (ok, errores, stats). fuente: lista de notas de fuentes.py (opcional)."""
    err = []
    vq, bpm = _voces(cuant)
    vi, _ = _voces(interp)
    desv_max = 0.0
    vels = []
    n_total = 0
    for nombre, q, i in zip(('MD', 'MI'), vq, vi):
        if len(q) != len(i):
            err.append('%s: cambia el número de notas (%d -> %d)' % (nombre, len(q), len(i)))
            continue
        n_total += len(i)
        pq = [n[2] for n in q]
        pi = [n[2] for n in i]
        if pq != pi:
            k = next(x for x in range(len(pq)) if pq[x] != pi[x])
            err.append('%s: cambia la altura u orden en la nota %d (%d -> %d)' % (nombre, k + 1, pq[k], pi[k]))
            continue
        devs = []
        for k, (a, b) in enumerate(zip(q, i)):
            dur = b[1] - b[0]
            if dur <= 0:
                err.append('%s nota %d: duración no positiva' % (nombre, k + 1))
            if not 1 <= b[3] <= 127:
                err.append('%s nota %d: velocity %d fuera de 1..127' % (nombre, k + 1, b[3]))
            vels.append(b[3])
            beat = a[0] * bpm / 60.0
            en_zona = zona_desde is not None and beat >= zona_desde - 1e-6
            d = (b[0] - a[0]) * 1000.0
            if not en_zona:
                devs.append(d)
                desv_max = max(desv_max, abs(d))
                if abs(d) > max_ms + TOLERANCIA_MS:
                    err.append('%s nota %d (negra %.3f): desvío %.1f ms > max_ms %.1f' % (nombre, k + 1, beat, d, max_ms))
        for s in range(0, len(devs), BLOQUE_DERIVA):
            blq = devs[s:s + BLOQUE_DERIVA]
            if len(blq) >= BLOQUE_DERIVA // 2:
                med = sum(blq) / len(blq)
                if abs(med) > max_ms * FRACCION_DERIVA:
                    err.append('%s: deriva acumulada, bloque desde nota %d con media %.1f ms' % (nombre, s + 1, med))
    if fuente is not None:
        for nombre, voz, q in (('MD', 'md', vq[0]), ('MI', 'mi', vq[1])):
            esperado = sorted((round(n['tiempo'], 3), n['altura']) for n in fuente if n['voz'] == voz)
            real = sorted((round(a[0] * bpm / 60.0, 3), a[2]) for a in q)
            if esperado != real:
                err.append('%s: el cuantizado no coincide con la fuente (alturas/tiempos)' % nombre)
    stats = {'notas': n_total, 'vel_min': min(vels) if vels else 0, 'vel_max': max(vels) if vels else 0,
             'desvio_max_ms': desv_max}
    return (not err), err, stats


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cuantizado')
    ap.add_argument('interpretado')
    ap.add_argument('--max-ms', type=float, default=15.0)
    ap.add_argument('--zona-desde', type=float, default=None, help='negras desde las que empieza el ritardando final')
    a = ap.parse_args(argv)
    ok, err, st = verificar(a.cuantizado, a.interpretado, a.max_ms, a.zona_desde)
    if ok:
        print('VERIFICACIÓN OK: %(notas)d notas, velocity %(vel_min)d-%(vel_max)d, desvío máx %(desvio_max_ms).1f ms' % st)
        return 0
    print('VERIFICACIÓN FALLÓ:')
    for e in err[:30]:
        print(' -', e)
    return 1


if __name__ == '__main__':
    sys.exit(main())
