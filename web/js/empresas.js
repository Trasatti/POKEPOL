// POKÉPOL — zonas de treinamento: empresas de casos famosos de corrupção.
// A sede tem interior como o dos ginásios (interior.js): secretário na recepção, gerência, diretoria e o dono no gabinete.
// Não há aparições ali: só os inimigos. O empresário luta com os políticos ligados ao caso dele (dados e fontes em data/empresas.json).
// Primeira vitória: o dinheiro do esquema volta ao cofre público. Revanches: treino com recompensa menor.

let EMPRESAS = [];

function loadEmpresas() {
  const src = location.protocol === 'file:' && window.EMPRESAS_DATA ? Promise.resolve(window.EMPRESAS_DATA)
    : fetch('data/empresas.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : window.EMPRESAS_DATA || []).catch(() => window.EMPRESAS_DATA || []);
  return src.then(d => { EMPRESAS = Array.isArray(d) ? d : []; });
}

const empresaById = id => EMPRESAS.find(e => e.id === id);
const partyAvgLevel = () => Math.round(G.party.reduce((a, m) => a + m.lvl, 0) / Math.max(1, G.party.length));

// Equipes: funcionários (personagens fictícios) com políticos sorteados; o dono, só com os ligados ao caso dele.
const EMP_V = 1;
function ownerTeam(E, city) {
  const ids = E.team.map(t => typeof t === 'string' ? t : t.id).filter(id => POL[id]), size = Math.min(ids.length, Math.max(3, teamSize(city.order || 1, 'leader')));
  while (ids.length > size) ids.splice(rand(0, ids.length - 1), 1);
  return ids.map(id => [id, cityArea(city).levels[1]]);
}
const staffTeam = (E, city, k, boss) => buildGymTeam(city, k, false, E.cls, Math.max(1, Math.min(boss - 1, teamSize(city.order || 1, 'guard'))));
function empresaState(E, city) {
  G.empresas = G.empresas || {};
  const st = G.empresas[E.id] = Object.assign({ wins: 0, beaten: 0 }, G.empresas[E.id]);
  if (!st.teams || st.v !== EMP_V || st.clear) {   // primeira visita ou revanche: o prédio inteiro volta ao expediente
    const boss = ownerTeam(E, city);
    st.teams = E.staff.map((s, k) => staffTeam(E, city, k, boss.length)).concat([boss]);
    st.v = EMP_V; st.beaten = 0; st.clear = false;
  }
  return st;
}

async function empresaSequence(b) {
  const E = empresaById(b.empresa || (b.id || '').replace(/^empresa_/, '')), city = E && cityById(E.city);
  if (!E || !city || !E.staff) return talk([`${b.label || 'Empresa'}: portas fechadas. Parece que todo mundo saiu para "almoçar".`]);
  const st = empresaState(E, city); saveGame();
  await enterEmpresa(E, city, st);
}

async function enterEmpresa(E, city, st) {
  sfx(196, 0.12, 'triangle', 0.08); await sleep(120); sfx(147, 0.2, 'triangle', 0.08);
  await iris(1, 0);
  const n = E.staff.length, room = buildInterior(n), skin = '#e0ac84', skins = ['#e0ac84', '#b87a50', '#f0c8a0'];
  room.g[room.trainers[0].y + 1] = room.g[room.trainers[0].y + 1].map(t => t === 'B' ? 'R' : t);   // balcão da recepção
  INT = { emp: E, theme: 'EMP_' + E.id, city, st, cls: E.cls, label: E.building, room, back: { x: G.x, y: G.y, dir: 'down' }, npcs: [], reroll: k => staffTeam(E, city, k, st.teams[n].length),
    g: { trainers: E.staff, boss: { name: E.owner.name, title: `${E.look.fem ? 'Dona' : 'Dono'} · ${E.empresa}`, intro: E.intro, lose: E.lose } } };
  room.trainers.forEach(t => INT.npcs.push({ role: 'capanga', k: t.k, x: t.x, y: t.y, dir: t.dir, look: Object.assign({ skin: skins[t.k % 3] }, E.staff[t.k].look) }));
  INT.npcs.push({ role: 'chefao', x: room.boss.x, y: room.boss.y, dir: 'down', look: Object.assign({ skin }, E.look) });
  INT.npcs.push({ role: 'guia', x: room.guide.x, y: room.guide.y, dir: 'left', look: AGENT_LOOK });
  if (st.beaten >= n) room.g[6][INT_MID] = 'd';
  G.x = room.start.x; G.y = room.start.y; G.dir = 'up'; S.moving = false;
  const b = el('div', 'gym-banner', `<div class="gi">${E.icon}</div><div class="gl">${E.empresa}</div><div class="gt">${E.building.toUpperCase()}</div><div class="gw">${st.wins ? 'Revanche' : `${E.look.fem ? 'Dona' : 'Dono'}: ${E.owner.name}`} · Funcionários e falas são paródia</div>`);
  b.style.setProperty('--gc', E.color);
  ui.appendChild(b);
  [262, 330, 392].forEach((f, i) => setTimeout(() => sfx(f, 0.14, 'square', 0.035), i * 130));
  await sleep(1900); b.remove();
  await iris(0, 1);
  await autoWalk('up', 1);
  if (!st.seen) { st.seen = true; await empresaGuide(); }
}

async function empresaGuide() {
  const { emp: E, st, g } = INT, left = g.trainers.length - st.beaten;
  if (!left) return talk([`Agente da PF: "A diretoria está liberada. ${E.owner.name} espera na sala da presidência!"`]);
  await talk([
    `Agente da PF: "Esta é a sede: ${E.empresa}. Aqui dentro não há político solto. São só os inimigos."`,
    `"Primeiro, a recepção: ${E.staff[0].name}. Depois, a gerência e a diretoria. ${left === 1 ? 'Falta 1 funcionário' : `Faltam ${left} funcionários`} para abrir a sala do dono."`,
    '"Os políticos ligados ao caso da empresa estão com o dono. Para sair, use o tapete da entrada."',
  ]);
}

async function fightOwner() {
  const { emp: E, st, city, cls, g } = INT, boss = INT.npcs.find(n => n.role === 'chefao'), first = !st.wins, k = st.teams.length - 1;
  boss.dir = 'down';
  await say(first ? `Enfrentar ${E.owner.name} e recuperar o dinheiro do esquema?` : `Treinar de novo contra ${E.owner.name}? (revanche)`, { wait: false });
  if (!(await yesNo())) { closeDlg(); return; }
  closeDlg();
  const team = fitTeam(st.teams[k], first ? 'leader' : 'guard', city.order);
  await transition();
  await versus({ name: g.boss.name, title: g.boss.title, look: boss.look, lines: E.intro || [] }, { cls, team, leader: true, tag: E.look.fem ? 'A DONA DA EMPRESA' : 'O DONO DA EMPRESA' });
  const res = await battle({ team, boss: { name: g.boss.name, title: E.empresa, look: boss.look, cls, lead: first, heals: first ? 1 : 0 } });
  if (res !== 'win') { if (res === 'lose') { st.teams[k] = ownerTeam(E, city); await whiteout(); } return; }
  st.wins++; st.clear = true;
  if (E.lose) await say(`${g.boss.name}: "${E.lose}"`);
  sfx(523, 0.12); await sleep(130); sfx(784, 0.12); await sleep(130); sfx(1046, 0.3);
  const v = first ? E.caseValue || 1e9 : 15000 * partyAvgLevel();
  G.money += v; G.recovered = (G.recovered || 0) + v; saveGame();
  if (first) {
    await say(`Dinheiro recuperado! ${fmtMoney(v)} voltaram para o Cofre Público.`);
    if (E.caseValueLabel) await say(`(Valor inspirado no caso real: ${E.caseValueLabel}.)`);
    await say('Com o cofre cheio, o almoxarifado da PF agradece. Combater a corrupção compensa!');
  } else await say(`Treino concluído. Mais ${fmtMoney(v)} do caixa 2 da empresa foram para o Cofre Público.`);
  closeDlg();
  await leaveGym();
}
