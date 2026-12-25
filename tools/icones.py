"""Gera os ícones PNG do aplicativo a partir do desenho de web/icon.svg (grade de 64 x 64)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

WEB = Path(__file__).resolve().parent.parent / 'web'
AZUL = '#1e3a78'
FORMAS = [((12, 12, 52, 52), '#f8f8f0'), ((12, 12, 52, 26), '#14295a'), ((12, 29, 52, 32), '#8888a0'),
          ((25, 34, 39, 48), '#f4c430'), ((29, 38, 35, 44), AZUL)]


def fonte(px):
    for nome in ('courbd.ttf', 'consolab.ttf', 'DejaVuSansMono-Bold.ttf'):
        try:
            return ImageFont.truetype(nome, px)
        except OSError:
            pass
    raise SystemExit('Nenhuma fonte monoespaçada em negrito encontrada.')


def icone(lado, cantos, escala=1.0):
    """cantos: fundo arredondado e transparente fora dele; escala: tamanho do desenho em relação ao original."""
    n = 2048
    im = Image.new('RGBA', (n, n), (0, 0, 0, 0) if cantos else AZUL)
    d = ImageDraw.Draw(im)
    if cantos:
        d.rounded_rectangle((0, 0, n - 1, n - 1), n * 12 / 64, fill=AZUL)
    k = n / 64 * escala
    p = lambda v: n / 2 + (v - 32) * k
    for (x0, y0, x1, y1), cor in FORMAS:
        d.rectangle((p(x0), p(y0), p(x1) - 1, p(y1) - 1), fill=cor)
    d.text((p(32), p(19.2)), 'PF', font=fonte(round(12 * k)), fill='#f4c430', anchor='mm')
    im = im.resize((lado, lado), Image.LANCZOS)
    return im if cantos else im.convert('RGB')


for nome, im in {
    'icon-180.png': icone(180, False, 1.2),        # iPhone: fundo opaco; o sistema arredonda
    'icon-192.png': icone(192, True),
    'icon-512.png': icone(512, True),
    'icon-maskable-512.png': icone(512, False, 0.88),  # desenho dentro do círculo seguro (raio de 40%)
}.items():
    im.save(WEB / nome, optimize=True)
    print(nome, im.size, im.mode, (WEB / nome).stat().st_size, 'bytes')
