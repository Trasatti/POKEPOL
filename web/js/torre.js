// POKÉPOL — Trump Tower: a fase final, liberada depois do Congresso. Quatro andares, um por classe de crime, só com
// políticos filiados ao PL (menos a família Bolsonaro, que fica para a cobertura); entre eles, o elevador com a
// dancinha na telinha. Sátira: os agentes da torre são fictícios e as falas são inventadas.

// Reservas do PL por classe. Fontes de filiação: docs/politicos-*.json e fichas do jogo. Rever quando mudarem de partido.
const TOWER_PL = {
  LAVAGEM: ['sacostenes', 'razukbicho', 'mauromoraespr', 'laranjalvaro'],
  PROPINA: ['valdemensal', 'maranhaozito', 'pastorgilpina', 'boscopropina', 'arrudabigode', 'cezinhatransparencia', 'fragalhado', 'azamboiada'],
  DESVIO: ['jordyaluga', 'friasdark', 'discalculayer', 'gregfantasma'],
  PODER: ['nikolasfaker', 'englerfake', 'sheilafake', 'assumcaotornozeleira', 'gilvanquinto', 'belotabusca', 'ceperjao', 'abinzinho', 'zambellina', 'generalzao', 'francisfake'],
};
const TOWER_FAMILY = ['emprestinho', 'carluxo', 'rachadinho', 'tarifardo', 'golpenaro'];   // Jair é sempre o último

const TOWER_FLOORS = [
  { cls: 'LAVAGEM', label: 'Lavanderia Dourada', trainers: [
    { name: 'Bob Sabão', title: 'Camareiro de Notas', line: 'Aqui o dólar entra sujo e sai com cheirinho de lavanda.', lose: 'Minha espuma acabou!', look: { hair: '#6a4326', shirt: '#4a9ad8', pants: '#f0f0f0' } },
    { name: 'Miss Alvejante', title: 'Gerente de Tecidos Finos', line: 'Dinheiro delicado, só na água fria.', lose: 'Você desbotou a minha equipe!', look: { hair: '#f0d060', shirt: '#e8e8f4', pants: '#2f6fb0' } },
    { name: 'Tony Centrífuga', title: 'Operador de Giro', line: 'Vou girar tanto que você esquece de onde veio.', lose: 'Fiquei tonto...', look: { hair: '#2a2a30', shirt: '#2f7fc8', pants: '#2a2a34' } },
    { name: 'Sir Offshore', title: 'Consultor de Ilhas', line: 'Minha empresa fica numa ilha. A ilha fica numa gaveta.', lose: 'Afundou a minha ilha!', look: { hair: '#c8c8d0', shirt: '#f0c020', pants: '#3a3a44' } } ] },
  { cls: 'PROPINA', label: 'Balcão de Gorjetas', trainers: [
    { name: 'Lobby Larry', title: 'Lobista do Saguão', line: 'O saguão se chama lobby por minha causa.', lose: 'Vou precisar de um reembolso.', look: { hair: '#8a5a2a', shirt: '#8a2430', pants: '#2a2a34' } },
    { name: 'Tia Gorjeta', title: 'Caixa do Restaurante', line: 'Os dez por cento aqui são sessenta.', lose: 'A conta, por favor.', look: { hair: '#b04030', shirt: '#3f9a50', pants: '#4a3a2e' } },
    { name: 'Jimmy Maleta', title: 'Carregador de Bagagem', line: 'Não pergunte o que tem na mala. Ela pergunta por você.', lose: 'A alça arrebentou!', look: { hair: '#2a2a30', shirt: '#b98a0c', pants: '#6a3c1e', cap: '#8a2430' } },
    { name: 'Madame Envelope', title: 'Relações Públicas', line: 'Prefere pardo ou branco? O envelope, querido.', lose: 'Devolvido ao remetente...', look: { hair: '#1a1a22', shirt: '#c040a0', pants: '#1a1a22' } } ] },
  { cls: 'DESVIO', label: 'Departamento do Muro', trainers: [
    { name: 'Bill Tijolo', title: 'Mestre do Muro', line: 'O muro já custou três muros. Falta o muro.', lose: 'Caiu mais um pedaço!', look: { hair: '#8a5a2a', shirt: '#e07a20', pants: '#3a4a6a', cap: '#f0c020' } },
    { name: 'Dona Aditiva', title: 'Fiscal de Contratos', line: 'Assina aqui. E aqui. E no aditivo do aditivo.', lose: 'Meu prazo venceu!', look: { hair: '#c8c8d0', shirt: '#d2602a', pants: '#4a3a2e' } },
    { name: 'Chuck Betoneira', title: 'Engenheiro de Fachada', line: 'A fachada é de ouro. A viga é de papelão.', lose: 'Desabei.', look: { hair: '#3a2a20', shirt: '#8a8a92', pants: '#2f4a7a', cap: '#f8f8f8' } },
    { name: 'Kelly Planilha', title: 'Contadora Criativa', line: 'Na minha planilha, dois mais dois dá um helicóptero.', lose: 'Deu erro de referência!', look: { hair: '#e0a040', shirt: '#4a8a5a', pants: '#2a2a34' } } ] },
  { cls: 'PODER', label: 'Sala dos Decretos', trainers: [
    { name: 'Major Tarifa', title: 'Chefe da Alfândega', line: 'Cinquenta por cento de tarifa sobre cada passo seu!', lose: 'Suspendo a tarifa por noventa dias.', look: { hair: '#c8c8d0', shirt: '#5a6a3a', pants: '#3a4a2a', cap: '#3a4a2a' } },
    { name: 'Senhora Caneta', title: 'Redatora de Decretos', line: 'Assinei um decreto proibindo você de ganhar.', lose: 'O decreto foi revogado...', look: { hair: '#8a2a2a', shirt: '#8a4bb0', pants: '#1a1a22' } },
    { name: 'Agente Smith Jr.', title: 'Segurança do Saguão', line: 'Área restrita. Nem eu sei por quê.', lose: 'Câmbio... desligo.', look: { hair: '#1a1a22', shirt: '#1a1a22', pants: '#1a1a22' } },
    { name: 'Coronel Boné', title: 'Guardião do Elevador', line: 'O chefe está dançando. Ninguém sobe durante a dança!', lose: 'Pode subir. A música está quase acabando.', look: { hair: '#c08860', shirt: '#2a4aa0', pants: '#e8e8e8', cap: '#d02030' } } ] },
];
const TOWER_TOP = TOWER_FLOORS.length;   // índice da cobertura
const TRUMP_LOOK = { trump: true };
const towerState = () => (G.tower = G.tower || { floor: 0, f: {}, done: false });
const towerDone = () => !!((G.tower || {}).done);
const towerOpen = () => (G.badges || []).includes(BOSSES.cunha.badge);

// Quatro ou cinco políticos do PL, com maioria da classe do andar.
function towerTeam(cls) {
  const lv = cityArea(cityById('brasilia')).levels, size = rand(4, 5), sh = a => a.slice().sort(() => Math.random() - 0.5);
  const home = sh(TOWER_PL[cls]).slice(0, size - 1), rest = sh(CLASSES.filter(c => c !== cls).flatMap(c => TOWER_PL[c]));
  while (home.length < size) home.splice(rand(0, home.length), 0, rest.pop());
  return home.map(id => [id, rand(lv[0], lv[1])]);
}
const towerFamily = () => { const hi = cityArea(cityById('brasilia')).levels[1]; return TOWER_FAMILY.map((id, i) => [id, hi - 2 + Math.floor(i / 2)]); };

// Equipe final: os filhos em nível próximo e Jair, o último, acima de todos.
function familyTeam() {
  const team = fitTeam(towerFamily(), 'leader', 27), top = Math.max(partyRef() - 1, cityArea(cityById('brasilia')).levels[1]);
  return team.map((m, i) => trainTop(makeMon(m.id, Math.min(100, i === team.length - 1 ? Math.min(66, top + 2) : Math.min(m.lvl, Math.min(66, top + 2) - 1))), 54));
}

// ---------- Entrada ----------
async function towerSequence() {
  if (!towerOpen()) return talk(['Palácio do Planalto.', 'A pista leva para fora do país. Primeiro, a intervenção no Congresso.']);
  if (towerDone()) return talk(['Palácio do Planalto. Tudo em ordem, por enquanto.', 'Na parede, um cartão-postal: "Saudades da torre. A dança continua."']);
  const st = towerState();
  if (!st.seen) {
    await say('O Palácio do Planalto está vazio. Na mesa, um bilhete:');
    await say('"Fomos para a Trump Tower. Não conte para a Federal."');
    await say(`Ministro Flávio Dino: "A cooperação internacional autorizou, agente ${G.name}. É a operação final!"`);
  }
  await say(st.floor ? `Voltar à Trump Tower? O elevador para no ${st.floor >= TOWER_TOP ? 'último andar' : st.floor + 1 + 'º andar'}.` : 'Embarcar para Nova York agora?', { wait: false });
  if (!(await yesNo())) { closeDlg(); return; }
  closeDlg();
  const back = { x: G.x, y: G.y, dir: 'down' };
  await flyToTower(!st.seen); st.seen = true;
  INT = { tower: true, back, npcs: [] };
  if (st.floor > 0) await rideElevator(0, st.floor);
  await enterTowerFloor(st.floor);
}

async function flyToTower(long) {
  S.mode = 'cutscene';
  if (long) {
    S.cut = { phase: 'takeoff', x: 120, y: 205, rot: 0, label: 'Decolando de Brasília...' }; sfx(140, 0.6, 'sawtooth', 0.03);
    await anim(1500, k => { const l = Math.max(0, (k - 0.45) / 0.55); S.cut.x = 120 + 260 * k * k; S.cut.dash = -k * 900; S.cut.y = 205 - 230 * l * l; S.cut.rot = -0.35 * l; });
    S.cut = { phase: 'cruise', x: SW / 2, y: SH / 2, rot: 0, label: 'Voando para Nova York...' };
    await anim(1500, k => { S.cut.y = SH / 2 + Math.sin(k * Math.PI * 2) * 6; });
  }
  S.cut = { phase: 'torre', k: 0 };
  [196, 262, 330, 392].forEach((f, i) => setTimeout(() => sfx(f, 0.22, 'triangle', 0.06), i * 170));
  await anim(long ? 2600 : 1300, k => { S.cut.k = k; });
}

function drawTowerFacade() {
  const t = performance.now() / 1000, k = 1 - Math.pow(1 - S.cut.k, 3), R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const g = ctx.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, '#0c1030'); g.addColorStop(0.7, '#4a2a5a'); g.addColorStop(1, '#c86a3a'); ctx.fillStyle = g; ctx.fillRect(0, 0, SW, SH);
  for (let i = 0; i < 40; i++) R((i * 71) % SW, (i * 43) % 130, 1, 1, 'rgba(255,255,255,.6)');
  for (let i = 0; i < 14; i++) { const h = 60 + (i * 37) % 80, x = i * 36 - 8; R(x, SH - h, 30, h, '#1a1834'); for (let a = 0; a < 4; a++) for (let b = 0; b < h / 12 - 1; b++) if ((i * 7 + a * 5 + b * 3) % 4) R(x + 4 + a * 6, SH - h + 6 + b * 12, 3, 5, '#e8b050'); }
  const up = (1 - k) * 120; ctx.save(); ctx.translate(0, up);
  for (const [x, y, w] of [[176, 26, 128], [164, 70, 152], [152, 120, 176]]) { R(x, y, w, SH, '#2a2016'); for (let i = 0; i < w / 8; i++) R(x + i * 8 + 1, y + 3, 6, SH, i % 3 === (Math.floor(t * 3) % 3) ? '#f0c860' : '#c89838'); for (let j = y + 14; j < SH; j += 12) R(x, j, w, 2, '#6a4a18'); }
  R(140, 196, 200, 26, '#1a140c'); R(142, 198, 196, 22, '#2a2016');
  ctx.textAlign = 'center'; ctx.font = '15px "Press Start 2P", monospace'; ctx.fillStyle = Math.floor(t * 4) % 6 ? '#ffd860' : '#fff6c0'; ctx.fillText('TRUMP TOWER', SW / 2, 216);
  R(212, 226, 56, 44, '#14101c'); R(214, 228, 25, 42, '#8a6a28'); R(241, 228, 25, 42, '#8a6a28'); ctx.restore();
  R(0, 0, SW, 24, 'rgba(14,28,72,.75)'); ctx.fillStyle = '#f4c430'; ctx.font = '800 13px Nunito, sans-serif'; ctx.fillText('Nova York · a operação final', SW / 2, 16); ctx.textAlign = 'left';
}

// ---------- Andares ----------
async function enterTowerFloor(f) {
  const st = towerState(), back = INT.back; st.floor = Math.max(st.floor, f);
  if (f >= TOWER_TOP) return enterPenthouse(back);
  const fl = TOWER_FLOORS[f], fs = st.f[f] = st.f[f] || { beaten: 0 }, n = fl.trainers.length, skins = ['#e0ac84', '#f0c8a0', '#a8744c', '#e8b890'];
  if (!fs.teams) fs.teams = fl.trainers.map(() => towerTeam(fl.cls));
  const room = buildInterior(n); room.g[1][INT_MID] = 'V';
  for (let y = 2; y < 6; y++) room.g[y][INT_MID] = 'c';
  if (fs.beaten >= n) room.g[6][INT_MID] = 'd';
  INT = { tower: true, floor: f, back, room, cls: fl.cls, st: fs, g: { trainers: fl.trainers, boss: { name: 'O elevador' } }, city: Object.assign({}, cityById('brasilia'), { order: 27 }), reroll: () => towerTeam(fl.cls), npcs: [] };
  room.trainers.forEach(t => INT.npcs.push({ role: 'capanga', k: t.k, x: t.x, y: t.y, dir: t.dir, look: Object.assign({ skin: skins[t.k % 4] }, fl.trainers[t.k].look) }));
  G.x = room.start.x; G.y = room.start.y; G.dir = 'up'; S.moving = false; S.mode = 'world'; saveGame();
  const T = TYPES[fl.cls], w = TYPES[losesTo(fl.cls)], b = el('div', 'gym-banner', `<div class="gi">${T.icon}</div><div class="gl">TRUMP TOWER · ${f + 1}º ANDAR</div><div class="gt">${fl.label.toUpperCase()}</div><div class="gw">Classe: ${T.label} · Ponto fraco: ${w.icon} ${w.label}</div>`);
  b.style.setProperty('--gc', T.color); S.iris = 0; ui.appendChild(b); await sleep(1700); b.remove(); await iris(0, 1); await autoWalk('up', 1);
  if (!f && !fs.beaten && !fs.seen) { fs.seen = true; await talk(['São quatro andares, um para cada classe de crime. Todos os políticos aqui são do PL.', 'Vença os quatro agentes do andar para liberar o elevador. Ele também recupera a sua equipe.', 'O tapete da entrada leva de volta a Brasília. O andar alcançado fica guardado.']); }
}

function buildPenthouse() {
  const W = INT_W, H = 11, g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => x === 0 || x === W - 1 || y === 0 || y === H - 1 ? '#' : y === 1 ? 'W' : 'd'));
  for (const x of [1, 3, W - 4, W - 2]) { g[2][x] = 'D'; g[7][x] = 'P'; }
  for (let y = 5; y < H - 1; y++) g[y][INT_MID] = 'c';
  g[H - 1][INT_MID] = 'E';
  return { w: W, h: H, g, start: { x: INT_MID, y: H - 2 }, boss: { x: INT_MID, y: 4 }, trainers: [], loot: [] };
}
async function enterPenthouse(back) {
  const room = buildPenthouse();
  INT = { tower: true, floor: TOWER_TOP, back, room, cls: 'TORRE', st: { beaten: 0 }, g: { trainers: [] }, npcs: [{ role: 'trump', x: room.boss.x, y: room.boss.y, dir: 'down', look: TRUMP_LOOK }] };
  G.x = room.start.x; G.y = room.start.y; G.dir = 'up'; S.moving = false; S.mode = 'world'; saveGame();
  S.iris = 0; await iris(0, 1); await autoWalk('up', 3); await danceBeat(1500);
  await fightTrump();
}

function towerStep() {
  if (intTile(G.x, G.y) === 'E') { runScript(leaveTower); return true; }
  return false;
}
async function leaveTower() {
  await say('Descer e voltar para Brasília?', { wait: false });
  const ok = await yesNo(); closeDlg();
  if (ok) return leaveGym();
  G.y--; G.dir = 'up';
}
function towerPress(n, t) {
  if (n && n.role === 'trump') { runScript(fightTrump); return true; }
  if (t === 'V') { runScript(async () => { await say(INT.floor + 1 >= TOWER_TOP ? 'O elevador está tocando música. Subir até a cobertura?' : 'Pegar o elevador para o próximo andar?', { wait: false }); const ok = await yesNo(); closeDlg(); if (!ok) return; const f = INT.floor; await rideElevator(f, f + 1); await enterTowerFloor(f + 1); }); return true; }
  return false;
}

// ---------- Elevador ----------
async function danceBeat(ms) {   // batida curta, composta para o jogo
  const bass = [110, 110, 165, 110, 131, 131, 196, 147], t0 = performance.now();
  for (let i = 0; performance.now() - t0 < ms; i++) { sfx(bass[i % 8], 0.11, 'triangle', 0.07); if (i % 2) sfx(1760, 0.025, 'square', 0.012); await sleep(165); }
}
async function rideElevator(from, to) {
  const last = to >= TOWER_TOP;
  await iris(1, 0, 260); S.iris = null;
  S.mode = 'elevador'; S.elev = { from, to, k: 0, door: 0, walk: 0 };
  const beat = danceBeat(last ? 5200 : 2600);
  await anim(last ? 5200 : 2600, k => { S.elev.k = k; });
  await beat; healAll();
  sfx(1046, 0.12, 'triangle', 0.08); await sleep(120); sfx(784, 0.25, 'triangle', 0.08);
  await anim(650, k => { S.elev.door = k; });
  if (last) await danceBeat(1300);
  await anim(650, k => { S.elev.walk = k; });
  S.elev = null;
}
function drawElevator() {
  const e = S.elev; if (!e) { ctx.fillStyle = '#0a0812'; ctx.fillRect(0, 0, SW, SH); return; }
  const t = performance.now() / 1000, R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }, last = e.to >= TOWER_TOP, moving = e.k < 1;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, SW, SH); ctx.clip(); if (moving) ctx.translate(0, Math.sin(t * 40) * 0.6);
  R(0, 0, SW, SH, '#8a6420'); for (let x = 0; x < SW; x += 40) { R(x + 2, 0, 36, SH, '#c89838'); R(x + 5, 8, 30, 190, '#dcb050'); R(x + 5, 8, 3, 190, '#f4dc90'); }
  R(0, 214, SW, 56, '#5a1a24'); R(0, 214, SW, 3, '#f0d070'); R(0, 150, SW, 4, '#f4dc90');
  // porta: atrás dela, o andar de destino
  const dx = 176, dy = 52, dw = 128, dh = 164, op = e.door * 62;
  R(dx - 8, dy - 8, dw + 16, dh + 8, '#6a4a18'); ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip();
  const th = last ? INT_THEME.TORRE : INT_THEME[TOWER_FLOORS[e.to].cls];
  R(dx, dy, dw, dh, th.wall); R(dx, dy + 96, dw, 6, th.trim); R(dx, dy + 102, dw, 62, th.dais[0]); R(dx + 44, dy + 102, 40, 62, th.carpet);
  if (last) { const im = trumpSprite(trumpPhase()); ctx.drawImage(im, dx + 34, dy + 48, 60, 80); }
  else { ctx.font = '40px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(TYPES[TOWER_FLOORS[e.to].cls].icon, SW / 2, dy + 66); }
  for (const s of [-1, 1]) { const x = s < 0 ? dx - op : dx + 64 + op; R(x, dy, 64, dh, '#b0b4c0'); R(x + 3, dy + 3, 58, dh - 6, '#d0d4de'); R(x + 10, dy + 10, 6, dh - 20, '#e8ecf4'); R(s < 0 ? x + 62 : x, dy, 2, dh, '#6a6e7a'); }
  ctx.restore();
  // visor do andar
  const f = Math.min(e.to, Math.floor(e.from + (e.to - e.from) * e.k + 0.02)), lab = f >= TOWER_TOP ? 'COB' : f + 1 + 'º';
  R(204, 12, 72, 28, '#1a140c'); R(206, 14, 68, 24, '#2a0a0a'); ctx.textAlign = 'center'; ctx.font = '14px "Press Start 2P", monospace'; ctx.fillStyle = '#ff5040'; ctx.fillText((moving && Math.floor(t * 4) % 2 ? '▲' : ' ') + lab, SW / 2, 33);
  // telinha com a dança
  const tx = 330, ty = 36, tw = 126, thh = 104;
  R(tx - 6, ty - 6, tw + 12, thh + 12, '#14101c'); R(tx, ty, tw, thh, '#2a4aa0'); ctx.save(); ctx.beginPath(); ctx.rect(tx, ty, tw, thh); ctx.clip();
  for (let i = 0; i < 8; i++) R(tx, ty + i * 14, tw, 7, i % 2 ? '#c03040' : '#e8e8f0');
  for (let i = 0; i < 5; i++) { ctx.fillStyle = `hsla(${(t * 90 + i * 72) % 360},90%,60%,.3)`; ctx.beginPath(); ctx.moveTo(tx + i * 30, ty); ctx.lineTo(tx + i * 30 + Math.sin(t * 2 + i) * 50 - 18, ty + thh); ctx.lineTo(tx + i * 30 + Math.sin(t * 2 + i) * 50 + 18, ty + thh); ctx.fill(); }
  ctx.drawImage(trumpSprite(trumpPhase()), tx + 26, ty + 4, 75, 100);
  for (let y = 0; y < thh; y += 3) R(tx, ty + y, tw, 1, 'rgba(0,0,0,.16)'); ctx.restore();
  R(tx + 4, ty + thh - 14, 34, 11, '#d02030'); ctx.fillStyle = '#fff'; ctx.font = '800 8px Nunito, sans-serif'; ctx.fillText('AO VIVO', tx + 21, ty + thh - 5.5);
  // painel de botões
  R(52, 60, 58, 116, '#6a4a18'); R(55, 63, 52, 110, '#e8d090');
  for (let i = 0; i <= TOWER_TOP; i++) { const y = 160 - i * 21, on = i === e.to; ctx.fillStyle = on ? '#fff0a0' : '#c8a850'; ctx.beginPath(); ctx.arc(81, y, 8, 0, 7); ctx.fill(); ctx.strokeStyle = on ? '#e04030' : '#8a6420'; ctx.lineWidth = on ? 2 : 1; ctx.stroke(); ctx.fillStyle = '#2a2016'; ctx.font = '800 8px Nunito, sans-serif'; ctx.fillText(i >= TOWER_TOP ? '★' : i + 1, 81, y + 3); }
  // o agente, de costas, entra quando a porta abre
  const im = personSprite(AGENT_LOOK, 'up', e.walk && Math.floor(t * 8) % 2 ? 1 : 0), h = 92 - 30 * e.walk, w = h * im.width / im.height;
  ctx.globalAlpha = 1 - Math.max(0, e.walk - 0.7) / 0.3; ctx.drawImage(im, SW / 2 - w / 2, 256 - 44 * e.walk - h, w, h); ctx.globalAlpha = 1;
  R(0, 0, SW, 0, '#000'); ctx.textAlign = 'left'; ctx.restore();
}

// ---------- A dancinha ----------
// Caricatura própria, 48x64, em oito quadros: quadril de um lado para o outro e punhos alternados na altura do peito.
const trumpPhase = () => Math.floor(performance.now() / 125) % 8;
const trumpCache = [];
function trumpSprite(f) {
  if (trumpCache[f]) return trumpCache[f];
  const [c, x] = mkCanvas(48, 64), R = (i, j, w, h, col) => { x.fillStyle = col; x.fillRect(i, j, w, h); };
  const a = f / 8 * Math.PI * 2, hip = Math.round(Math.sin(a) * 4), bob = Math.round(Math.abs(Math.cos(a)) * 1.6), lean = Math.round(Math.sin(a) * -1), p = Math.round(Math.sin(a * 2) * 6);
  const suit = '#23305c', dark = '#182244', skin = '#f0a060', shade = '#d8844a', hair = '#f6d468', hairD = '#d8ac3c';
  const cx = 24 + hip, y0 = 26 + bob;
  R(17 + Math.round(hip / 2), 46 + bob, 6, 14 - bob, dark); R(25 + Math.round(hip / 2), 46 + bob, 6, 14 - bob, suit); R(14, 59, 9, 3, '#14101c'); R(25, 59, 9, 3, '#14101c');   // pernas e sapatos
  R(cx - 10, y0, 20, 20, suit); R(cx - 9, y0 + 18, 18, 5, dark); R(cx - 11, y0 + 1, 2, 12, dark); R(cx + 9, y0 + 1, 2, 12, dark);   // paletó
  R(cx - 4, y0, 8, 11, '#f4f4f8'); R(cx - 3, y0 + 11, 6, 3, '#f4f4f8'); R(cx - 1, y0 + 1, 3, 22, '#d01828'); R(cx - 2, y0 + 17, 5, 5, '#d01828'); R(cx - 1, y0 + 1, 1, 21, '#f04050');   // gravata comprida
  for (const s of [-1, 1]) {   // braços dobrados, punhos que vão e voltam
    const up = s * p, ex = cx + s * 13, fy = y0 + 9 + up;
    R(ex - 2, y0 + 1, 5, 12, suit); R(ex - 2, y0 + 11, 5, 3, dark); R(Math.min(ex, cx + s * 8) - 1, fy + 1, 8, 4, suit); R(cx + s * 7 - 1 + (s < 0 ? -1 : 0), fy + 1, 2, 4, '#f4f4f8'); R(cx + s * 5 - 3, fy - 1, 6, 6, skin); R(cx + s * 5 - 3, fy + 3, 6, 2, shade);
  }
  const hx = cx + lean, hy = 9 + bob;
  R(hx - 7, hy + 2, 14, 15, skin); R(hx - 6, hy + 16, 12, 2, shade); R(hx - 8, hy + 7, 1, 4, shade); R(hx + 7, hy + 7, 1, 4, shade);   // rosto
  R(hx - 5, hy + 7, 4, 3, '#ffd0a0'); R(hx + 1, hy + 7, 4, 3, '#ffd0a0'); R(hx - 4, hy + 8, 2, 1, '#2a4a7a'); R(hx + 2, hy + 8, 2, 1, '#2a4a7a'); R(hx - 5, hy + 6, 4, 1, hairD); R(hx + 1, hy + 6, 4, 1, hairD);
  R(hx - 1, hy + 9, 2, 3, shade); if (f % 4 < 2) R(hx - 2, hy + 13, 4, 2, '#a83a3a'); else R(hx - 3, hy + 13, 6, 1, '#a83a3a');
  R(hx - 8, hy - 2, 16, 5, hair); R(hx - 9, hy + 1, 3, 6, hair); R(hx + 6, hy + 1, 3, 6, hair); R(hx - 6, hy - 4, 15, 3, hair); R(hx + 4, hy + 2, 6, 2, hair); R(hx - 7, hy + 3, 9, 1, hairD); R(hx - 4, hy - 3, 11, 1, '#fff0a8'); R(hx + 7, hy - 1, 3, 3, hairD);   // topete
  outline(c);
  return (trumpCache[f] = c);
}

// ---------- Luta final ----------
async function fightTrump() {
  const B0 = BOSSES.bolsonaro;
  await say(`${B0.name}: "Você chegou! Tremendo agente. Todo mundo diz isso. Pare a música... não, deixe a música."`);
  await say('Iniciar a luta final?', { wait: false });
  if (!(await yesNo())) { closeDlg(); return; }
  closeDlg();
  const team = familyTeam();
  await transition();
  await versus({ name: B0.name, title: 'Donald Trump · Dono da torre', look: TRUMP_LOOK, lines: B0.intro }, { cls: 'NORMAL', team, leader: true, tag: 'CHEFÃO FINAL · PARÓDIA' });
  const res = await battle({ team, boss: { name: B0.name, title: 'Dono da torre', look: TRUMP_LOOK, lead: true, heals: 2 } });
  if (res !== 'win') { if (res === 'lose') await whiteout(); return; }
  const st = towerState(), prize = B0.prize * 500; st.done = true; G.greencard = true;
  if (!G.badges.includes(B0.badge)) G.badges.push(B0.badge);
  G.money += prize; G.recovered = (G.recovered || 0) + prize; refreshGates(); saveGame();
  await say(`${B0.name}: "${B0.lose}"`);
  await say(`${B0.name}: "Mas gostei de você. Tome isto. É o melhor. Ninguém tem um igual."`);
  closeDlg();
  const pop = el('div', 'green-card'); pop.appendChild(greenCard()); ui.appendChild(pop);
  for (const f of [523, 659, 784, 1046, 1318]) { sfx(f, 0.16); await sleep(150); }
  await say(`${G.name} recebeu o GREEN CARD!`);
  await say(`${B0.title} concluída! Você também recebeu o ${B0.badge} e ${fmtMoney(prize)} em bens recuperados.`);
  pop.remove(); closeDlg();
  await leaveGym(); await ending(); await checkGameComplete();
}
function greenCard() {
  const [c, x] = mkCanvas(300, 188), R = (i, j, w, h, col) => { x.fillStyle = col; x.fillRect(i, j, w, h); }, T = (s, i, j, f, col) => { x.font = f; x.fillStyle = col; x.fillText(s, i, j); };
  const g = x.createLinearGradient(0, 0, 300, 188); g.addColorStop(0, '#d8f0d0'); g.addColorStop(0.5, '#a8dca8'); g.addColorStop(1, '#78b890'); x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, 300, 188, 12); x.fill();
  x.strokeStyle = 'rgba(30,110,70,.18)'; for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(230, 110, 8 + i * 7, 0, 7); x.stroke(); }
  R(0, 14, 300, 28, '#1e6e46'); T('GREEN CARD', 12, 35, '800 20px Nunito, sans-serif', '#fff'); x.textAlign = 'right'; T('PARÓDIA · SEM VALOR LEGAL', 290, 33, '700 10px Nunito, sans-serif', '#d8f0d0'); x.textAlign = 'left';
  R(12, 54, 84, 104, '#f4f8f0'); x.imageSmoothingEnabled = false; const im = personSprite(AGENT_LOOK, 'down', 0), h = 96; x.drawImage(im, 54 - h * im.width / im.height / 2, 60, h * im.width / im.height, h);
  const row = (k, v, y) => { T(k, 108, y, '700 9px Nunito, sans-serif', '#2a6a4a'); T(v, 108, y + 15, '800 14px Nunito, sans-serif', '#14301f'); };
  row('NOME', G.name.toUpperCase().slice(0, 18), 64); row('PROFISSÃO', 'AGENTE DA PF', 96); row('CATEGORIA', 'CAMPEÃO DA TORRE', 128); T('VALE UMA DANÇA', 108, 166, '800 10px Nunito, sans-serif', '#1e6e46');
  x.save(); x.beginPath(); x.rect(236, 100, 58, 76); x.clip(); x.globalAlpha = 0.85; x.drawImage(trumpSprite(1), 238, 102, 54, 72); x.restore();
  return c;
}
