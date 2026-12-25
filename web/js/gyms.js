// POKÉPOL — ginásios (um por capital, dentro do palácio do governo), insígnias,
// bloqueios de rota e a "Elite" do Congresso. Chefões e capangas são personagens fictícios.

let GYMS = {};
// Onde o dinheiro do capanga estava escondido (sorteado a cada vitória).
const LOOT_PLACES = ['Na cueca dele tinha', 'Dentro de uma caixa de sapato:', 'No fundo falso da mala:', 'Atrás do armário do gabinete:',
  'Numa conta em nome da avó:', 'Num envelope pardo escrito "lanche":', 'Enrolado em panos de prato:', 'Na meia, dentro da bota:'];

function loadGyms() {
  const src = location.protocol === 'file:' && window.GYMS_DATA ? Promise.resolve(window.GYMS_DATA)
    : fetch('data/gyms.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : window.GYMS_DATA || {}).catch(() => window.GYMS_DATA || {});
  return src.then(d => { GYMS = d || {}; });
}

const cityById = id => (World.cities || []).find(c => c.id === id);
const cityAt = (x, y) => (World.cities || []).find(c => x >= c.x - 3 && x < c.x + c.w + 3 && y >= c.y - 3 && y < c.y + c.h + 3);
const TOTAL_GYMS = () => (World.cities || []).filter(c => c.id !== 'brasilia').length;
const gymState = id => (G.gyms = G.gyms || {})[id] || (G.gyms[id] = { beaten: 0, badge: false, teams: null });
const badgeCount = () => Object.values(G.gyms || {}).filter(s => s.badge).length;

// Nível do político na carreira: 0 = municipal/estadual, 1 = federal, 2 = cúpula (senado, ministério, governo, presidência).
function politicianTier(p) {
  const r = (p.career || []).map(c => c.rank).join(' ');
  if (/Presidente|Senador|Ministr|Governador/i.test(r)) return 2;
  if (/Deputad[oa] Federal|Prefeit[oa] de (São Paulo|Rio)/i.test(r)) return 1;
  if (r) return 0;
  return base6(p).reduce((a, b) => a + b, 0) > 420 ? 2 : 0;
}
// Longe de Brasília (começo da viagem) aparecem mais vereadores e estaduais; perto, mais federais e senadores.
function tierWeight(p, progress) {
  const t = politicianTier(p);
  return t === 0 ? 1.6 - progress * 1.2 : t === 1 ? 0.8 + progress * 0.6 : 0.4 + progress * 1.4;
}
function areaProgress(area) {
  const [lo, hi] = area.levels || [5, 5];
  return Math.max(0, Math.min(1, ((lo + hi) / 2 - 4) / 44));
}

function cityArea(city) {
  return (World.areas || {})['cidade_' + city.id] || Object.values(World.areas || {}).find(a => a.name && a.name.includes(city.name)) || { levels: [5, 8], pool: [] };
}

function weightedPick(pool) {
  const tot = pool.reduce((a, [, w]) => a + w, 0);
  let r = Math.random() * tot;
  for (const [id, w] of pool) { r -= w; if (r <= 0) return id; }
  return pool[pool.length - 1][0];
}

// ---------- Equilíbrio das lutas ----------
// Tamanho da equipe: sorteado numa faixa que cresce com a viagem [até a capital nº, mínimo, máximo].
const TEAM_SIZES = {
  leader: [[2, 3, 3], [5, 3, 4], [10, 4, 5], [17, 4, 6], [99, 5, 6]],
  guard:  [[2, 2, 2], [6, 2, 3], [14, 2, 4], [99, 3, 5]],
  road:   [[2, 1, 2], [8, 2, 3], [18, 2, 4], [99, 3, 5]],
};
const teamSize = (order, role) => { const [, lo, hi] = TEAM_SIZES[role].find(r => order <= r[0]); return rand(lo, hi); };
// Nível de referência do agente: média dos três aliados mais fortes.
const partyRef = () => { const l = G.party.map(m => m.lvl).sort((a, b) => b - a).slice(0, 3); return Math.round(l.reduce((a, b) => a + b, 0) / Math.max(1, l.length)); };
const bst = id => finalBase(POL[id]).reduce((a, b) => a + b, 0);
let medianBST = 0;
// Monta a equipe para a luta. O nível nunca fica abaixo do da região e acompanha o agente até um teto (treinar além
// dele volta a dar folga). Elenco mais fraco que a média entra alguns níveis acima; mais forte, abaixo.
const FIT = { leader: { up: 2, cap: 14, train: 1 }, guard: { up: -1, cap: 12, train: 0 }, road: { up: -1, cap: 12, train: 0 }, obra: { up: 2, cap: 14, train: 1 } };
function fitTeam(team, role, order = 1) {
  const f = FIT[role], ref = partyRef(), own = Math.max(...team.map(t => t[1]));
  medianBST = medianBST || POLITICOS.map(p => bst(p.id)).sort((a, b) => a - b)[POLITICOS.length >> 1];
  let ace = Math.max(own, Math.min(own + f.cap, ref + f.up - (role === 'leader' && order <= 2 ? 1 : 0)));
  if (role === 'road') ace = Math.min(ace, ref + 1);
  return team.map(([id], i) => {
    const back = team.length - 1 - i, drop = role === 'leader' || role === 'obra' ? Math.ceil(back * 0.6) : (i * 7 + team.length) % 3;
    const k = Math.max(0.88, Math.min(1.14, 1 + (medianBST / bst(id) - 1) * 0.5));
    const m = makeMon(id, Math.max(2, Math.min(100, Math.round((ace - drop) * k))));
    return f.train ? trainTop(m, Math.min(60, order * 2)) : m;
  });
}

// Classe do ginásio: definida em data/gyms.json pelo esquema do chefão e pelos casos dos políticos da região.
const gymClass = city => (GYMS[city.id] || {}).classe || CLASSES[(city.order || 0) % CLASSES.length];

// Equipe de um capanga (k) ou do chefão. A maioria é da classe do ginásio (políticos da região primeiro;
// se faltarem, "contratados" de fora); equipes de 3 ou mais levam um reforço de outra classe, e de 5 ou mais, dois.
function buildGymTeam(city, k, leader, cls = gymClass(city), n = 0) {
  const area = cityArea(city), prog = areaProgress(area);
  const ok = id => POL[id] && id !== 'golpenaro' && !STARTERS.includes(id), isCls = ([id]) => POL[id].types[0] === cls;
  const local = (area.pool || []).filter(([id]) => ok(id)).map(([id, w]) => [id, w * tierWeight(POL[id], prog)]);
  const [lo, hi] = area.levels;
  const order = city.order || 1;
  const size = n || teamSize(order, leader ? 'leader' : 'guard');
  const guests = size >= 5 ? 2 : size >= 3 ? 1 : 0;
  let home = local.filter(isCls), other = local.filter(e => !isCls(e));
  const outside = POLITICOS.filter(p => ok(p.id) && p.types[0] === cls && !home.some(([id]) => id === p.id)).map(p => [p.id, tierWeight(p, prog)]);
  const team = [], take = list => { const id = weightedPick(list); team.push([id, rand(lo, hi)]); return e => e[0] !== id; };
  for (let i = 0; i < size; i++) {
    if (i >= size - guests && other.length) { const keep = take(other); other = other.filter(keep); }
    else if (home.length) { const keep = take(home); home = home.filter(keep); }
    else { const keep = take(outside); outside.splice(0, outside.length, ...outside.filter(keep)); }
  }
  for (const t of team) t[1] = Math.max(2, t[1]);
  if (leader) { // o mais forte da classe por último, como os líderes de ginásio
    const sum = t => base6(POL[t[0]]).reduce((s, v) => s + v, 0);
    team.sort((a, b) => isCls(a) - isCls(b) || sum(a) - sum(b));
    const [from, up] = order <= 3 ? [hi, 1] : [hi + 1, 3];   // os três primeiros chefões são de aprendizado
    team.forEach((t, i) => { t[1] = Math.max(2, from + Math.round(up * i / Math.max(1, team.length - 1))); });
  }
  return team;
}

// Dados padrão quando data/gyms.json não tem a cidade.
function gymData(city) {
  const g = GYMS[city.id] || {};
  return {
    badge: g.badge || `Insígnia de ${city.name}`,
    boss: Object.assign({ name: 'Chefão Local', title: `Chefão do esquema de ${city.name}`, intro: ['Aqui quem manda sou eu.', 'Meus políticos estão todos na folha!'], lose: 'Vou ter que arrumar outros laranjas...' }, g.boss || {}),
    trainers: (g.trainers && g.trainers.length ? g.trainers : [
      { name: 'Laranja Júnior', title: 'Capanga', line: 'Meu nome está em sete empresas. Nenhuma é minha!' },
      { name: 'Operador Fulano', title: 'Capanga', line: 'O chefe não recebe visita. Só depósito.' },
    ]),
  };
}

// Porta do palácio: confere as insígnias e leva o agente para dentro do ginásio (ver interior.js).
// Dá para sair e voltar: os capangas já vencidos continuam vencidos.
async function gymSequence(b) {
  const city = cityById(b.city) || cityAt(b.x, b.y);
  if (!city) return talk([`${b.label}.`]);
  const st = gymState(city.id), g = gymData(city), cls = gymClass(city);
  if (st.badge) return talk([`${b.label}: o esquema daqui já foi desarticulado.`, `Você tem a ${g.badge}.`]);
  const miss = gymMissing(city);
  if (miss) return talk([`Agente da PF: "Alto lá! Esse esquema é grande demais pra você ainda."`, `"${miss}"`]);
  if (!st.teams || st.v !== 3) {   // v3: equipes maiores e sorteadas
    st.teams = g.trainers.map((t, k) => buildGymTeam(city, k, false)).concat([buildGymTeam(city, 0, true)]);
    st.v = 3; saveGame();
  }
  await enterGym(city, st, g, cls, b.label);
}

// Congresso: a "Elite dos Lobbies" (4 lutas seguidas, sem sair) e depois a equipe do Cunha.
async function congressoSequence() {
  const need = TOTAL_GYMS();
  if (badgeCount() < need) return talk(['Segurança do Congresso: "Acesso restrito."', `Só entra quem tem as ${need} insígnias. Você tem ${badgeCount()}.`]);
  const st = gymState('congresso');
  if (st.badge) return talk(['O Congresso está sob intervenção da PF. A Elite dos Lobbies já caiu.']);
  const elite = ((GYMS.brasilia || {}).elite || []).slice(0, 4);
  while (elite.length < 4) elite.push({ name: `Lobista ${elite.length + 1}`, title: 'Elite dos Lobbies', intro: ['Aqui tudo se resolve no cafezinho.'] });
  const bsb = cityById('brasilia') || { id: 'brasilia', name: 'Brasília', order: 27 };
  if (!st.teams) { st.teams = elite.map((e, i) => buildGymTeam(bsb, 0, true, e.classe || CLASSES[i % 4])); saveGame(); }
  await say('Congresso Nacional. Você vai enfrentar a Elite dos Lobbies, uma luta atrás da outra.', { wait: false });
  if (!(await yesNo())) { closeDlg(); return; }
  closeDlg();
  for (let i = st.beaten; i < elite.length; i++) {
    const e = elite[i];
    const team = fitTeam(st.teams[i], 'leader', 27), look = Object.assign({ skin: '#e0ac84' }, e.look), cls = e.classe || CLASSES[i % 4];
    await transition();
    await versus({ name: e.name, title: e.title || 'Elite dos Lobbies', look, lines: e.intro || [] }, { cls, team, leader: true, tag: `ELITE DOS LOBBIES ${i + 1} de ${elite.length}` });
    const res = await battle({ team, boss: { name: e.name, title: e.title || 'Elite dos Lobbies', look, cls, lead: true, heals: 1 } });
    if (res !== 'win') { st.beaten = 0; saveGame(); if (res === 'lose') await whiteout(); return; }
    st.beaten = i + 1; saveGame();
    if (e.lose) await say(`${e.name}: "${e.lose}"`);
  }
  await bossBattle('cunha');
  if (G.badges.includes(BOSSES.cunha.badge)) { st.badge = true; refreshGates(); saveGame(); }
}

// Esconde os guardas de rota das cidades já conquistadas e o guarda do Planalto depois do Congresso.
// Mapa aberto: os guardas de rota ficam fora; quem barra é o guarda da PF na porta de cada ginásio.
function refreshGates() {
  for (const n of World.npcs || []) {
    if (n.id && n.id.startsWith('gate_')) n.hidden = true;
    if (n.id === 'guard') n.hidden = !!(G.badges && G.badges.includes(BOSSES.cunha.badge));
    if (n.gymOf) {
      const c = cityById(n.gymOf), miss = gymMissing(c), st = G.gyms && G.gyms[n.gymOf];
      n.lines = st && st.badge ? ['Agente da PF: "Esse ginásio já foi desarticulado. Bom trabalho!"']
        : !miss ? [`Agente da PF: "Pode entrar, agente. Este é um ginásio de ${TYPES[gymClass(c)].label}."`, `"Leve golpes de ${TYPES[losesTo(gymClass(c))].label}: causam mais dano lá dentro."`]
        : [`Agente da PF: "Este ginásio ainda está fechado para você."`, `"${miss}"`];
    }
  }
}

// Insígnias exigidas: as 3 primeiras capitais não pedem nada; depois, a ordem da viagem menos 3.
function gymRequired(city) { return city ? Math.max(0, (city.order || 1) - 3) : 0; }
// O que falta para entrar no ginásio (texto) ou '' se já pode: insígnias e, em algumas capitais, a vistoria da obra interditada.
function gymMissing(city) {
  const req = gymRequired(city), have = badgeCount(), o = obraOf(city.id);
  if (have < req) return `Exige ${req} insígnia(s); você tem ${have}.`;
  if (o && !obraDone(o.id)) return `Antes, vistorie a obra interditada: ${o.nick}. As provas contra o chefão estão lá.`;
  return '';
}

// Um agente da PF ao lado da porta de cada palácio (ginásio).
function spawnGymGuards() {
  const look = { skin: '#e8b48a', hair: '#2a2220', shirt: '#1a1a22', pants: '#2e2e3a', cap: '#14141a', capMark: '#f4c430', stripe: '#f4c430', badge: '#f4c430' };
  for (const b of World.buildings || []) {
    if (!(b.kind === 'palacio' || b.id === 'guanabara') || !b.door || !b.city) continue;
    const spot = [[-1, 1], [1, 1], [-2, 1], [2, 1]].map(([dx, dy]) => ({ x: b.door.x + dx, y: b.door.y + dy })).find(p => !isSolid(p.x, p.y));
    if (!spot) continue;
    World.npcs.push({ id: 'pfguard_' + b.city, gymOf: b.city, x: spot.x, y: spot.y, dir: spot.x < b.door.x ? 'right' : 'left', look, lines: [] });
  }
}

// Menu de insígnias: a coleção das 26 capitais + Congresso. Juntar todas e vencer a Trump Tower encerra o jogo.
function badgeIcon(text, owned, hue) {
  const [c, x] = mkCanvas(32, 32);
  x.fillStyle = owned ? `hsl(${hue},70%,55%)` : '#9a9aa4';
  x.beginPath(); x.moveTo(16, 2); x.lineTo(29, 7); x.lineTo(27, 21); x.lineTo(16, 30); x.lineTo(5, 21); x.lineTo(3, 7); x.closePath(); x.fill();
  x.fillStyle = owned ? `hsl(${hue},80%,78%)` : '#c4c4cc';
  x.beginPath(); x.moveTo(16, 6); x.lineTo(25, 9); x.lineTo(24, 19); x.lineTo(16, 25); x.closePath(); x.fill();
  x.fillStyle = owned ? '#1c1c28' : '#6a6a74'; x.font = 'bold 10px sans-serif'; x.textAlign = 'center';
  x.fillText(text, 16, 20);
  outline(c);
  return c.toDataURL();
}
async function openBadges() {
  const items = (World.cities || []).filter(c => c.id !== 'brasilia').map((c, i) => ({ city: c, g: gymData(c), owned: !!(G.gyms && G.gyms[c.id] && G.gyms[c.id].badge), hue: (i * 37) % 360 }));
  items.push({ city: { name: 'Brasília · Congresso', uf: 'DF' }, g: { badge: BOSSES.cunha.badge }, owned: !!(G.badges || []).includes(BOSSES.cunha.badge), hue: 45 });
  const owned = items.filter(i => i.owned).length;
  await listScreen('INSÍGNIAS', items, it => `<img src="${badgeIcon(it.city.uf || '', it.owned, it.hue)}"><span class="grow">${it.owned ? it.g.badge : '???'}<br><span class="dim">${it.city.name}</span></span>${it.owned ? '🏅' : ''}`,
    { right: `${owned}/${items.length}`, foot: 'Colecione todas as insígnias para entrar no Congresso e chegar à Trump Tower.' });
}

// Políticos que ainda não estão em nenhum mato entram no mato do próprio estado:
// capital (cidade_<id>) e as rotas que chegam e saem dela (rota_<ordem-1>, rota_<ordem>).
// Estado de origem: onde cada político aparece com mais frequência (mostrado no Polidex).
const UF_NAMES = { AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Brasília', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins' };
const FREQ_HOME = { rachadinho: ['RJ'], tarifardo: ['SP'], lirassauro: ['AL'] };
const homeUFs = p => p.uf ? [p.uf] : FREQ_HOME[p.id] || Object.keys(_CAST).filter(u => _CAST[u].some(([id]) => id === p.id));
const homeLabel = p => p.id === 'golpenaro' ? 'final do jogo' : homeUFs(p).slice(0, 2).map(u => UF_NAMES[u]).join(' e ') || 'Brasília';

function seedPoolsByUF() {
  const areas = World.areas || {}, cities = World.cities || [];
  const inPool = new Set();
  for (const a of Object.values(areas)) for (const [id] of a.pool || []) inPool.add(id);
  for (const id of STARTERS) if (!inPool.has(id)) for (const aid of ['cidade_brasilia', 'rota_26']) if (areas[aid]) (areas[aid].pool = areas[aid].pool || []).push([id, 1]);
  for (const p of POLITICOS) {
    if (!p.uf || inPool.has(p.id) || STARTERS.includes(p.id) || p.id === 'golpenaro') continue;
    for (const c of cities.filter(c => c.uf === p.uf)) {
      for (const aid of ['cidade_' + c.id, 'rota_' + c.order, 'rota_' + (c.order - 1)]) {
        const a = areas[aid];
        if (a) (a.pool = a.pool || []).push([p.id, 4]);
      }
    }
  }
  // trilhas secundárias: recebem também os políticos dos estados da rota de onde saem
  for (const a of Object.values(areas)) if (a.kind === 'trilha') {
    const has = new Set((a.pool = a.pool || []).map(([id]) => id));
    for (const p of POLITICOS) if (p.uf && a.uf.includes(p.uf) && !has.has(p.id) && !STARTERS.includes(p.id) && p.id !== 'golpenaro') a.pool.push([p.id, 4]);
  }
  // nenhum mato fica vazio: cidade sem elenco próprio herda os políticos das rotas vizinhas
  for (const c of cities) {
    const a = areas['cidade_' + c.id];
    if (a && !(a.pool || []).length) a.pool = ['rota_' + (c.order - 1), 'rota_' + c.order].flatMap(k => (areas[k] && areas[k].pool) || []).map(([id, w]) => [id, w]);
  }
  // a família e os aliados aparecem bastante no estado deles e em Brasília
  const FREQUENTES = { rachadinho: ['RJ', 'DF'], carluxo: ['RJ', 'DF'], tarifardo: ['SP', 'DF'], lirassauro: ['AL', 'DF'] };
  for (const [id, ufs] of Object.entries(FREQUENTES)) {
    if (!POL[id] || STARTERS.includes(id)) continue;
    for (const c of cities.filter(c => ufs.includes(c.uf)))
      for (const aid of ['cidade_' + c.id, 'rota_' + c.order, 'rota_' + (c.order - 1)]) {
        const a = areas[aid];
        if (a) (a.pool = a.pool || []).push([id, id === 'lirassauro' || id === 'tarifardo' ? 6 : 10]);
      }
  }
}

// Zerar o jogo: todas as insígnias (26 capitais + Congresso), a Trump Tower vencida e todos os políticos presos.
async function checkGameComplete() {
  if (!G || G.completed) return;
  const caught = Object.keys(G.caught || {}).length, total = POLITICOS.length;
  const allBadges = badgeCount() >= TOTAL_GYMS() && (G.badges || []).includes(BOSSES.cunha.badge) && towerDone();
  if (!allBadges || caught < total) return;
  G.completed = true; saveGame();
  for (let k = 0; k < 4; k++) { sfx(523 + k * 131, 0.15, 'triangle', 0.06); await sleep(160); }
  await say('PARABÉNS! Todas as insígnias conquistadas e todos os políticos presos!');
  await say(`Ministro Flávio Dino: "Agente ${G.name}, você zerou o POKÉPOL."`);
  await say(`Total devolvido ao cofre público: ${fmtMoney(G.recovered || 0)}.`);
  await say('O Brasil agradece. Pelo menos até a próxima eleição.');
  closeDlg();
}
