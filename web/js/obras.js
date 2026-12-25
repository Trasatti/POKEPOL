// POKÉPOL — obras interditadas: as "cavernas" do jogo. Obras públicas reais, investigadas ou auditadas (fatos e fontes em
// docs/obras.md); chefões e vigias são fictícios. Cada uma tem três andares e cobertura, políticos raros e mais fortes,
// e o laudo dela libera o ginásio da capital.
const OBRAS = [
  {"id": "ponte_guaiba", "name": "Nova Ponte do Guaíba (alças de acesso)", "nick": "Ponte Meia-Boca do Guaíba", "city": "porto_alegre", "uf": "RS", "order": 3, "kind": "ponte", "fact": "Inaugurada em 2020 sem as quatro alças de acesso. MPF e DPU cobram na Justiça o reassentamento de famílias; a prefeitura de Porto Alegre aciona o Dnit por erro de execução.", "signs": ["Alça em breve. Breve desde 2020.", "Retorno a 40 km. Leve um lanche.", "Ponte inaugurada: falta só o resto."], "boss": {"name": "Engenheiro Alcino Quase", "title": "Mestre das Alças Imaginárias", "line": "A ponte está pronta. O acesso é um detalhe filosófico!", "lose": "Vou ter que terminar a alça... e logo agora que me apeguei ao barranco."}, "guards": [{"name": "Zé do Cone", "title": "Vigia do Desvio", "line": "Daqui ninguém passa. Nem a obra.", "lose": "Derrubaram meu cone de estimação."}, {"name": "Marlene Carimbo", "title": "Fiscal do Protocolo", "line": "Seu acesso está em análise.", "lose": "Deferido... contra a minha vontade."}, {"name": "Tonho Retorno", "title": "Guia do Caminho Longo", "line": "Por aqui são só três horas a mais!", "lose": "Acabei me perdendo no meu próprio desvio."}]},
  {"id": "rodoanel_norte", "name": "Rodoanel Mario Covas, Trecho Norte", "nick": "Túnel do Rodo-Enrola", "city": "sao_paulo", "uf": "SP", "order": 4, "kind": "tunel", "fact": "Obra de 2013 investigada pela PF e auditada pelo TCU, que em 2026 apontou superfaturamento de R$ 133 mi no lote 2. Parada por anos; 1º trecho aberto em dez/2025.", "signs": ["Luz no fim do túnel: licitação em andamento.", "Rocha inesperada. De novo. No orçamento.", "Aditivo à direita, aditivo à esquerda."], "boss": {"name": "Tatuzão Aditivo", "title": "Senhor das Escavações Sem Fim", "line": "Cada metro que eu cavo, o preço dobra!", "lose": "Fim do túnel... e não tem mais aditivo."}, "guards": [{"name": "Nivaldo Rocha-Surpresa", "title": "Geólogo de Ocasião", "line": "Ninguém esperava pedra numa montanha!", "lose": "Agora a surpresa fui eu."}, {"name": "Dona Planilha", "title": "Guardiã da Célula Oculta", "line": "Essa linha aqui você não vai abrir.", "lose": "Reexibiram minhas colunas!"}, {"name": "Betinho Britadeira", "title": "Operador do Barulho", "line": "Não te escuto, estou medindo serviço!", "lose": "Desligaram da tomada."}]},
  {"id": "angra_3", "name": "Usina Nuclear Angra 3", "nick": "Usina Angra Quem Sabe", "city": "rio_de_janeiro", "uf": "RJ", "order": 5, "kind": "usina", "fact": "Obra alvo da Lava Jato em 2015 (PF e MPF apuraram propina e cartel) e parada desde então. Em 2026, com 65% executados, o TCU deu prazo até meados de 2027 para decidir o futuro.", "signs": ["Reator em fase de reflexão.", "Decisão adiada para depois da decisão.", "Peças guardadas com carinho desde o século passado."], "boss": {"name": "Doutor Isótopo Parado", "title": "Barão da Meia-Vida", "line": "Minha obra tem meia-vida: nunca passa da metade!", "lose": "Fui desligado antes mesmo de ligar."}, "guards": [{"name": "Cátia Comitê", "title": "Secretária da Próxima Reunião", "line": "Vamos remarcar esta batalha.", "lose": "Decidiram. Que horror."}, {"name": "Seu Mofo", "title": "Zelador do Almoxarifado", "line": "Essa bomba d'água é mais velha que você!", "lose": "Venceu a garantia... e eu também."}, {"name": "Geraldo Gêiser", "title": "Contador de Radiação", "line": "Bip. Bip. Bip. Isso é o taxímetro da obra.", "lose": "Bip... final."}]},
  {"id": "canal_sertao", "name": "Canal do Sertão Alagoano", "nick": "Canal da Gota Prometida", "city": "maceio", "uf": "AL", "order": 10, "kind": "canal", "fact": "Canal adutor iniciado há décadas; o TCU apontou sobrepreço e superfaturamento em trechos e chegou a reter pagamentos. Quatro trechos prontos; o 5º seguia em obras em 2026.", "signs": ["A água chega no próximo trecho.", "Proibido nadar. Também não há onde.", "Cada curva, um aditivo refrescante."], "boss": {"name": "Coronel Torneira Seca", "title": "Dono do Registro", "line": "Água aqui só depois do próximo aditivo!", "lose": "Abriram o registro... que vergonha."}, "guards": [{"name": "Chico Balde", "title": "Carregador Oficial", "line": "Enquanto não chega o canal, eu cobro o frete.", "lose": "Meu balde furou."}, {"name": "Lurdinha Miragem", "title": "Relações Públicas", "line": "Olha lá, água! Ali! Mais adiante!", "lose": "Evaporei."}, {"name": "Tião Retroescavadeira", "title": "Cavador de Trecho", "line": "Cavo, paro, cobro e cavo de novo.", "lose": "Atolei na própria vala."}]},
  {"id": "abreu_lima", "name": "Refinaria Abreu e Lima (2º trem)", "nick": "Refinaria Abre e Gasta", "city": "recife", "uf": "PE", "order": 11, "kind": "refinaria", "fact": "Refinaria da Petrobras marcada pela Lava Jato e por auditorias do TCU sobre sobrepreço. O 2º trem ficou parado por anos; as obras foram retomadas, com conclusão prevista para 2029.", "signs": ["Orçamento inflamável. Não acenda.", "Trem 2: aguardando o maquinista.", "Destilamos petróleo e paciência."], "boss": {"name": "Barão do Barril Elástico", "title": "Magnata do Orçamento", "line": "Meu barril cabe quanto dinheiro você quiser!", "lose": "Estourou o barril... e o sigilo."}, "guards": [{"name": "Valdo Válvula", "title": "Operador do Vazamento", "line": "Aqui só vaza verba.", "lose": "Fecharam minha válvula."}, {"name": "Sueli Sobrepreço", "title": "Orçamentista Criativa", "line": "Esse parafuso custa o mesmo que um carro. É premium.", "lose": "Fizeram cotação. Que golpe baixo!"}, {"name": "Nelson Maçarico", "title": "Soldador de Aditivos", "line": "Soldo um contrato no outro e ninguém vê a emenda.", "lose": "Apagou minha chama."}]},
  {"id": "acquario_ceara", "name": "Acquario Ceará (futuro Campus Iracema da UFC)", "nick": "Aquário Sem Peixe", "city": "fortaleza", "uf": "CE", "order": 14, "kind": "museu", "fact": "Aquário parado após consumir ao menos R$ 130 mi; o MP do Ceará moveu ações sobre a contratação sem licitação e o TCE cobrou solução. Doado à UFC em 2024, vira campus até 2028.", "signs": ["Não alimente os peixes. Que peixes?", "Tubarões em processo licitatório.", "Mergulhe fundo no esqueleto de concreto."], "boss": {"name": "Capitão Aquário Vazio", "title": "Almirante do Tanque Seco", "line": "Meus peixes são invisíveis, e a nota fiscal também!", "lose": "Glub... afundei no seco."}, "guards": [{"name": "Peixoto Holograma", "title": "Tratador Virtual", "line": "Curta nosso tubarão em realidade imaginária.", "lose": "Caiu o wi-fi."}, {"name": "Dirce Maresia", "title": "Guardiã da Ferrugem", "line": "Essa ferrugem é patrimônio!", "lose": "Passaram zarcão em mim."}, {"name": "Juca Snorkel", "title": "Mergulhador de Entulho", "line": "Já achei até orçamento antigo aqui embaixo.", "lose": "Fiquei sem ar e sem verba."}]},
  {"id": "premium_1", "name": "Refinaria Premium I (Bacabeira)", "nick": "Refinaria Fantasma Premium", "city": "sao_luis", "uf": "MA", "order": 16, "kind": "refinaria", "fact": "Refinaria abandonada pela Petrobras em 2015 ainda na fase inicial; a baixa contábil das Premium I e II foi de R$ 2,8 bi, e o TCU calculou perdas de R$ 3,8 bi.", "signs": ["Aqui será a maior refinaria. Será.", "Terraplenagem premium: o nada bem nivelado.", "Cuidado: pedra fundamental solitária."], "boss": {"name": "Visconde da Pedra Fundamental", "title": "Assombração do Lançamento", "line": "Inaugurei a pedra! Para que construir o resto?", "lose": "Levaram minha pedra... era tudo que eu tinha."}, "guards": [{"name": "Fantasma Terraplenildo", "title": "Alisador do Vazio", "line": "Nivelei o terreno. Dez vezes. Faturado.", "lose": "Nasceu mato em mim."}, {"name": "Rita Maquete", "title": "Zeladora da Miniatura", "line": "Na maquete ficou uma beleza!", "lose": "Pisaram na minha torre de isopor."}, {"name": "Bento Coquetel", "title": "Mestre de Cerimônias", "line": "Trouxe a fita para cortar. Só falta a obra.", "lose": "Cortaram minha verba de salgadinho."}]},
  {"id": "vlt_cuiaba", "name": "VLT de Cuiabá e Várzea Grande (hoje BRT)", "nick": "VLT Que Virou Ônibus", "city": "cuiaba", "uf": "MT", "order": 23, "kind": "ferrovia", "fact": "Prometido para a Copa de 2014, o VLT nunca operou; a PF apurou fraude e propina na Operação Descarrilho (2017). Foi trocado por um BRT, que acumulava atrasos em 2026.", "signs": ["Próximo trem: consulte a próxima década.", "Trilhos em promoção. Leve dois.", "Estação Copa: aguardando o apito inicial."], "boss": {"name": "Maquinista Zé Descarrilado", "title": "Condutor do Trem Parado", "line": "Todos a bordo! Ninguém sai do lugar!", "lose": "Saí dos trilhos que eu nem terminei."}, "guards": [{"name": "Bilheteira Odete", "title": "Vendedora de Passagem Futura", "line": "Vendo passagem para 2014.", "lose": "Pediram reembolso, ai de mim."}, {"name": "Juvenal Dormente", "title": "Guarda dos Trilhos", "line": "Zzz... o trem já passou?", "lose": "Me acordaram para depor."}, {"name": "Kátia Troca-Modal", "title": "Consultora de Mudança de Ideia", "line": "Era trem, agora é ônibus. Amanhã é jegue.", "lose": "Voltei ao projeto original: nenhum."}]},
];

const OBRAS_POR_CIDADE = Object.fromEntries(OBRAS.map(o => [o.city, o]));
const obraById = id => OBRAS.find(o => o.id === id);
const obraOf = cityId => OBRAS_POR_CIDADE[cityId];
const obraState = id => (G.obras = G.obras || {})[id] || (G.obras[id] = { beaten: 0, done: false });
const obraDone = id => !!((G.obras || {})[id] || {}).done;
const obraRequired = o => Math.max(0, o.order - 3);   // mesma conta do ginásio que ela libera

// ---------- Andares ----------
// Labirinto fixo por obra e andar (gerador próprio). Símbolos: # parede, . piso, D entulho, < desce, > sobe, E saída.
const OBRA_W = 17, OBRA_H = 13, OBRA_FLOORS = 3;
function obraRng(id, f) { let s = f * 7919 + 17; for (const c of id) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function buildObraFloor(id, f) {
  if (f === OBRA_FLOORS) return buildObraTop();
  const R = obraRng(id, f), W = OBRA_W, H = OBRA_H, g = Array.from({ length: H }, () => Array(W).fill('#'));
  const start = { x: f % 2 ? 1 + 2 * Math.floor(R() * 8) : 9, y: H - 2 }, st = [[start.x, start.y]];
  g[start.y][start.x] = '.';
  while (st.length) {
    const [x, y] = st[st.length - 1], n = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([a, b]) => g[y + b] && x + a > 0 && x + a < W - 1 && y + b > 0 && y + b < H - 1 && g[y + b][x + a] === '#');
    if (!n.length) { st.pop(); continue; }
    const [a, b] = n[Math.floor(R() * n.length)];
    g[y + b / 2][x + a / 2] = '.'; g[y + b][x + a] = '.'; st.push([x + a, y + b]);
  }
  // distância a partir da entrada: a escada fica no ponto mais longe
  const dist = grid => { const d = new Map([[start.x + ',' + start.y, 0]]), q = [[start.x, start.y]]; for (const [x, y] of q) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (!d.has(k) && grid[y + b] && grid[y + b][x + a] === '.') { d.set(k, d.get(x + ',' + y) + 1); q.push([x + a, y + b]); } } return d; };
  let d = dist(g), far = start, best = -1;
  const dead = [];
  for (let y = 1; y < H; y += 2) for (let x = 1; x < W; x += 2) {
    const k = d.get(x + ',' + y), open = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => g[y + b][x + a] === '.').length;
    if (open === 1 && (x !== start.x || y !== start.y)) { dead.push({ x, y, k }); if (k > best) { best = k; far = { x, y }; } }
  }
  // alguns atalhos, longe da escada, para não virar só corredor sem volta
  for (let t = 0, made = 0; t < 60 && made < 5; t++) {
    const x = 2 + Math.floor(R() * (W - 4)), y = 1 + Math.floor(R() * (H - 2));
    if (g[y][x] !== '#' || (x + y) % 2 === 0 || Math.abs(x - far.x) + Math.abs(y - far.y) < 4) continue;
    const hor = g[y][x - 1] === '.' && g[y][x + 1] === '.', ver = g[y - 1] && g[y + 1] && g[y - 1][x] === '.' && g[y + 1][x] === '.';
    if (hor || ver) { g[y][x] = '.'; made++; }
  }
  const [ga, gb] = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([a, b]) => g[far.y + b][far.x + a] === '.');
  const guard = { x: far.x + ga, y: far.y + gb, dir: ga > 0 ? 'right' : ga < 0 ? 'left' : gb > 0 ? 'down' : 'up' };   // na boca da escada, sem outro caminho
  const loot = dead.filter(c => (c.x !== far.x || c.y !== far.y) && Math.abs(c.x - guard.x) + Math.abs(c.y - guard.y) > 1).sort((a, b) => b.k - a.k).slice(0, 2);
  const signAt = dead.filter(c => !loot.includes(c) && (c.x !== far.x || c.y !== far.y)).slice(0, 1);
  g[far.y][far.x] = '>'; for (const s of signAt) g[s.y][s.x] = 'S';
  if (f === 0) g[H - 1][start.x] = 'E'; else g[H - 1][start.x] = '<';
  return { w: W, h: H, g, start, guard, loot };
}
function buildObraTop() {
  const W = 11, H = 9, g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => x === 0 || y === 0 || x === W - 1 || y === H - 1 ? '#' : '.'));
  for (const [x, y] of [[1, 1], [9, 1], [2, 1], [8, 1], [1, 4], [9, 4], [1, 7], [9, 7]]) g[y][x] = 'D';
  g[H - 1][5] = '<';
  return { w: W, h: H, g, start: { x: 5, y: H - 2 }, boss: { x: 5, y: 2 }, loot: [] };
}

// ---------- Entrar e subir ----------
async function obraSequence(b) {
  const o = obraById(b.obra), city = cityById(o.city), st = obraState(o.id), req = obraRequired(o);
  await say(`🚧 OBRA INTERDITADA: ${o.name}.`);
  await say(o.fact);
  if (badgeCount() < req) return talk([`Agente da PF: "A vistoria aqui é perigosa. Volte com ${req} insígnia(s). Você tem ${badgeCount()}."`]);
  await say(st.done ? 'Vistoria já concluída. Entrar de novo para procurar políticos raros?' : `Vistoriar "${o.nick}"? Lá dentro há políticos mais fortes e raros. O ginásio de ${city.name} depende deste laudo.`, { wait: false });
  if (!(await yesNo())) { closeDlg(); return; }
  closeDlg();
  sfx(110, 0.2, 'sawtooth', 0.05); await iris(1, 0);
  INT = { obra: o, city, st, cls: 'OBRA', back: { x: G.x, y: G.y, dir: 'down' }, npcs: [], steps: 0 };
  loadFloor(0, 'start');
  await iris(0, 1);
  if (!st.seen) { st.seen = true; await talk(['Está escuro. A lanterna só ilumina alguns metros.', `São ${OBRA_FLOORS} andares e a cobertura. Cada escada tem um vigia, e o responsável pela obra está no topo.`]); }
}
function loadFloor(f, at) {
  const { obra, st } = INT, room = INT.room = buildObraFloor(obra.id, f), skins = ['#e0ac84', '#c08860', '#8a5a3c', '#f0c8a0'];
  INT.floor = f; INT.npcs = [];
  if (room.guard && st.beaten <= f) INT.npcs.push({ role: 'vigia', k: f, x: room.guard.x, y: room.guard.y, dir: room.guard.dir, look: { skin: skins[f], hair: '#2a2a30', shirt: ['#e07a20', '#3a6a9a', '#7a8a3a'][f], pants: '#3a3a44', cap: '#f0c020' } });
  if (room.boss && !st.done) INT.npcs.push({ role: 'responsavel', x: room.boss.x, y: room.boss.y, dir: 'down', look: { skin: '#e0ac84', hair: '#4a3a30', shirt: '#f0f0ea', pants: '#2a2a34', cap: '#f8f8f8' } });
  if (at === 'start') { G.x = room.start.x; G.y = room.start.y; G.dir = 'up'; }
  else for (let y = 0; y < room.h; y++) for (let x = 0; x < room.w; x++) if (room.g[y][x] === '>') { const n = [[1, 0, 'right'], [-1, 0, 'left'], [0, 1, 'down'], [0, -1, 'up']].find(([a, b]) => room.g[y + b][x + a] === '.'); G.x = x + n[0]; G.y = y + n[1]; G.dir = n[2]; }
  S.moving = false;
}
async function changeFloor(f, at) {
  for (let i = 0; i < 3; i++) { sfx(at === 'start' ? 180 + i * 40 : 260 - i * 40, 0.07, 'square', 0.04); await sleep(70); }
  await iris(1, 0, 240); loadFloor(f, at); await iris(0, 1, 240);
}
const lootKey = i => `obra_${INT.obra.id}_${INT.floor}_${i}`;
function obraStep() {
  const t = intTile(G.x, G.y), r = INT.room;
  if (t === 'E') { runScript(leaveGym); return; }
  if (t === '>') { runScript(() => changeFloor(INT.floor + 1, 'start')); return; }
  if (t === '<') { runScript(() => changeFloor(INT.floor - 1, 'stairs')); return; }
  const li = r.loot.findIndex(l => l.x === G.x && l.y === G.y);
  if (li >= 0 && !(G.picked || {})[lootKey(li)]) { runScript(() => obraLoot(li)); return; }
  const n = INT.npcs.find(n => !n.gone && n.role === 'vigia' && Math.abs(n.x - G.x) + Math.abs(n.y - G.y) === 1);
  if (n) { runScript(() => fightGuard(n)); return; }
  INT.steps++;
  if (!r.boss && INT.steps > 4 && !(G.repel > 0) && Math.random() < 0.085) { INT.steps = 0; runScript(obraEncounter); }
}
function obraPress() {
  const [dx, dy] = DIRS[G.dir], x = G.x + dx, y = G.y + dy, n = intNpc(x, y), t = intTile(x, y);
  if (n) { n.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[G.dir]; return runScript(() => n.role === 'vigia' ? fightGuard(n) : fightForeman(n)); }
  if (t === 'S') return runScript(() => talk([`A placa diz: "${INT.obra.signs[INT.floor % INT.obra.signs.length]}"`]));
  if (t === 'D') return runScript(() => talk([pick(['Sacos de cimento vencidos. Mais velhos que a licitação.', 'Uma betoneira com teia de aranha. A aranha está na folha de pagamento.', 'Vergalhões enferrujados com etiqueta de preço: três zeros a mais.'])]));
}
async function obraLoot(i) {
  (G.picked = G.picked || {})[lootKey(i)] = true;
  const o = INT.obra, item = i === 0 && INT.floor === OBRA_FLOORS - 1 ? 'emenda' : pick(o.order < 6 ? ['tornozeleira', 'atestado', 'cafeforte'] : o.order < 15 ? ['preventiva', 'cafeforte', 'academia', 'oratoria'] : ['preventiva', 'cafepalacio', 'supremo']);
  G.items[item] = (G.items[item] || 0) + 1; saveGame();
  for (const f of [659, 784, 988]) { sfx(f, 0.1); await sleep(95); }
  await talk([`Atrás do entulho havia: ${ITEMS[item].name}!`]);
}

// ---------- Lutas ----------
// Só os políticos mais fortes do elenco (ou difíceis de achar) se escondem nas obras; os da região têm preferência.
let obraPoolCache = null;
function obraPool(city) {
  if (!obraPoolCache) { const s = POLITICOS.filter(p => p.id !== 'golpenaro' && !STARTERS.includes(p.id)).sort((a, b) => bst(b.id) - bst(a.id)); obraPoolCache = s.filter((p, i) => i < s.length * 0.45 || p.cr); }
  const local = new Set((cityArea(city).pool || []).map(([id]) => id));
  return obraPoolCache.map(p => [p.id, local.has(p.id) ? 5 : 1]);
}
function obraTeam(city, n) {
  let pool = obraPool(city); const lv = cityArea(city).levels[1], out = [];
  while (out.length < n) { const id = weightedPick(pool); pool = pool.filter(e => e[0] !== id); out.push([id, lv]); }
  return out;
}
async function obraEncounter() {
  const { city } = INT, [lo] = cityArea(city).levels, id = weightedPick(obraPool(city));
  const mon = makeMon(id, Math.max(lo + 2, Math.min(lo + 18, partyRef() + rand(0, 3))));
  await transition();
  const res = await battle({ team: [mon], wild: true });
  if (res === 'lose') await whiteout(); else if (res === 'caught') await checkGameComplete();
}
async function fightGuard(n) {
  const { obra, st, city } = INT, t = obra.guards[n.k];
  n.alert = true; sfx(988, 0.08); await sleep(80); sfx(1318, 0.16); await sleep(420); n.alert = false;
  const team = fitTeam(obraTeam(city, teamSize(obra.order, 'guard')), 'guard', obra.order);
  await transition();
  await versus({ name: t.name, title: t.title, look: n.look, lines: [t.line] }, { cls: 'NORMAL', team, tag: `🚧 VIGIA DO ${n.k + 1}º ANDAR` });
  const res = await battle({ team, boss: { name: t.name, title: t.title, look: n.look } });
  if (res !== 'win') { if (res === 'lose') await whiteout(); return; }
  st.beaten = Math.max(st.beaten, n.k + 1);
  const prize = Math.round((15000 + rand(0, 9000)) * obra.order); G.money += prize; G.recovered = (G.recovered || 0) + prize; saveGame();
  await say(`${t.name}: "${t.lose}"`);
  await say(`${fmtMoney(prize)} achados dentro de um saco de cimento. O vigia sumiu pela escada de incêndio!`);
  n.gone = true; closeDlg();
}
async function fightForeman(n) {
  const { obra, st, city } = INT, t = obra.boss;
  await say(`${t.name}: "Vistoria? Aqui? A obra está ótima! Não encoste em nada."`);
  await say('Enfrentar o responsável pela obra?', { wait: false });
  if (!(await yesNo())) { closeDlg(); return; }
  closeDlg();
  const team = fitTeam(obraTeam(city, teamSize(obra.order, 'leader')), 'obra', obra.order);
  await transition();
  await versus({ name: t.name, title: t.title, crime: null, look: n.look, lines: [t.line] }, { cls: 'NORMAL', team, leader: true, tag: `🚧 ${obra.nick.toUpperCase()}` });
  const res = await battle({ team, boss: { name: t.name, title: t.title, look: n.look, lead: true, heals: obra.order >= 10 ? 2 : 1 } });
  if (res !== 'win') { if (res === 'lose') await whiteout(); return; }
  st.done = true;
  const prize = Math.round((300000 + rand(0, 150000)) * obra.order); G.money += prize; G.recovered = (G.recovered || 0) + prize;
  G.items.emenda = (G.items.emenda || 0) + 1; G.items.supremo = (G.items.supremo || 0) + 1;
  refreshGates(); saveGame();
  await say(`${t.name}: "${t.lose}"`);
  for (const f of [523, 659, 784, 1046]) { sfx(f, 0.14); await sleep(130); }
  await say(`LAUDO CONCLUÍDO! ${fmtMoney(prize)} voltaram para o Cofre Público.`);
  await say('No cofre da obra havia ainda uma Emenda Pix e uma Ordem do Supremo.');
  await say(`Com as provas da vistoria, o ginásio de ${city.name} está liberado${gymRequired(city) > badgeCount() ? ' assim que você tiver as insígnias' : ''}.`);
  n.gone = true; closeDlg();
}

// ---------- Fachada (192x128: 6x4 tiles) ----------
function obraFacade(o) {
  const [c, x] = mkCanvas(192, 128), R = (i, j, w, h, col) => { x.fillStyle = col; x.fillRect(i, j, w, h); };
  const P = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.fill(); };
  const conc = '#a8a49a', dark = '#7e7a72', light = '#c4c0b4';
  if (o.kind === 'ponte') { R(0, 52, 120, 16, conc); R(0, 52, 120, 4, light); P([[120, 52], [134, 58], [126, 62], [136, 68], [120, 68]], conc); R(18, 68, 14, 60, dark); R(84, 68, 14, 60, dark); R(156, 76, 14, 52, dark); R(148, 60, 44, 14, conc); R(148, 60, 44, 3, light); R(136, 62, 14, 2, '#8a4a2a'); R(134, 67, 16, 2, '#8a4a2a'); }
  else if (o.kind === 'tunel') { P([[0, 128], [10, 60], [44, 24], [110, 12], [160, 34], [192, 80], [192, 128]], '#6f7a56'); P([[14, 128], [22, 66], [50, 34], [108, 22], [152, 42], [182, 84], [184, 128]], '#7f8a62'); x.fillStyle = conc; x.beginPath(); x.arc(96, 96, 50, Math.PI, 0); x.rect(46, 96, 100, 32); x.fill(); x.fillStyle = '#1c1a22'; x.beginPath(); x.arc(96, 98, 38, Math.PI, 0); x.rect(58, 98, 76, 30); x.fill(); }
  else if (o.kind === 'usina') { R(20, 58, 80, 70, conc); x.fillStyle = light; x.beginPath(); x.arc(60, 60, 40, Math.PI, 0); x.fill(); x.fillStyle = '#14101c'; x.fillRect(56, 22, 5, 38); P([[116, 128], [124, 40], [164, 40], [174, 128]], light); R(124, 40, 40, 5, dark); R(122, 66, 46, 4, '#c03a2a'); }
  else if (o.kind === 'refinaria') { for (const [i, h] of [[10, 62], [52, 50]]) { R(i, 128 - h, 36, h, light); R(i, 128 - h, 36, 5, dark); R(i + 26, 128 - h, 10, h, conc); } R(104, 14, 12, 114, conc); R(104, 24, 12, 8, '#c03a2a'); R(104, 44, 12, 8, '#c03a2a'); R(134, 40, 10, 88, conc); R(160, 66, 24, 62, dark); R(88, 92, 80, 5, '#8a6a3a'); R(88, 104, 80, 5, '#8a6a3a'); }
  else if (o.kind === 'canal') { P([[0, 40], [192, 40], [192, 128], [0, 128]], '#c8a468'); P([[20, 40], [172, 40], [140, 128], [52, 128]], conc); P([[40, 40], [152, 40], [124, 128], [68, 128]], '#9a7a4a'); x.strokeStyle = '#6a5030'; x.lineWidth = 2; for (const l of [[60, 60, 84, 72, 78, 90], [120, 56, 104, 74, 112, 92], [84, 72, 104, 74, 98, 96]]) { x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); x.lineTo(l[4], l[5]); x.stroke(); } }
  else if (o.kind === 'museu') { P([[8, 128], [18, 44], [70, 20], [128, 40], [182, 30], [186, 128]], conc); P([[24, 116], [32, 54], [72, 34], [120, 50], [168, 44], [172, 116]], '#4a7a9a'); x.strokeStyle = dark; x.lineWidth = 3; for (let i = 40; i < 170; i += 26) { x.beginPath(); x.moveTo(i, 36); x.lineTo(i, 118); x.stroke(); } P([[84, 72], [104, 62], [118, 72], [104, 82]], 'rgba(255,255,255,.35)'); P([[84, 72], [74, 64], [74, 80]], 'rgba(255,255,255,.35)'); }
  else { R(0, 108, 192, 6, '#6a5a4a'); for (let i = 4; i < 192; i += 16) R(i, 106, 8, 16, '#5a4a3a'); R(14, 54, 104, 50, '#d8dce4'); R(14, 54, 104, 7, '#3a8a5a'); for (let i = 22; i < 108; i += 20) R(i, 66, 14, 16, '#3a4a5a'); R(14, 92, 104, 4, '#3a8a5a'); R(24, 60, 10, 30, 'rgba(120,70,30,.4)'); R(130, 40, 54, 66, conc); R(130, 40, 54, 5, dark); }
  // andaime, guindaste e fita de interdição em todas
  x.strokeStyle = '#8a8a92'; x.lineWidth = 2; for (const i of [6, 30, 164, 188]) { x.beginPath(); x.moveTo(i, 36); x.lineTo(i, 128); x.stroke(); } for (const j of [48, 76, 104]) { R(4, j, 28, 3, '#a87a40'); R(162, j, 28, 3, '#a87a40'); }
  R(150, 0, 5, 40, '#e0a020'); R(84, 4, 100, 4, '#e0a020'); R(96, 8, 1, 18, '#4a4a50'); R(92, 26, 9, 6, '#4a4a50');
  R(84, 96, 24, 32, '#2a2622'); R(86, 98, 20, 30, '#14101c');
  const tape = y => { R(36, y, 120, 8, '#f8d020'); for (let i = 36; i < 156; i += 12) P([[i, y + 8], [i + 6, y], [i + 11, y], [i + 5, y + 8]], '#1c1a22'); };
  tape(88); R(54, 70, 84, 15, '#c02a2a'); R(55, 71, 82, 13, '#e04030'); x.fillStyle = '#fff'; x.font = 'bold 10px sans-serif'; x.textAlign = 'center'; x.fillText('INTERDITADO', 96, 81.5);
  outline(c);
  return c;
}
function addObraArt() { for (const b of World.buildings) if (b.kind === 'obra') b.img = obraFacade(obraById(b.obra)); }
