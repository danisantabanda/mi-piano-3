#!/usr/bin/env python3
"""Intérprete: aplica una «carta de interpretación» a una obra YA escrita.

REGLA SAGRADA: nunca compone. Solo cambia fuerza (velocity), microtiempo,
duración (articulación) y pedal de las notas escritas. No agrega, quita ni
cambia alturas. verificar.py lo comprueba siempre.

Uso: python3 herramientas/interprete/interpretar.py partituras/interpretacion/<id>.json [--salida DIR]
"""
import argparse
import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fuentes
import midi
import verificar as ver

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))

# ---------------------------------------------------------------- constantes afinables
DINAMICA_BASE = {'pp': 28, 'p': 40, 'mp': 52, 'mf': 64, 'f': 80, 'ff': 96}  # centro más suave para tener hacia dónde subir y bajar (Daniel, 7-dic)
ARCO_CUMBRE = 14            # velocity extra en la cumbre de la frase
ARCO_FINAL = -10            # velocity extra en la última nota de la frase
ACENTO_FUERTE = 6           # primer tiempo del compás
ACENTO_TERCER_TIEMPO_4_4 = 3
ACENTO_CONTRATIEMPO = -3    # nota fuera de tiempo
ACENTO_SEMICORCHEA_2_4 = -2  # semicorcheas en 2.ª/4.ª posición del tiempo
CONTORNO_FACTOR = 0.6       # por semitono sobre la altura media de la frase de esa voz
CONTORNO_TOPE = 8
MELODIA_EXTRA = 8           # voz de "melodia" sobre la otra (piano)
ACOMP_ESCALA = 0.6          # el acompañamiento sigue el arco y los acentos, pero más plano
ACOMP_BAJA = 4              # y un poco más abajo (C. P. E. Bach: el bajo sostiene, no compite)
ENTRADA_EXTRA = 6           # primeras notas de cada entrada del sujeto (melodia "iguales")
ENTRADA_NOTAS = 4
REPETIDA_EXTRA = -4         # segunda de dos notas iguales seguidas (si no cae en tiempo fuerte)
TERMINACION_SUAVE = -6      # final de frase corto que llega por grado conjunto descendente
CLAVE_VEL_MIN, CLAVE_VEL_MAX = 72, 88
CLAVE_REF_MIN, CLAVE_REF_MAX = 36, 110   # rango de entrada que se comprime a 72-88
VEL_TOPE = 122               # EW Piano de cola 290 falla en la capa más alta: nunca pasar de 122 (Daniel, 7-dic)
JITTER_VEL = 4
JITTER_MS = 5.0
ADELANTO_MELODIA_MS = 6.0   # piano clásico: melodía adelantada sobre el acompañamiento
CUMBRE_TARDE_MS = 8.0       # piano: la nota cumbre llega tarde
CUMBRE_TARDE_CLAVE_MS = 10.0  # clave: el tiempo fuerte de la cumbre llega tarde
ART_BARROCO = {'semicorchea': 0.92, 'corchea': 0.80, 'negra': 0.85}
ART_BARROCO_SALTO = 0.70    # nota anterior a un salto mayor que una 3.ª
SALTO_SEMITONOS = 4         # "mayor a una 3.ª" = más de 4 semitonos
ART_CLASICO = 0.90
ART_CLASICO_LARGA = 0.95    # blanca o más
ART_CLAVE_EXTRA = 0.95
MIN_SONANDO_S = 0.040
RESP_FACTOR = 0.65
RESP_MENOS_S = 0.090
FERMATA_FACTOR = 1.8
ARPEGIO_MS = 12.0           # entre notas consecutivas del acorde final (piano), de abajo arriba
PEDAL_ABAJO_S = 0.030
PEDAL_ARRIBA_ANTES_S = 0.010
SEPARACION_MISMA_ALTURA_S = 0.005
VEL_CUANTIZADO = 80
PPQ = 480
# -------------------------------------------------------------------------------------


def _pulso(num, den):
    """Negras que dura un pulso: 1 en x/4, 0.5 en x/8 simple, 1.5 en compás compuesto x/8."""
    if den == 8 and num % 3 == 0 and num > 3:
        return 1.5
    return 4.0 / den


def cargar_carta(ruta):
    c = json.load(open(ruta, encoding='utf-8'))
    for k in ('obra', 'fuente', 'epoca', 'instrumento', 'tempo', 'frases'):
        if k not in c:
            raise ValueError('la carta no tiene «%s»' % k)
    if c['epoca'] not in ('barroco', 'clasico'):
        raise ValueError('epoca debe ser barroco o clasico')
    if c['instrumento'] not in ('piano', 'clave'):
        raise ValueError('instrumento debe ser piano o clave')
    c.setdefault('melodia', 'iguales')
    c.setdefault('pedal', 'nada')
    c.setdefault('entradas', [])
    c.setdefault('semilla', 0)
    c.setdefault('max_ms', 10 if c['instrumento'] == 'clave' else 15)
    return c


def _suave(p):
    p = min(1.0, max(0.0, p))
    return (1 - math.cos(math.pi * p)) / 2


def interpretar(notas, info, carta):
    """notas: lista de fuentes.cargar. Devuelve (resultado, pedal, stats). No modifica 'notas'."""
    rnd = random.Random(carta['semilla'])
    clave = carta['instrumento'] == 'clave'
    piano = not clave
    num, den = info['compas']
    npc = fuentes.negras_por_compas(num, den)
    pulso = _pulso(num, den)
    spb = 60.0 / carta['tempo']
    ncomp = info['compases']
    melodia = carta['melodia']
    voces = ('md', 'mi')

    fin = max(n['tiempo'] + n['duracion'] for n in notas)
    ult = max(n['tiempo'] for n in notas)
    f = carta.get('final')
    ret, tiem, ferm = 0.0, 0.0, False
    if f:
        ret, tiem, ferm = float(f.get('ritardando', 0)), float(f.get('tiempos', 0)), bool(f.get('fermata', False))
    b0 = min(fin - tiem, ult) if f else None  # inicio de la zona final

    def seg(b):
        """Tiempo de la rejilla (s) de una posición en negras; ritardando lineal en el tempo."""
        if b0 is None or b <= b0 or ret <= 0 or tiem <= 0:
            return b * spb
        x = b - b0
        r = ret
        return b0 * spb + (-spb * tiem / r) * math.log(1 - r * min(x, tiem) / tiem) + \
            (max(0.0, x - tiem) * spb / (1 - r))

    # ---- frases
    frases = []
    for fr in carta['frases']:
        a, z = fr['compases']
        ns = [n for n in notas if a <= n['compas'] <= z]
        if not ns:
            continue
        vm = 'mi' if melodia == 'mi' else 'md'
        cand = [n for n in ns if n['compas'] == fr.get('cumbre', a) and n['voz'] == vm] or \
               [n for n in ns if n['compas'] == fr.get('cumbre', a)]
        if cand:
            top = max(cand, key=lambda n: (n['altura'], -n['tiempo']))
            tc = top['tiempo']
        else:
            tc, top = (fr.get('cumbre', a) - 1) * npc, None
        medias = {}
        for v in voces:
            al = [n['altura'] for n in ns if n['voz'] == v]
            if al:
                medias[v] = sum(al) / len(al)
        frases.append({'a': a, 'z': z, 'dina': fr.get('dinamica', 'mf'), 'final': fr.get('final', 'enlaza'),
                       't0': min(n['tiempo'] for n in ns), 'te': max(n['tiempo'] for n in ns),
                       'tc': tc, 'top': top, 'cumbre': fr.get('cumbre', a), 'medias': medias})
    por_compas = {}
    for fr in frases:
        for c in range(fr['a'], fr['z'] + 1):
            por_compas[c] = fr

    # ---- voces ordenadas (para vecinos)
    seq = {v: sorted([n for n in notas if n['voz'] == v], key=lambda n: (n['tiempo'], n['altura'])) for v in voces}
    idx = {id(n): (v, k) for v in voces for k, n in enumerate(seq[v])}

    def previa(n):
        v, k = idx[id(n)]
        while k > 0:
            k -= 1
            if seq[v][k]['tiempo'] < n['tiempo'] - 1e-9:
                return seq[v][k]
        return None

    def siguiente(n):
        v, k = idx[id(n)]
        while k < len(seq[v]) - 1:
            k += 1
            if seq[v][k]['tiempo'] > n['tiempo'] + 1e-9:
                return seq[v][k]
        return None

    # notas que entran en "entradas": primeras 4 notas de la voz desde la entrada
    en_entrada = set()
    for e in carta['entradas']:
        ini = (e['compas'] - 1) * npc + e['tiempo']
        s = [n for n in seq[e['voz']] if n['tiempo'] >= ini - 1e-6]
        for n in s[:ENTRADA_NOTAS]:
            en_entrada.add(id(n))

    # ---- finales de frase con respiración / terminación suave
    respira = set()
    suave = set()
    nrespira = 0
    for fr in frases:
        if fr['final'] not in ('respira', 'cadencia'):
            continue
        vs = voces if melodia == 'iguales' or clave else (melodia,)
        for v in vs:
            ns = [n for n in seq[v] if fr['a'] <= n['compas'] <= fr['z']]
            if not ns:
                continue
            t = max(n['tiempo'] for n in ns)
            for n in [n for n in ns if n['tiempo'] == t]:
                if n['duracion'] <= 1 + 1e-9:
                    p = previa(n)
                    if p is not None and 1 <= p['altura'] - n['altura'] <= 2:
                        suave.add(id(n))
                if fr['z'] < ncomp:
                    respira.add(id(n))
    nrespira = len(respira)

    # ---- por nota
    res = []
    for n in sorted(notas, key=lambda n: (n['tiempo'], n['voz'], n['altura'])):
        fr = por_compas.get(n['compas'])
        pos = n['tiempo'] - (n['compas'] - 1) * npc
        ini_comp_beat = (pos % pulso) < 1e-6 or abs((pos % pulso) - pulso) < 1e-6
        # velocity
        base = DINAMICA_BASE[fr['dina']] if fr else DINAMICA_BASE['mf']
        v = float(base)
        if fr:
            t = n['tiempo']
            if t <= fr['tc']:
                p = (t - fr['t0']) / (fr['tc'] - fr['t0']) if fr['tc'] > fr['t0'] else 1.0
                v += ARCO_CUMBRE * _suave(p)
            else:
                p = (t - fr['tc']) / (fr['te'] - fr['tc']) if fr['te'] > fr['tc'] else 1.0
                v += ARCO_CUMBRE + (ARCO_FINAL - ARCO_CUMBRE) * _suave(p)
            m = fr['medias'].get(n['voz'])
            if m is not None:
                v += max(-CONTORNO_TOPE, min(CONTORNO_TOPE, (n['altura'] - m) * CONTORNO_FACTOR))
        fuerte = pos < 1e-6
        if fuerte:
            v += ACENTO_FUERTE
        elif num == 4 and den == 4 and abs(pos - 2) < 1e-6:
            v += ACENTO_TERCER_TIEMPO_4_4
        elif not ini_comp_beat:
            frac = (pos % pulso) / 0.25
            if n['duracion'] <= 0.25 + 1e-6 and abs(frac - round(frac)) < 1e-6 and round(frac) in (1, 3):
                v += ACENTO_SEMICORCHEA_2_4
            else:
                v += ACENTO_CONTRATIEMPO
        if piano and melodia in ('md', 'mi'):
            if n['voz'] == melodia:
                v += MELODIA_EXTRA
            else:
                v = base + (v - base) * ACOMP_ESCALA - ACOMP_BAJA
        if id(n) in en_entrada:
            v += ENTRADA_EXTRA
        p = previa(n)
        if p is not None and p['altura'] == n['altura'] and not fuerte:
            v += REPETIDA_EXTRA
        if id(n) in suave:
            v += TERMINACION_SUAVE
        v += rnd.uniform(-JITTER_VEL, JITTER_VEL)
        if clave:
            x = (min(max(v, CLAVE_REF_MIN), CLAVE_REF_MAX) - CLAVE_REF_MIN) / (CLAVE_REF_MAX - CLAVE_REF_MIN)
            v = CLAVE_VEL_MIN + x * (CLAVE_VEL_MAX - CLAVE_VEL_MIN)
        vel = int(round(v))
        vel = max(CLAVE_VEL_MIN, min(CLAVE_VEL_MAX, vel)) if clave else vel
        vel = max(1, min(VEL_TOPE, vel))

        # microtiempo (ms)
        ms = 0.0
        if piano and carta['epoca'] == 'clasico' and melodia in ('md', 'mi') and n['voz'] == melodia:
            if any(o['voz'] != n['voz'] and abs(o['tiempo'] - n['tiempo']) < 1e-6 for o in notas):
                ms -= ADELANTO_MELODIA_MS
        if fr and clave:
            if n['compas'] == fr['cumbre'] and fuerte and \
                    (melodia == 'iguales' or n['voz'] == (melodia if melodia in voces else 'md')):
                ms += CUMBRE_TARDE_CLAVE_MS
        elif fr and fr['top'] is n:
            ms += CUMBRE_TARDE_MS
        ms += rnd.uniform(-JITTER_MS, JITTER_MS)
        res.append({'n': n, 'vel': vel, 'ms': ms, 'pos': pos, 'fuerte': fuerte, 'fr': fr})

    maxms = float(carta['max_ms'])
    # ---- tiempos y duraciones
    dr = {'semicorchea': 0, 'corchea': 1, 'negra': 2}
    for r in res:
        n = r['n']
        b = n['tiempo']
        en_zona = b0 is not None and b >= b0 - 1e-9
        if not en_zona:
            r['ms'] = max(-maxms, min(maxms, r['ms']))
        grid = seg(b)
        r['grid'] = grid
        r['on'] = max(0.0, grid + r['ms'] / 1000.0)  # nada suena antes del inicio
        d = n['duracion']
        completa = seg(b + d) - grid
        if clave or carta['epoca'] == 'barroco':
            k = 'semicorchea' if d <= 0.375 else 'corchea' if d < 1 - 1e-9 else 'negra'
            art = ART_BARROCO[k]
            s = siguiente(n)
            if s is not None and abs(s['tiempo'] - (b + d)) < 1e-6 and abs(s['altura'] - n['altura']) > SALTO_SEMITONOS:
                art = min(art, ART_BARROCO_SALTO)
        else:
            art = ART_CLASICO_LARGA if d >= 2 - 1e-9 else ART_CLASICO
        if clave:
            art *= ART_CLAVE_EXTRA
        dur = completa * art
        if id(n) in respira:
            dur = min(dur, min(completa * RESP_FACTOR, completa - RESP_MENOS_S))
        if f and abs(b - ult) < 1e-9:
            dur = completa * (FERMATA_FACTOR if ferm else 1.0)
        dur = max(dur, min(MIN_SONANDO_S, completa))
        r['dur'] = dur

    # acorde final arpegiado (piano)
    if f and piano:
        ch = sorted([r for r in res if abs(r['n']['tiempo'] - ult) < 1e-9], key=lambda r: r['n']['altura'])
        if len(ch) > 1:
            for k, r in enumerate(ch):
                r['on'] = r['grid'] + k * ARPEGIO_MS / 1000.0
                r['ms'] = k * ARPEGIO_MS

    for r in res:
        r['off'] = r['on'] + r['dur']
    # misma altura en la misma voz: el final no pisa el siguiente inicio
    for v in voces:
        rs = sorted([r for r in res if r['n']['voz'] == v], key=lambda r: r['on'])
        for k, r in enumerate(rs):
            for s in rs[k + 1:]:
                if s['n']['altura'] == r['n']['altura'] and s['on'] > r['on']:
                    r['off'] = max(r['on'] + 0.001, min(r['off'], s['on'] - SEPARACION_MISMA_ALTURA_S))
                    break

    # ---- pedal (solo piano)
    pedal = []
    if piano and carta['pedal'] == 'ligero':
        iv = []
        for r in res:
            n, fr = r['n'], r['fr']
            if fr and n['compas'] == fr['z'] and r['fuerte'] and n['duracion'] >= 1 - 1e-9:
                abajo = r['on'] + PEDAL_ABAJO_S
                s = siguiente(n)
                arriba = (s_on(res, s) - PEDAL_ARRIBA_ANTES_S) if s is not None else r['off']
                if arriba > abajo:
                    iv.append([abajo, arriba])
        iv.sort()
        merged = []
        for a, z in iv:
            if merged and a <= merged[-1][1]:
                merged[-1][1] = max(merged[-1][1], z)
            else:
                merged.append([a, z])
        pedal = merged

    vels = [r['vel'] for r in res]
    stats = {'notas': len(res), 'vel_min': min(vels), 'vel_max': max(vels), 'respiraciones': nrespira,
             'pedales': len(pedal), 'zona_desde': b0, 'bpm': carta['tempo']}
    return res, pedal, stats


def s_on(res, nota):
    for r in res:
        if r['n'] is nota:
            return r['on']
    raise KeyError


def escribir_midis(notas, res, pedal, info, carta, dir_salida, id_):
    num, den = info['compas']
    tempo_us = int(round(60e6 / carta['tempo']))
    tick_s = lambda s: int(round(s * carta['tempo'] / 60.0 * PPQ))
    chan = {'md': 0, 'mi': 1}

    def pistas(eventos_por_voz, nombre):
        out = []
        for v, nom in (('md', 'MD'), ('mi', 'MI')):
            ev = [(0, 'nombre', nom)]
            if v == 'md':
                ev += [(0, 'tempo', tempo_us), (0, 'compas', num, den)]
            ev += eventos_por_voz[v]
            out.append(ev)
        return out

    # cuantizado
    evq = {'md': [], 'mi': []}
    for n in notas:
        a = int(round(n['tiempo'] * PPQ))
        z = int(round((n['tiempo'] + n['duracion']) * PPQ))
        evq[n['voz']] += [(a, 'on', chan[n['voz']], n['altura'], VEL_CUANTIZADO), (z, 'off', chan[n['voz']], n['altura'])]
    rq = os.path.join(dir_salida, id_ + '.cuantizado.mid')
    midi.escribir(midi.Midi(1, PPQ, pistas(evq, 'q')), rq)
    # interpretado
    evi = {'md': [], 'mi': []}
    for r in res:
        n = r['n']
        a = tick_s(r['on'])
        z = max(a + 1, tick_s(r['off']))
        evi[n['voz']] += [(a, 'on', chan[n['voz']], n['altura'], r['vel']), (z, 'off', chan[n['voz']], n['altura'])]
    for a, z in pedal:
        for v in ('md', 'mi'):
            evi[v] += [(tick_s(a), 'cc', chan[v], 64, 127), (tick_s(z), 'cc', chan[v], 64, 0)]
    ri = os.path.join(dir_salida, id_ + '.interpretado.mid')
    midi.escribir(midi.Midi(1, PPQ, pistas(evi, 'i')), ri)
    return rq, ri


def informe(id_, carta, info, stats, vstats, ok, errores, ruta):
    L = ['# Informe de interpretación: %s' % carta.get('titulo', id_), '',
         '- Obra: `%s` · fuente: `%s`' % (carta['obra'], carta['fuente']),
         '- Instrumento: %s · época: %s · tempo: %s negras/min · compás %d/%d' % (
             carta['instrumento'], carta['epoca'], carta['tempo'], info['compas'][0], info['compas'][1]),
         '- Notas: **%d** (las mismas del original; ninguna agregada, quitada ni cambiada de altura)' % stats['notas'],
         '- Rango de velocity: **%d–%d**' % (stats['vel_min'], stats['vel_max']),
         '- Desvío máximo de tiempo: **%.1f ms** (tope %s ms; fuera del ritardando final)' % (
             vstats['desvio_max_ms'], carta['max_ms']),
         '- Respiraciones: **%d**' % stats['respiraciones'],
         '- Pedal: %s (%d pedaladas)' % (carta['pedal'] if carta['instrumento'] == 'piano' else 'no aplica en clave',
                                          stats['pedales']),
         '- Final: %s' % (json.dumps(carta['final'], ensure_ascii=False) if carta.get('final') else 'sin ritardando'),
         '- Semilla: %s' % carta['semilla'], '']
    if carta.get('notas_del_interprete'):
        L += ['**Notas del intérprete:** ' + carta['notas_del_interprete'], '']
    L.append('## Verificación')
    if ok:
        L.append('**OK**: mismo número de notas, mismas alturas y orden por voz, inicios dentro de la rejilla '
                 '(±%s ms), sin deriva acumulada.' % carta['max_ms'])
    else:
        L.append('**FALLÓ**:')
        L += ['- ' + e for e in errores]
    open(ruta, 'w', encoding='utf-8').write('\n'.join(L) + '\n')


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('carta')
    ap.add_argument('--salida', default=os.path.join(RAIZ, 'partituras', 'interpretadas'))
    a = ap.parse_args(argv)
    carta = cargar_carta(a.carta)
    id_ = os.path.splitext(os.path.basename(a.carta))[0]
    fuente = carta['fuente'] if os.path.isabs(carta['fuente']) else os.path.join(RAIZ, carta['fuente'])
    notas, info = fuentes.cargar(fuente, carta.get('compas'))
    if 'tempo' not in carta and info.get('tempo_original'):
        carta['tempo'] = info['tempo_original']
    os.makedirs(a.salida, exist_ok=True)
    res, pedal, stats = interpretar(notas, info, carta)
    rq, ri = escribir_midis(notas, res, pedal, info, carta, a.salida, id_)
    ok, err, vst = ver.verificar(rq, ri, float(carta['max_ms']), stats['zona_desde'], fuente=notas)
    rep = os.path.join(a.salida, id_ + '.informe.md')
    informe(id_, carta, info, stats, vst, ok, err, rep)
    print('%s: %d notas, velocity %d-%d, desvío máx %.1f ms, %d respiraciones -> %s' % (
        id_, stats['notas'], stats['vel_min'], stats['vel_max'], vst['desvio_max_ms'], stats['respiraciones'],
        'VERIFICACIÓN OK' if ok else 'VERIFICACIÓN FALLÓ'))
    for e in err[:20]:
        print(' -', e)
    print('  ', rq, ri, rep, sep='\n   ')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
