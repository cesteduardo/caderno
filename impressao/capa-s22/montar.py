#!/usr/bin/env python3
"""Encarte para capa transparente do Galaxy S22 (base), em A4 e escala 1:1.

Uso:
    python3 montar.py                       # só o molde (contorno + câmera)
    python3 montar.py pintura.jpg           # pintura recortada no formato
    python3 montar.py pintura.jpg --girar 90 --foco 0.4 0.5 --zoom 1.1

Medidas em milímetros, vista de trás do aparelho (câmera no alto, à esquerda).
Imprima a 100% (sem "ajustar à página") e confira a régua de 100 mm.
"""
import argparse
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader

# ---- Galaxy S22 (SM-S901): 146,0 x 70,6 x 7,6 mm -------------------------
APARELHO = (70.6, 146.0)
FOLGA = 0.8            # o encarte fica 0,8 mm menor por lado: a capa curva nas bordas
RAIO = 9.5             # raio dos cantos do encarte

# Câmera (medida a partir do canto superior esquerdo do APARELHO, vista de trás).
# No S22 o módulo "contour cut" nasce da lateral esquerda: o recorte abre na borda.
MODULO = dict(x0=-12, x1=21.5, y0=-12, y1=47.0, r=9.0)
FLASH = dict(cx=27.0, cy=9.5, d=6.0)

LARG, ALT = APARELHO[0] - 2 * FOLGA, APARELHO[1] - 2 * FOLGA


def forma():
    """Contorno do encarte em mm (origem no canto inferior esquerdo do encarte):
    retângulo arredondado menos o módulo da câmera e o furo do flash."""
    from shapely.geometry import box, Point
    q = 64
    def ret(x0, y0, x1, y1, r):
        return box(x0 + r, y0 + r, x1 - r, y1 - r).buffer(r, quad_segs=q)
    corpo = ret(0, 0, LARG, ALT, RAIO)
    # câmera: do topo-esquerdo do aparelho para a origem do encarte
    m, f = MODULO, FLASH
    X = lambda x: x - FOLGA
    Y = lambda y: ALT + FOLGA - y
    modulo = ret(X(m['x0']), Y(m['y1']), X(m['x1']), Y(m['y0']), m['r'])
    flash = Point(X(f['cx']), Y(f['cy'])).buffer(f['d'] / 2, quad_segs=q)
    g = corpo.difference(modulo).difference(flash)
    return g.buffer(-0.8, quad_segs=q).buffer(0.8, quad_segs=q)  # adoça as quinas do recorte


FORMA = None


def silhueta(c, ox, oy):
    global FORMA
    FORMA = FORMA or forma()
    p = c.beginPath()
    aneis = [FORMA.exterior] + list(FORMA.interiors)
    for a in aneis:
        pts = list(a.coords)
        p.moveTo((ox + pts[0][0]) * mm, (oy + pts[0][1]) * mm)
        for x, y in pts[1:]:
            p.lineTo((ox + x) * mm, (oy + y) * mm)
        p.close()
    return p


def desenhar(c, ox, oy, img, args):
    if img:
        c.saveState()
        c.clipPath(silhueta(c, ox, oy), stroke=0, fill=0, fillMode=1)  # par-ímpar: fura a câmera
        iw, ih = img.getSize()
        if args.girar in (90, 270):
            iw, ih = ih, iw
        esc = max(LARG / iw, ALT / ih) * args.zoom      # cobre todo o encarte
        w, h = iw * esc, ih * esc
        fx, fy = args.foco
        x = ox - (w - LARG) * fx
        y = oy - (h - ALT) * (1 - fy)
        c.translate((x + w / 2) * mm, (y + h / 2) * mm)
        c.rotate(-args.girar)
        if args.girar in (90, 270):
            w, h = h, w
        c.drawImage(img, -w / 2 * mm, -h / 2 * mm, w * mm, h * mm)
        c.restoreState()
    # linha de corte
    c.setLineWidth(0.25)
    c.setStrokeGray(0.15)
    c.drawPath(silhueta(c, ox, oy), stroke=1, fill=0, fillMode=1)


def regua(c, x, y):
    c.setLineWidth(0.3)
    c.setStrokeGray(0)
    c.line(x * mm, y * mm, (x + 100) * mm, y * mm)
    for i in range(0, 101, 5):
        t = 3 if i % 10 == 0 else 1.6
        c.line((x + i) * mm, y * mm, (x + i) * mm, (y + t) * mm)
    c.setFont('Helvetica', 7)
    c.drawString(x * mm, (y - 4) * mm, '0')
    c.drawRightString((x + 100) * mm, (y - 4) * mm, '100 mm — confira com uma régua antes de recortar')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('imagem', nargs='?')
    ap.add_argument('-o', '--saida', default='capa-s22-A4.pdf')
    ap.add_argument('--girar', type=int, default=0, choices=(0, 90, 180, 270))
    ap.add_argument('--foco', type=float, nargs=2, default=(0.5, 0.5),
                    help='ponto da imagem que fica no centro do corte (0–1, 0–1; y de cima para baixo)')
    ap.add_argument('--zoom', type=float, default=1.0)
    ap.add_argument('--titulo', default='')
    args = ap.parse_args()

    img = ImageReader(args.imagem) if args.imagem else None
    c = canvas.Canvas(args.saida, pagesize=A4)
    c.setTitle('Encarte Galaxy S22 — A4 1:1')
    W, H = A4[0] / mm, A4[1] / mm

    gap = 14
    ox = (W - 2 * LARG - gap) / 2
    oy = H - 22 - ALT
    for i in range(2):                      # dois encartes: um de reserva
        desenhar(c, ox + i * (LARG + gap), oy, img, args)

    c.setFont('Helvetica-Bold', 9)
    c.setFillGray(0)
    c.drawString(ox * mm, (H - 14) * mm, 'Galaxy S22 · encarte para capa transparente · escala 1:1')
    c.setFont('Helvetica', 7.5)
    if args.titulo:
        c.drawRightString((W - ox) * mm, (H - 14) * mm, args.titulo)

    y = oy - 16
    regua(c, ox, y)
    notas = [
        'Imprima em A4 a 100% ("tamanho real"; desligue "ajustar à página"). A régua acima deve medir 100 mm.',
        f'Encarte {LARG:.1f} × {ALT:.1f} mm'.replace('.', ',') + f': o aparelho tem 70,6 × 146,0 mm, menos {str(FOLGA).replace(".", ",")} mm por lado para a curva da capa.',
        'Vista de trás: a câmera fica no alto, à esquerda. O recorte da câmera abre no canto, como o módulo do S22, que nasce da lateral.',
        'Primeiro teste em papel comum: recorte, ponha dentro da capa e confira câmera e cantos antes de gastar o papel bom.',
        'Papel: couché fosco 90–120 g. Mais grosso que isso pressiona o vidro e marca a capa.',
    ]
    for k, n in enumerate(notas):
        c.drawString(ox * mm, (y - 12 - k * 4.6) * mm, n)
    c.showPage()
    c.save()
    print('ok', args.saida)


if __name__ == '__main__':
    main()
