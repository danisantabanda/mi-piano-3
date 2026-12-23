#!/usr/bin/env python3
"""Puente de personajes: arma cuadros completos y hojas.json para el motor de Mi Piano (el motor no cambia).
Fuentes: hoja Gemini sobre verde (croma propio), cuadros ya cortados, o piezas (pendiente).
Bocas: se sobreponen por código desde la hoja de caras (un ancla por pose). Solo sirve en poses de frente.
Uso: academia_a_hojas.py <cuadro.webp> <hoja_caras.jpg> <salida/> pose boca_x boca_y escala"""
import sys, json
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

def croma(im):
    """Quita el verde puro de Gemini y limpia el derrame del borde. Devuelve RGBA."""
    a = np.asarray(im.convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    v = g - np.maximum(r, b); alfa = np.clip(1 - (v - 40) / 80, 0, 1)
    a[..., 1] = np.where((v > 10) & (alfa > 0), np.minimum(g, np.maximum(r, b)), g)
    return Image.fromarray(np.dstack([a, alfa * 255]).astype('uint8'))

# centro de cada celda de la hoja de caras (px de la hoja de 2048) y visema que ofrece; la boca está ~ (0, +65) bajo el centro de la nariz
CELDAS = {'mbp': (360, 466), 'a': (1023, 472), 'e': (1685, 479), 'o': (1023, 1138), 'u': (1685, 1138), 'i': (360, 1138)}
MAPA = {'cerrada': 'mbp', 'abierta': 'a', 'media-e': 'e', 'media-o': 'o'}

def parche(hoja, centro, rx=95, ar=40, ab=80):
    """Solo la zona de la boca (no ojos ni nariz), con borde suave."""
    cx, cy = centro; p = hoja.crop((cx - rx, cy - ar, cx + rx, cy + ab)); ry = (ar + ab) // 2
    m = Image.new('L', p.size, 0); ImageDraw.Draw(m).ellipse((8, 4, 2 * rx - 8, 2 * ry - 4), fill=255)
    p.putalpha(m.filter(ImageFilter.GaussianBlur(9))); return p

def main(cuadro, caras, salida, pose, bx, by, esc):
    base = Image.open(cuadro).convert('RGBA'); hoja = croma(Image.open(caras))
    salida = Path(salida); salida.mkdir(parents=True, exist_ok=True); cuadros = []
    for boca, v in MAPA.items():
        im = base.copy(); p = parche(hoja, CELDAS[v]); p = p.resize((round(p.width * esc), round(p.height * esc)), Image.LANCZOS)
        im.alpha_composite(p, (round(bx - 95 * esc), round(by - 40 * esc)))
        nombre = f'{pose}-{boca}.webp'; im.save(salida / nombre, quality=92)
        cuadros.append({'archivo': nombre, 'pose': pose, 'boca': boca.split('-')[0], 'ojos': 'abiertos'})
    return cuadros


# ---- ojos cerrados (hoja de ojos, celda «cerrados»): centro entre los ojos y separación en px de la hoja
OJOS = {'hoja': 'bach-4.jpg', 'centro': (1720, 318), 'sep': 115}

def parche_ojos(hoja, rx=100, ar=36, ab=32):
    cx, cy = OJOS['centro']; p = hoja.crop((cx - rx, cy - ar, cx + rx, cy + ab))
    m = Image.new('L', p.size, 0); ImageDraw.Draw(m).rounded_rectangle((3, 3, 2 * rx - 3, ar + ab - 3), radius=22, fill=255)
    p.putalpha(m.filter(ImageFilter.GaussianBlur(2.5))); return p

def con_ojos_cerrados(base, hoja_ojos, ex, ey, sep):
    esc = sep / OJOS['sep']; p = parche_ojos(hoja_ojos); p = p.resize((round(p.width * esc), round(p.height * esc)), Image.LANCZOS)
    im = base.copy(); im.alpha_composite(p, (round(ex - 100 * esc), round(ey - 36 * esc))); return im

# ---- construcción de hojas.json desde una ficha de fuentes
def construir(ficha, raiz):
    """ficha: {id, pie:[x,y], salida, poses:[{pose, fuente:'cuadro'|'hoja'|'piezas', archivo, frente:bool, boca:[x,y,esc], ojos:[x,y,sep]}]}
    Fuentes: 'cuadro' = lámina ya cortada (webp con alfa); 'hoja' = jpg sobre verde (croma + recorte a lienzo); 'piezas' = pendiente."""
    raiz = Path(raiz); sal = raiz / ficha['salida']; sal.mkdir(parents=True, exist_ok=True)
    caras = croma(Image.open(raiz / ficha['hoja_caras'])) if ficha.get('hoja_caras') else None; hojo = croma(Image.open(raiz / ficha['hoja_ojos'])) if ficha.get('hoja_ojos') else None
    cuadros = []; alto = 0; ancho = 0
    for po in ficha['poses']:
        if po['fuente'] == 'listos':  # cuadros ya hechos por Diseño: <pose>-<boca>[-ojos-cerrados].webp, se copian tal cual
            import shutil
            for f in sorted((raiz / po['dir']).glob(po['pose'] + '-*.webp')):
                r = f.stem[len(po['pose']) + 1:]; ojos = 'cerrados' if r.endswith('-ojos-cerrados') else 'abiertos'; boca = r.replace('-ojos-cerrados', '')
                vista = 'frente' if po['pose'] in ('frente', 'libro', 'escribe', 'rodillas') else po['pose'] if po['pose'] == 'tres-cuartos' else 'frente'
                shutil.copy(f, sal / f.name); cuadros.append({'archivo': f.name, 'pose': 'de-pie' if po['pose'] == 'frente' else po['pose'], 'vista': vista, 'boca': boca if boca in ('cerrada', 'media', 'abierta') else 'cerrada', 'ojos': ojos, **({'variante': boca} if boca == 'sonrie' else {})})
                if not alto: im0 = Image.open(f); ancho, alto = im0.size; bb0 = im0.getchannel('A').getbbox(); ficha['_vis'] = max(ficha.get('_vis', 0), bb0[3] - bb0[1]); ficha['_anc'] = max(ficha.get('_anc', 0), bb0[2] - bb0[0])
            continue
        if po['fuente'] == 'piezas': raise SystemExit('fuente «piezas» pendiente (títere por capas, ver academia/personaje@1)')
        base = Image.open(raiz / po['archivo']).convert('RGBA') if po['fuente'] == 'cuadro' else croma(Image.open(raiz / po['archivo']))
        ancho, alto = base.size; bb = base.getchannel('A').getbbox(); ficha['_vis'] = max(ficha.get('_vis', 0), bb[3] - bb[1]); ficha['_anc'] = max(ficha.get('_anc', 0), bb[2] - bb[0])
        variantes = []
        if po.get('frente') and po.get('boca'):
            bx, by, esc = po['boca']
            for boca, v in MAPA.items():
                im = base.copy(); q = parche(caras, CELDAS[v]); q = q.resize((round(q.width * esc), round(q.height * esc)), Image.LANCZOS)
                im.alpha_composite(q, (round(bx - 95 * esc), round(by - 40 * esc))); variantes.append((boca, 'abiertos', im))
            if po.get('ojos'):
                ex, ey, sep = po['ojos']; variantes.append(('cerrada', 'cerrados', con_ojos_cerrados(variantes[0][2], hojo, ex, ey, sep)))
        else:
            variantes.append(('cerrada', 'abiertos', base))  # sin boca por código: la hoja de bocas por Gemini la da Diseño
        for boca, ojos, im in variantes:
            nom = f"{po['pose']}-{boca}" + ('-ojoscerrados' if ojos == 'cerrados' else '') + '.webp'; im.save(sal / nom, quality=92)
            cuadros.append({'archivo': nom, 'pose': po['pose'], 'boca': boca.split('-')[0], 'ojos': ojos})
    hj = {'id': ficha['id'], 'ancho': ancho, 'alto': alto, 'altoVisible': ficha['_vis'], 'anchoVisible': ficha.get('_anc', ancho), 'pie': ficha['pie'], 'base': {'vista': 'frente', 'pose': 'de-pie'}, 'cuadros': cuadros}
    (sal / 'hojas.json').write_text(json.dumps(hj, indent=1, ensure_ascii=False)); return hj

if __name__ == '__main__':
    if len(sys.argv) in (3, 4) and sys.argv[1] == '--ficha':
        f = json.loads(Path(sys.argv[2]).read_text()); h = construir(f, sys.argv[3] if len(sys.argv) > 3 else Path(sys.argv[2]).parent); print(len(h['cuadros']), 'cuadros en', f['salida'])
    else:
        c, h, s2, pose, bx, by, esc = sys.argv[1:8]; print(json.dumps(main(c, h, s2, pose, float(bx), float(by), float(esc)), indent=1))
