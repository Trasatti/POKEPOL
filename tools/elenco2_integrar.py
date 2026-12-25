"""Integra o elenco ampliado (rodada 2) ao jogo. Idempotente: pode rodar de novo após mudar fatos ou exclusões.
Entradas (locais, fora do repositório): tmp_work/r2_all.json (pesquisa), tmp_work/verout_*.json (verificação independente).
Saídas: docs/politicos-rodada2.json, bloco RODADA 2 em web/js/data.js, web/data/balance.json, web/sprites/index.json e CREDITOS.md."""
import json, glob, os, random, re
from elenco2_sprites import GENERICO, OUT, ROOT
R = lambda *p: os.path.join(ROOT, *p)
rd = lambda p: json.load(open(p, encoding='utf-8'))
def wr(p, d): json.dump(d, open(p, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
AJUSTE = {   # casos cujo fato mudou na verificação: apelido e golpes acompanham o fato que permanece
 'valdomiro': dict(name='Valdomiro Cargo', moves=[('Calorão de Rio Preto', 'O mormaço tira um pouco de vida.'), ('Crachá em Comissão', 'Distribui crachás e confunde o alvo.'), ('Vassoura Municipal', 'Varre o campo e levanta poeira.'), ('Organograma Gigante', 'Um cargo puxa o outro até acertar o rival.'), ('Acórdão do TJ-SP', 'Golpe final com número de processo.')]),
 'pizzolote': dict(moves=[('Fatia Fina', 'Um pedacinho de dano.'), ('Borda Recheada', 'O rival escorrega no catupiry.'), ('Contrato de Pomerode', 'Ataque caseiro e bem temperado.'), ('Rodízio Catarinense', 'Passa batendo em sequência.'), ('Registro Indeferido', 'O TSE carimba o alvo.')]),
 'manegnelo': dict(name='Agnelotado', moves=[('Fita de Inauguração', 'Enrosca o alvo na fita antes do corte.'), ('Habite-se Relâmpago', 'Libera tudo tão rápido que o alvo se perde.'), ('Carimbo Duplo', 'Dois carimbos seguidos na testa do processo.'), ('Prédio Vazio', 'Dezesseis blocos sem ninguém caem de lado.'), ('Sentença do Centrad', 'Fecha o prédio em cima do adversário.')]),
 'beneditodom': dict(ultimo=('Decoração de Natal', 'Pisca-pisca, rena e contrato desabam juntos.')),
 'girotorno': dict(ultimo=('Rodovia MS-171', 'O trecho inteiro passa por cima do rival.')),
 'correacao': dict(ultimo=('Mensalão, Item Doze', 'O placar do plenário despenca sobre o alvo.')),
}
CARGO = {'rangelescola': 'Ex-deputado estadual (RJ)', 'traiando': 'Deputado estadual (PR); ex-presidente da Alep', 'dantedema': 'Ex-governador de Alagoas'}
CLASSE = {i: 'LAVAGEM' for i in ('kaeferado', 'gurgacz', 'tatico', 'janainnaleao')} | {i: 'PODER' for i in ('valdomiro', 'aliriocargo', 'magdatermal', 'dagopanfleto', 'adauto', 'bordigol', 'waiapi', 'irigaray', 'jalsercassado')}   # crime financeiro/fiscal; abuso do cargo
SEM_PARTIDO = {'edsonsegurado'}
P = rd(R('tmp_work', 'r2_all.json')); V = {}; dead = set()
for f in sorted(glob.glob(R('tmp_work', 'verout_*.json'))):
    d = rd(f); dead |= {x if isinstance(x, str) else x.get('nome', '') for x in d.pop('_falecidos', [])}; V.update({k: v for k, v in d.items() if isinstance(v, dict)})
FORA = {'bivarlaranja', 'gustinho'}   # além dos "remover" da verificação
keep, fora = [], []
for k in P:
    v = V.get(k['id'])
    if not v or v['acao'] == 'remover' or k['id'] in FORA or k['real'] in dead: fora.append((k['real'], (v or {}).get('motivo', 'sem verificação'))); continue
    if v['acao'] == 'corrigir':
        if v.get('fact'): k['fact'] = v['fact']
        if v.get('status'): k['status'] = v['status']
        if v.get('source') and v['source'] != k['source']: k['source2'], k['source'] = k['source'], v['source']
    if k['id'] in AJUSTE:
        a = AJUSTE[k['id']]; k['name'] = a.get('name', k['name']); k['moves'] = [dict(name=n, desc=d) for n, d in a['moves']] if 'moves' in a else k['moves'][:4] + [dict(name=a['ultimo'][0], desc=a['ultimo'][1])]
    k['cargo'] = CARGO.get(k['id'], k['cargo']); k['party'] = '' if k['id'] in SEM_PARTIDO else k['party']
    k['cls'] = CLASSE.get(k['id'], k['cls']); keep.append(k)
B = rd(R('web', 'data', 'balance.json')); velho = {i for i in B['politicos'] if B['politicos'][i].get('r2')}
for i in velho: del B['politicos'][i]
B['moves'] = {k: m for k, m in B['moves'].items() if not k.startswith('r2_')}
usados = {m['name'] for m in B['moves'].values()}
AB = ['verba', 'contato', 'pressao', 'recurso', 'blindagem', 'especialista', 'fujao', 'foro', 'imunidade', 'carteirada']
ST = dict(LAVAGEM=['congelado', 'investigado'], PROPINA=['investigado', 'preso'], DESVIO=['preso', 'investigado', 'congelado'], PODER=['queimado', 'vista'])
APOIO = dict(LAVAGEM=['planilha', 'suica', 'doleiro'], PROPINA=['mala', 'mesada', 'caixa2'], DESVIO=['tomaladaca', 'queiroz', 'emenda'], PODER=['disparo', 'odio', 'exterior'])
LV = [1, 20, 34]
for k in keep:
    r = random.Random('r2' + k['id']); c = k['cls']; cg = (k['cargo'] + ' ' + ' '.join(k['career'])).lower()
    alto = k['fed'] == 'senado' or 'governador' in cg or 'ministr' in cg
    tot = r.randint(400, 460) if alto else r.randint(345, 420) if k['fed'] else r.randint(305, 370)
    fis = r.random() < .5; w = [r.uniform(.85, 1.25) for _ in range(6)]; a, b = (1, 3) if fis else (3, 1); w[a] = max(w[a], w[b]) + .12; w[b] *= .8
    base = [max(32, round(tot * x / sum(w))) for x in w]; cat = 'fis' if fis else 'esp'; ef = r.sample(ST[c], 2)
    t5 = [('pow', 40), ('st', 0), ('pow', 60), ('pow', 78), ('pow', 92)]; learn = [[1, 'discurso']]
    for n, (mv, lvl) in enumerate(zip(k['moves'], [1, 6, 10, 20, 28])):
        kd, pw = t5[n]; key = f"r2_{k['id']}_{n + 1}"; d = mv['desc'].strip(); txt = d.lower(); m = dict(name=mv['name'], type=c, cat=cat, pow=pw, acc=[100, 100, 100, 95, 88][n], pp=[30, 20, 20, 15, 8][n], eff=None, chance=0, prio=0, desc=d if d[-1] in '.!?' else d + '.')
        if kd == 'st':
            e = 'confuso' if re.search(r'confund|desorient|tont', txt) else 'accdown' if re.search(r'fuma|vis[ãa]|cega|ofusca|luz|poeira', txt) else 'defup' if re.search(r'escud|defesa|blind|protege|esquiv|desvi', txt) else 'vista' if re.search(r'dorm|cochil|trava|perde a vez|suspens|para para', txt) else r.choice(['atkdown', 'spedown', 'spddown', 'defup', 'speup'])
            m.update(cat='status', eff=e, chance=100, acc=80 if e == 'vista' else 90 if e == 'confuso' else 100)
        elif re.search(r'recupera|suga|drena|retira \d', txt): m.update(eff='drain', chance=100, pow=min(pw, 75))
        elif n == 3: m.update(eff=ef[0], chance=15)
        elif n == 4: m.update(eff=ef[1], chance=25)
        B['moves'][key] = m; learn.append([lvl, key])
    outra = r.choice([x for x in APOIO if x != c]); learn.append([15, r.choice(APOIO[outra])]); learn.sort(key=lambda x: x[0])
    car = [dict(rank=x, lvl=LV[i]) for i, x in enumerate(k['career'][:3])] or [dict(rank='Político', lvl=1)]
    ab = 'delator' if re.search(r'dela[çt]|colabora', k['fact'].lower()) else r.choice(AB)
    B['politicos'][k['id']] = dict(base=base, exp=round(sum(base) * .335), career=car, ability=ab, learn=learn, r2=1)
json.dump(B, open(R('web', 'data', 'balance.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False)
q = lambda s: json.dumps(s, ensure_ascii=False)
bloco = '// --- RODADA 2 (gerado por tools/elenco2_integrar.py a partir de docs/politicos-rodada2.json; não editar à mão) ---\n' + ''.join(
    f"  {{ id: {q(k['id'])}, name: {q(k['name'])}, short: {q(k['real'])}, real: {q(k['real'])}, uf: {q(k['uf'])}, types: [{q(k['cls'])}], base: [60, 60, 60, 60, 60, 60], zone: 0, w: 0,\n    learn: [[1, 'discurso'], [1, 'propina']], art: {{ hair: {q('long' if k.get('fem') else 'short')}, hc: 'dark' }},\n    fact: {q(k['fact'])} }},\n" for k in keep) + '// --- FIM RODADA 2 ---\n'
f = R('web', 'js', 'data.js'); s = open(f, 'rb').read().decode('utf-8'); nl = '\r\n' if '\r\n' in s else '\n'; s = s.replace('\r\n', '\n')
s = re.sub(r'// --- RODADA 2 .*?// --- FIM RODADA 2 ---\n', '', s, flags=re.S)
i = s.index('\n];\n// Ordem do Polidex') + 1; s = s[:i] + bloco + s[i:]
open(f, 'wb').write(s.replace('\n', nl).encode('utf-8'))
wr(R('docs', 'politicos-rodada2.json'), [{x: k.get(x, '') for x in ('id', 'name', 'real', 'uf', 'party', 'cargo', 'cls', 'status', 'fact', 'source', 'source2')} for k in keep])
ids = {k['id'] for k in keep}; todos = {k['id'] for k in P}
idx = [n for n in rd(R('web', 'sprites', 'index.json')) if n.removesuffix('_back') not in todos]
for i in [k['id'] for k in keep]: idx += [i, i + '_back']
json.dump(idx, open(R('web', 'sprites', 'index.json'), 'w', encoding='utf-8'))
for i in todos - ids:
    for n in (i, i + '_back'):
        if os.path.exists(os.path.join(OUT, n + '.png')): os.remove(os.path.join(OUT, n + '.png'))
M = rd(R('tools', 'work', 'elenco2_meta.json')); f = R('web', 'sprites', 'CREDITOS.md'); s = open(f, encoding='utf-8').read().split('\n## Elenco ampliado (rodada 2)')[0].rstrip() + '\n'
foto = [k for k in keep if k['id'] in M and k['id'] not in GENERICO]; gen = [k['id'] for k in keep if k not in foto]
s += '\n## Elenco ampliado (rodada 2)\n\n| id | pessoa | foto (fonte) | licença/crédito |\n|---|---|---|---|\n' + ''.join(f"| {k['id']} | {k['real']} | {M[k['id']]['url']} | {M[k['id']]['lic']} |\n" for k in foto) + '\nIlustração genérica, sem foto (não retrata o rosto real): ' + ', '.join(gen) + '.\n'
open(f, 'w', encoding='utf-8', newline='\n').write(s)
print(len(keep), 'integrados;', len(foto), 'com foto;', len(gen), 'genéricos; fora:'); [print('  ', *x) for x in fora]
c = {}
for k in keep: c[k['cls']] = c.get(k['cls'], 0) + 1
print(c)
