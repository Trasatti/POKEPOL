"""Sprites do elenco ampliado (rodada 2): caricatura a partir da foto (mesmo pipeline v4) ou ilustração genérica quando não há foto livre.
Uso: python tools/elenco2_sprites.py [id ...]   Saída em paleta de 128 cores, para conter o tamanho do jogo."""
import os, sys, json, random, concurrent.futures as cf
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import make_caricatures as mc, make_generic_caricatures as gc
ROOT = mc.ROOT; OUT = mc.OUT; W = os.path.join(HERE, 'work', 'crops2'); os.makedirs(W, exist_ok=True)
P = {k['id']: k for k in json.load(open(os.path.join(ROOT, 'tmp_work', 'r2_all.json'), encoding='utf-8'))}
GENERICO = {'olartemanha', 'darcyrosa', 'aliriocargo', 'duciobra', 'roncalli', 'jatemoradia'}   # foto livre só de grupo, de perfil ou de identidade incerta
FACE = {}
def pal(im): return im.quantize(128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
def spec(k):
    r = random.Random(k['id']); f = bool(k.get('fem'))
    return dict(skin=r.choice(['light', 'tan', 'tan', 'brown', 'pale']), hair=r.choice(['long', 'bob', 'bun'] if f else ['short', 'short', 'slick', 'bald', 'curly']), hc=r.choice(['black', 'dbrown', 'brown', 'gray', 'blonde' if f else 'gray']),
        glasses=r.choice([None, None, 'rect', 'round']), beard=None if f else r.choice([None, None, 'mustache', 'stubble', 'goatee']), expr=r.choice(['smug', 'worried', 'open', 'smile', 'frown']), shape=r.choice(['round', 'narrow', 'chubby']), female=f,
        suit=r.choice(['#23304f', '#3a3a46', '#2c3558', '#26263a', '#2a4a3a', '#4a2a38']), tie=r.choice(['#8a1f2d', '#2f6a8a', '#e0b030', '#5a8a3a', '#d8d8d0']), prop=k.get('prop') or 'papel')
def one(pid):
    k = P[pid]; src = os.path.join(HERE, 'fotos', pid + '.jpg')
    try:
        for view in ('front', 'back'):
            if pid not in GENERICO and os.path.exists(src):
                if view == 'front':
                    im = Image.open(src).convert('RGB'); fx, fy, fw, fh = FACE.get(pid) or mc.detect_face(im)
                    if pid in FACE or fw < .22 * min(im.size) or im.width > 1.5 * im.height:
                        cx, cy = fx + fw / 2, fy + fh / 2; cw, ch = fw * 4.2, fw * 5.2
                        im = im.crop((int(max(0, cx - cw / 2)), int(max(0, cy - ch * .42)), int(min(im.width, cx + cw / 2)), int(min(im.height, cy + ch * .58))))
                    im.save(os.path.join(W, pid + '.jpg'), quality=95)
                mc.FOTOS = W; art = dict(hair='bald' if k.get('bald') else 'short', hc='dark', acc=k.get('prop') or 'papel')
                if k.get('fem'): art['female'] = True
                s = mc.build(pid, art, dict(pokemon='', exaggerate='', trait=''), view)
            else: s = gc.build(pid, spec(k), view)
            pal(s).save(os.path.join(OUT, pid + ('_back' if view == 'back' else '') + '.png'), optimize=True)
        return pid, None
    except Exception as e: return pid, repr(e)[:120]
def sheet(ids, path):
    c = 150; cols = 12; sh = Image.new('RGB', (cols * c, ((len(ids) + cols - 1) // cols) * (c + 14)), (240, 238, 228)); d = ImageDraw.Draw(sh)
    for n, i in enumerate(ids):
        im = Image.open(os.path.join(OUT, i + '.png')).convert('RGBA').resize((c, c)); x, y = n % cols * c, n // cols * (c + 14); sh.paste(im, (x, y), im); d.text((x + 4, y + c), i, fill=(30, 30, 50))
    sh.save(path)
if __name__ == '__main__':
    ids = sys.argv[1:] or list(P); bad = []
    with cf.ProcessPoolExecutor(6) as ex:
        for pid, e in ex.map(one, ids):
            if e: bad.append((pid, e))
    ok = [i for i in ids if i not in dict(bad)]
    for n in range(0, len(ok), 72): sheet(ok[n:n + 72], os.path.join(HERE, 'work', f'elenco2_{n // 72}.png'))
    print(len(ok), 'ok; erros:', bad)
