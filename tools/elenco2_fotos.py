"""Fotos-base do elenco ampliado (rodada 2): Câmara/Senado pelo id oficial; na falta, imagem de licença livre da Wikipédia/Commons.
Uso: python tools/elenco2_fotos.py   Lê tmp_work/r2_all.json e tmp_work/r2_match.json; grava tools/fotos/{id}.jpg e tools/work/elenco2_meta.json"""
import json, os, re, io, time, urllib.request, urllib.parse, concurrent.futures as cf
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); F = os.path.join(HERE, 'fotos'); MP = os.path.join(HERE, 'work', 'elenco2_meta.json')
UA = {'User-Agent': 'Mozilla/5.0 (compatible; image-fetch)'}
MANUAL = {'Edson Giroto': 160562, 'Valdir Rossoni': 178935, 'José Tatico': 74289, 'Protógenes Queiroz': 160606, 'Dagoberto Nogueira': 141411, 'Juvenil Alves': 141477}
def get(u):
    for i in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=12).read()
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(4 * (i + 1))
    raise RuntimeError('429')
P = json.load(open(os.path.join(ROOT, 'tmp_work', 'r2_all.json'), encoding='utf-8')); M = json.load(open(os.path.join(ROOT, 'tmp_work', 'r2_match.json'), encoding='utf-8'))
meta = json.load(open(MP, encoding='utf-8')) if os.path.exists(MP) else {}
def save(pid, b):
    im = Image.open(io.BytesIO(b)).convert('RGB')
    if min(im.size) < 80: raise ValueError('pequena')
    im.save(os.path.join(F, pid + '.jpg'), quality=95); return im.size
def official(k):
    if k['id'] in meta: return
    m = [(a, b) for a, b, *_ in M.get(k['id'], [])]
    if k['real'] in MANUAL: m = [('cam', MANUAL[k['real']])]
    for src, i in sorted(m, key=lambda x: x[0] != 'cam'):
        u = f'https://www.camara.leg.br/internet/deputado/bandep/{i}.jpg' if src == 'cam' else f'https://www.senado.leg.br/senadores/img/fotos-oficiais/senador{i}.jpg'
        try: meta[k['id']] = dict(src=src, rid=i, url=u, size=save(k['id'], get(u)), lic='Agência Câmara, uso livre com crédito' if src == 'cam' else 'Agência Senado, uso livre com crédito'); return
        except Exception as e: err = e
def dump(): json.dump(meta, open(MP, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def api(host, **q): return json.loads(get(f'https://{host}/w/api.php?format=json&action=query&' + urllib.parse.urlencode(q)))['query']
def wiki_all():
    miss = [k for k in P if k['id'] not in meta]; pg = {}
    for b in range(0, len(miss), 20):
        q = api('pt.wikipedia.org', redirects=1, prop='pageimages|extracts', piprop='name', pilicense='free', pilimit=50, exlimit=20, exintro=1, explaintext=1, titles='|'.join(k['real'] for k in miss[b:b + 20]))
        rd = {r['from']: r['to'] for r in q.get('redirects', [])}; by = {p['title']: p for p in q['pages'].values()}
        for k in miss[b:b + 20]:
            p = by.get(rd.get(k['real'], k['real']))
            if p and 'pageimage' in p and re.search(r'pol[ií]tic|prefeit|deputad|senador|governador', p.get('extract', ''), re.I): pg[k['id']] = p
    fs = sorted({p['pageimage'] for p in pg.values()}); info = {}
    for b in range(0, len(fs), 40):
        q = api('commons.wikimedia.org', prop='imageinfo', iiprop='url|extmetadata', iiurlwidth=640, titles='|'.join('File:' + x for x in fs[b:b + 40]))
        for p in q['pages'].values():
            if 'imageinfo' in p: info[p['title'][5:].replace(' ', '_')] = p['imageinfo'][0]
    def one(it):
        pid, p = it; ii = info.get(p['pageimage'].replace(' ', '_'))
        if not ii: return
        e = ii['extmetadata']; lic = e.get('LicenseShortName', {}).get('value', '')
        if not re.search(r'CC|domain|Attribution', lic, re.I): return
        try: meta[pid] = dict(src='commons', url=ii['descriptionurl'], lic=lic + ' - ' + re.sub('<[^>]+>', '', e.get('Artist', {}).get('value', '')).strip()[:80], title=p['title'], x=p['extract'][:160], size=save(pid, get(ii.get('thumburl') or ii['url'])))
        except Exception as er: print('wiki', pid, er)
    with cf.ThreadPoolExecutor(3) as ex: list(ex.map(one, pg.items()))
with cf.ThreadPoolExecutor(16) as ex: list(ex.map(official, P))
dump(); print('oficiais', len(meta), flush=True); wiki_all()
json.dump(meta, open(MP, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
c = {}
for v in meta.values(): c[v['src']] = c.get(v['src'], 0) + 1
print(c, len(P)); print('sem foto:', [(k['id'], k['real'], k['fed']) for k in P if k['id'] not in meta]); print([(k, v['title'], v['x'][:80]) for k, v in meta.items() if v['src'] == 'commons'])
