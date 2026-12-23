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

if __name__ == '__main__':
    c, h, s, pose, bx, by, esc = sys.argv[1:8]
    print(json.dumps(main(c, h, s, pose, float(bx), float(by), float(esc)), indent=1))
