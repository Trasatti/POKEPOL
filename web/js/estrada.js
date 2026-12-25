// POKÉPOL — o que o agente encontra pelo caminho: adversários que o desafiam nas rotas e cidades,
// itens escondidos no chão e a mercadoria que o almoxarifado vai liberando.

// ---------- Adversários ----------
// Tipos fictícios, um por rota.
const ROAD_FOES = [
  ['Empresário do Envelope', 'Pagador de Mensalão', 'PROPINA', 'Pago mensalão em dia. Só falta virar débito automático!', 'Acabou o envelope...'],
  ['Zap da Família', 'Encaminhador Profissional', 'PODER', 'Recebi no grupo: "Agente da PF perde luta". Encaminhada muitas vezes!', 'Vou apagar para todos.'],
  ['Contador Criativo', 'Mágico do Imposto', 'LAVAGEM', 'Dois mais dois são quatro, mas eu declaro três.', 'Essa derrota eu lanço como despesa.'],
  ['Empreiteiro do Puxadinho', 'Rei do Aditivo', 'DESVIO', 'Essa luta estava orçada em um turno. Já são oito aditivos!', 'Obra embargada!'],
  ['Cabo Eleitoral', 'Distribuidor de Santinho', 'PODER', 'Leva um santinho! Leva dez! Leva a caixa!', 'Perdi por falta de quórum.'],
  ['Dono da Mala', 'Viajante sem Destino', 'PROPINA', 'Essa mala? É roupa suja. Muita roupa suja.', 'Arrebentou o zíper...'],
  ['Tio do Laranjal', 'Produtor de Laranjas', 'LAVAGEM', 'Minhas laranjas têm CPF, conta e três empresas.', 'Fizeram suco de mim.'],
  ['Assessor do Assessor', 'Cargo de Confiança', 'DESVIO', 'Não me pergunte o que eu faço. Eu também não sei.', 'Devo devolver metade dessa derrota?'],
  ['Lobista do Cafezinho', 'Amigo de Todo Mundo', 'PROPINA', 'Um cafezinho resolve. O café custa meio milhão.', 'Esfriou o café.'],
  ['Blogueiro Patrocinado', 'Opinião com Nota Fiscal', 'PODER', 'Minha opinião é isenta. Isenta de graça.', 'Isso não vai sair no blog.'],
  ['Doleiro do Calçadão', 'Câmbio e Turismo', 'LAVAGEM', 'Compro dólar, vendo euro e não vi nada.', 'Minha cotação despencou.'],
  ['Prefeito de Obra Parada', 'Inaugurador Serial', 'DESVIO', 'Já inaugurei essa ponte quatro vezes. Falta fazer.', 'A placa fica. A ponte, não.'],
  ['Vendedor de Emenda', 'Atacado e Varejo', 'DESVIO', 'Emenda fresquinha! Leve três, preste conta de nenhuma!', 'Meu estoque foi bloqueado.'],
  ['Coronel do Curral', 'Dono dos Votos', 'PODER', 'Aqui todo mundo vota livre. No meu candidato.', 'O gado se espalhou...'],
  ['Banqueiro de Paraíso', 'Sócio de Ilha', 'LAVAGEM', 'Meu banco tem vista para o mar e nenhuma agência.', 'Afundou a minha offshore.'],
  ['Fiscal Cansado', 'Carimbo Automático', 'PROPINA', 'Eu até fiscalizo. Mas a caneta é que manda.', 'Esse resultado eu não assino.'],
  ['Pastor do Pix', 'Dízimo Digital', 'LAVAGEM', 'A chave do céu é aleatória. Copia e cola, irmão!', 'O sinal caiu.'],
  ['Influencer do Tigrinho', 'Divulgador de Aposta', 'LAVAGEM', 'Vai pagar, tá pagando, vai cair! Link na bio!', 'Não pagou...'],
  ['Herdeiro do Mandato', 'Filho de Alguém', 'PODER', 'Sou a renovação. Meu avô, meu pai e meu tio também eram.', 'Vou contar pro meu pai!'],
  ['Madeireiro de Fim de Semana', 'Podador de Hectares', 'DESVIO', 'Só tirei a árvore que atrapalhava a vista. Da outra cidade.', 'Fui replantado.'],
  ['Garimpeiro de Plenário', 'Caçador de Brecha', 'PROPINA', 'Toda lei tem uma pepita escondida no rodapé.', 'Só achei cascalho.'],
  ['Desembargador Aposentado', 'Consultor de Liminar', 'PODER', 'Liminar às três da manhã? Sai com desconto.', 'Vou pedir vista dessa luta.'],
  ['Produtor de Show', 'Cachê de Prefeitura', 'DESVIO', 'Um show de um milhão numa praça de cem pessoas. É cultura!', 'Cancelaram o meu bis.'],
  ['Segurança de Lobby', 'Porta dos Fundos', 'PROPINA', 'Entrada só com convite. O convite vem numa pasta.', 'Pode passar, doutor agente.'],
  ['Motoboy da Entrega', 'Leva e Traz', 'PROPINA', 'Só entrego. Não pergunto, não abro e não conto. Mentira, conto.', 'Corrida cancelada.'],
  ['Último Lobista', 'Guardião da Esplanada', 'PODER', 'Depois de mim é só Brasília. Ninguém sai de lá igual!', 'A Esplanada é toda sua...'],
];
// Apoiadores conhecidos. São figuras públicas reais em paródia: as falas são inventadas, brincam com a imagem
// pública de cada um e o jogo não atribui crime a eles (por isso a tela de confronto não mostra classe). "pol" usa a caricatura já existente.
const NAMED_FOES = [
  { id: 'tarcisio', city: 'sao_paulo', name: 'Tarcisão Free Flow', title: 'Tarcísio de Freitas · político aliado', cls: 'DESVIO', line: 'Passou por mim, passou pelo pedágio! E nem precisa de cabine.', lose: 'Vou conceder essa derrota à iniciativa privada.', look: { skin: '#e8b48a', hair: '#3a2a20', shirt: '#24355e', pants: '#1c2438' } },
  { id: 'pavanato', city: 'sao_paulo', name: 'Pavanato dos Cortes', title: 'Lucas Pavanato · político influenciador', cls: 'PODER', line: 'Grava aí! Essa luta vai virar corte de trinta segundos.', lose: 'Esse trecho a gente tira na edição.', look: { skin: '#e8b48a', hair: '#2a1c14', shirt: '#3c4454', pants: '#22242e' } },
  { id: 'hang', city: 'florianopolis', name: 'Véio da Van', title: 'Luciano Hang · empresário apoiador', cls: 'PROPINA', line: 'Estacionei a van! Hoje a derrota do agente está em promoção!', lose: 'Fechou a loja. Só não fecha a estátua!', look: { skin: '#e8b48a', hair: '#dcb48c', shirt: '#1f8a3c', pants: '#e0b820' } },
  { id: 'nikolas', city: 'belo_horizonte', name: 'Nikolas do Reels', title: 'Nikolas Ferreira · político influenciador', cls: 'PODER', pol: 'nikolasfaker', line: 'Peraí, deixa eu virar o celular. Agora sim: pode perder!', lose: 'Bateria em um por cento, gente. Tchau!', look: { skin: '#e8b48a', hair: '#4a3222', shirt: '#1c2c50', pants: '#20222c' } },
];
const FOE_SIGHT = 4;
const FOE_SIDES = [['up', 0, 1], ['down', 0, -1], ['left', 1, 0], ['right', -1, 0]];   // para onde ele olha; ele fica do lado oposto

// Lugar fora do caminho, a dois passos da passagem (x, y), com a vista livre até ela.
function foeSpot(x, y, taken) {
  for (const [dir, dx, dy] of FOE_SIDES) for (const d of [3, 2]) {
    const px = x + dx * d, py = y + dy * d, clear = [];
    for (let i = 1; i <= d; i++) clear.push([x + dx * i, y + dy * i]);
    if (clear.some(([a, b]) => isSolid(a, b) || tileAt(a, b) === 'water')) continue;
    if (!['grass', 'flower', 'lawn', 'sand'].includes(tileAt(px, py))) continue;
    // não pode tampar passagem: os oito vizinhos precisam estar livres
    let free = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!isSolid(px + a, py + b)) free++;
    if (free < 8 || taken.some(t => Math.abs(t.x - px) + Math.abs(t.y - py) < 7)) continue;
    if (Object.keys(_M.doors).some(k => { const [a, b] = k.split(','); return Math.abs(a - px) + Math.abs(b - py) < 4; })) continue;
    return { x: px, y: py, dir };
  }
  return null;
}

function spawnFoes() {
  World.npcs = World.npcs.filter(n => !n.foe);
  const taken = [], skins = ['#f0c8a0', '#e0ac84', '#c08860', '#8a5a3c'], shirts = ['#8a2f2f', '#2f5a8a', '#3a6b3a', '#7a4a8a', '#a06a20', '#2f6f70', '#6a6a78', '#a04870'], hairs = ['#2a1c14', '#5a3a22', '#8a8a90', '#c09048', '#1c1c24'];
  const add = (spot, foe) => { taken.push(spot); World.npcs.push({ id: 'foe_' + foe.id, x: spot.x, y: spot.y, dir: spot.dir, home: Object.assign({}, spot), look: foe.look, lines: [], foe }); };
  (_M.routeList || []).forEach((r, k) => {
    const f = ROAD_FOES[k % ROAD_FOES.length], n = r.cells.length;
    const foe = { id: 'rota_' + (k + 1), name: f[0], title: f[1], cls: f[2], line: f[3], lose: f[4], city: r.a.id, order: k + 1, look: { skin: skins[k % 4], hair: hairs[(k * 3) % 5], shirt: shirts[(k * 5) % 8], pants: k % 2 ? '#2a2e3e' : '#4a3a2e' } };
    for (let s = 0; s < n; s++) {   // do meio da rota para as pontas
      const i = (n >> 1) + (s % 2 ? 1 : -1) * ((s + 1) >> 1); if (i < 5 || i > n - 6 || tileAt(...r.cells[i]) !== 'path') continue;
      const spot = foeSpot(r.cells[i][0], r.cells[i][1], taken);
      if (spot) { add(spot, foe); break; }
    }
  });
  for (const f of NAMED_FOES) {
    const c = World.cities.find(c => c.id === f.city); let done = false;
    for (let y = c.y + c.h - 2; y > c.y && !done; y--) for (let x = c.x + 2; x < c.x + c.w - 2 && !done; x++) {
      if (tileAt(x, y) !== 'path') continue;
      const spot = foeSpot(x, y, taken);
      if (spot) { add(spot, Object.assign({ order: c.order, named: true }, f)); done = true; }
    }
  }
}

// Adversário ainda não vencido que está vendo o agente em (x, y).
function foeSeeing(x, y) {
  const won = G.foes || {};
  return World.npcs.find(n => {
    if (!n.foe || won[n.foe.id]) return false;
    const [dx, dy] = DIRS[n.dir], ddx = x - n.x, ddy = y - n.y, d = Math.abs(ddx) + Math.abs(ddy);
    if (!d || d > FOE_SIGHT || Math.sign(ddx) !== dx || Math.sign(ddy) !== dy || (ddx && ddy)) return false;
    for (let i = 1; i < d; i++) if (isSolid(n.x + dx * i, n.y + dy * i)) return false;
    return true;
  });
}

// Balão de "!" e caminhada até o agente (também usados pelos capangas do ginásio).
async function noticeAndCome(n) {
  n.alert = true; sfx(988, 0.08); await sleep(80); sfx(1318, 0.16); await sleep(520); n.alert = false;
  const dx = Math.sign(G.x - n.x), dy = Math.sign(G.y - n.y);
  n.dir = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
  while (Math.abs(G.x - n.x) + Math.abs(G.y - n.y) > 1) {
    n.fr = 1 + ((n.x + n.y) & 1);
    await anim(170, k => { n.ox = dx * k; n.oy = dy * k; });
    n.x += dx; n.y += dy; n.ox = n.oy = 0;
  }
  n.fr = 0; G.dir = { right: 'left', left: 'right', down: 'up', up: 'down' }[n.dir];
}
function drawAlert(X, Y) {
  const cx = X + TILE / 2, y = Y - TILE * 0.95;
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2a2433'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(cx - 7, y, 14, 17, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d02030'; ctx.fillRect(cx - 1.5, y + 3, 3, 7); ctx.fillRect(cx - 1.5, y + 11.5, 3, 3);
}

async function fieldFight(n, spotted) {
  const f = n.foe;
  if ((G.foes || {})[f.id]) return talk([`${f.name}: "${f.lose}"`]);
  if (spotted) await noticeAndCome(n);
  const city = cityById(f.city), ref = Math.max(...G.party.map(m => m.lvl));
  // equipe da região, com nível limitado ao da equipe do agente: é obstáculo de estrada, não chefão
  const team = buildGymTeam(Object.assign({}, city, { order: f.order }), 0, false, f.cls).slice(0, f.order > 15 ? 3 : f.order > 4 ? 2 : 1).map(([id, l]) => makeMon(id, Math.max(2, Math.min(l, ref + 1))));
  const home = () => { Object.assign(n, n.home); };
  await transition();
  await versus({ name: f.name, title: f.title, look: n.look, pol: f.pol, lines: [f.line] }, { cls: f.named ? 'NORMAL' : f.cls, team, tag: f.named ? 'APOIADOR NO CAMINHO · PARÓDIA' : 'ADVERSÁRIO NO CAMINHO' });
  const res = await battle({ team, boss: { name: f.name, title: f.title.split(' · ').pop(), look: n.look } });
  home();
  if (res !== 'win') { if (res === 'lose') await whiteout(); return; }
  (G.foes = G.foes || {})[f.id] = true;
  const prize = Math.round((2500 + rand(0, 1500)) * f.order);
  G.money += prize; if (!f.named) G.recovered = (G.recovered || 0) + prize;
  saveGame();
  await say(`${f.name}: "${f.lose}"`);
  await say(f.named ? `${f.name} perdeu a aposta e pagou ${fmtMoney(prize)}.` : `${fmtMoney(prize)} apreendidos. Direto para o Cofre Público!`);
  closeDlg();
}

// ---------- Itens escondidos ----------
// Cada jogo novo espalha os itens de um jeito: um por rota, mais algumas Emendas Pix (o item que sobe um nível).
const EMENDAS = 6;
const LOOT_TIERS = [
  ['mandado', 'mandado', 'cafe', 'habeas'],
  ['tornozeleira', 'tornozeleira', 'cafeforte', 'atestado', 'academia', 'oratoria', 'corrida'],
  ['preventiva', 'preventiva', 'atestado', 'cafepalacio', 'plano', 'colete', 'consulta'],
];
let hiddenItems = null, hiddenSeed = null;
function reachableMap() {
  if (reachableMap.m) return reachableMap.m;
  const m = new Uint8Array(MAP_W * MAP_H), s = startPos(), q = [s.y * MAP_W + s.x]; m[q[0]] = 1;
  for (let h = 0; h < q.length; h++) {
    const x = q[h] % MAP_W, y = (q[h] / MAP_W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, j = ny * MAP_W + nx;
      if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H || m[j] || SOLID.has(tileAt(nx, ny))) continue;
      m[j] = 1; q.push(j);
    }
  }
  return (reachableMap.m = m);
}
function scatterItems() {
  if (G.seed == null) G.seed = Math.floor(Math.random() * 1e9);
  if (hiddenItems && hiddenSeed === G.seed) return hiddenItems;
  const R = rng(G.seed), ok = reachableMap(), items = [], routes = _M.routeList || [];
  const place = (r, k, item, id) => {
    let best = null, score = -1;
    for (let t = 0; t < 220; t++) {   // sorteia pontos perto da rota e fica com o mais escondido
      const [cx, cy] = r.cells[Math.floor(R() * r.cells.length)], x = cx + Math.floor(R() * 21) - 10, y = cy + Math.floor(R() * 21) - 10, kind = tileAt(x, y);
      if (x < 1 || y < 1 || x >= MAP_W - 1 || y >= MAP_H - 1 || !ok[y * MAP_W + x] || !['grass', 'flower', 'tall', 'sand'].includes(kind) || isSolid(x, y)) continue;
      if (_M.boxGrid && _M.boxGrid[y * MAP_W + x]) continue;   // nunca dentro da cidade
      if (Math.abs(x - cx) + Math.abs(y - cy) < 4 || items.some(i => Math.abs(i.x - x) + Math.abs(i.y - y) < 6)) continue;
      let walls = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (SOLID.has(tileAt(x + a, y + b))) walls++;
      const s = walls + (kind === 'tall' ? 2 : 0) + R();
      if (s > score) { score = s; best = { id, item, x, y }; }
    }
    if (best) items.push(best);
  };
  routes.forEach((r, k) => { const t = LOOT_TIERS[k < 6 ? 0 : k < 15 ? 1 : 2]; place(r, k, t[Math.floor(R() * t.length)], 'i' + k); });
  const order = routes.map((_, k) => k).slice(1);
  for (let e = 0; e < EMENDAS && order.length; e++) { const k = order.splice(Math.floor(R() * order.length), 1)[0]; place(routes[k], k, 'emenda', 'e' + e); }
  hiddenSeed = G.seed;
  return (hiddenItems = items);
}
const itemAt = (x, y) => scatterItems().find(i => i.x === x && i.y === y && !(G.picked || {})[i.id]);

async function pickItem(it) {
  (G.picked = G.picked || {})[it.id] = true;
  const n = it.item === 'mandado' ? 3 : 1;
  G.items[it.item] = (G.items[it.item] || 0) + n;
  saveGame();
  for (const f of [659, 784, 988]) { sfx(f, 0.1); await sleep(95); }
  if (it.item === 'emenda') await talk(['Uma EMENDA PIX caída no mato! Ninguém sabe quem mandou, nem para quê.', 'Use na MOCHILA: um político da sua equipe sobe um nível na hora.']);
  else await talk([`Você achou ${n > 1 ? n + 'x ' : ''}${ITEMS[it.item].name} no mato! ${pick(['Alguém dispensou durante a operação.', 'Ainda está na embalagem.', 'Ninguém vai dar falta disso.'])}`]);
}

// Envelope meio escondido; no mato alto só o brilho aparece.
function drawHiddenItems(camX, camY, VW, VH) {
  const t = performance.now() / 1000;
  for (const i of scatterItems()) {
    const X = i.x * TILE - camX, Y = i.y * TILE - camY;
    if (X < -TILE || Y < -TILE || X > VW || Y > VH || (G.picked || {})[i.id]) continue;
    if (tileAt(i.x, i.y) !== 'tall') { ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(X + 10, Y + 24, 13, 2); ctx.fillStyle = '#5a4426'; ctx.fillRect(X + 10, Y + 16, 12, 9); ctx.fillStyle = '#d8b878'; ctx.fillRect(X + 11, Y + 17, 10, 7); ctx.fillStyle = '#a88848'; ctx.fillRect(X + 11, Y + 19, 10, 1); }
    const p = (t + i.x * 0.37) % 2.4;
    if (p < 0.5) { const r = 5 * Math.sin(p / 0.5 * Math.PI); ctx.fillStyle = '#fffbd8'; ctx.fillRect(X + 20 - r, Y + 14.5, r * 2, 1.5); ctx.fillRect(X + 19.3, Y + 15.3 - r, 1.5, r * 2); }
  }
}

// ---------- Almoxarifado: mercadoria liberada aos poucos ----------
// O estoque acompanha a capital mais avançada já visitada, limitado pelas insígnias (mesma conta dos ginásios).
const stockTier = () => Math.min(Math.max(1, ...(World.cities || []).filter(c => (G.visited || {})[c.id]).map(c => c.order)), badgeCount() + 3);
const stockList = (tier = stockTier()) => SHOP.filter(k => (ITEMS[k].tier || 1) <= tier);
async function announceStock() {
  const now = stockTier(), was = G.stock || 1;
  if (now <= was) return;
  G.stock = now;
  const fresh = SHOP.filter(k => (ITEMS[k].tier || 1) > was && (ITEMS[k].tier || 1) <= now);
  if (fresh.length) await say(fresh.length > 4 ? 'Chegou mercadoria nova no almoxarifado: cursos de treino e equipamentos melhores!' : `Chegou mercadoria nova no almoxarifado: ${fresh.map(k => ITEMS[k].name).join(', ')}!`);
}
