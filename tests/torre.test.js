// Trump Tower: um andar por classe, só reservas do PL, elevador no fim de cada andar e família no topo.
const { describe, test, before } = require('node:test');
const assert = require('node:assert');
const { load, readJSON } = require('./load');
let ev;
before(async () => {
  ({ ev } = await load({ files: ['data.js', 'rules.js', 'map.js', 'obras.js', 'gyms.js', 'interior.js', 'torre.js'] }));
  ev(`GYMS = ${JSON.stringify(readJSON('data/gyms.json'))}; buildWorld(); seedPoolsByUF(); G.party = [{ lvl: 50 }]; G.badges = []`);
});
const reach = (r, block = () => false) => {
  const seen = new Set([r.start.x + ',' + r.start.y]), q = [[r.start.x, r.start.y]];
  for (const [x, y] of q) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b), t = r.g[y + b] && r.g[y + b][x + a]; if (t && !seen.has(k) && !'#WDBPGMSV'.includes(t) && !block(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } }
  return seen;
};
describe('Trump Tower', () => {
  test('quatro andares, um por classe, com quatro agentes cada', () => {
    const F = ev('TOWER_FLOORS'); assert.deepEqual(F.map(f => f.cls).sort(), [...ev('CLASSES')].sort());
    for (const f of F) { assert.equal(f.trainers.length, 4); for (const t of f.trainers) assert.ok(t.name && t.line && t.lose && t.look, t.name); }
  });
  test('reservas existem, estão na classe certa e não incluem a família', () => {
    const fam = ev('TOWER_FAMILY');
    for (const [cls, ids] of Object.entries(ev('TOWER_PL'))) for (const id of ids) { assert.ok(ev(`!!POL['${id}']`), id); assert.equal(ev(`POL['${id}'].types[0]`), cls, id); assert.ok(!fam.includes(id), id); }
  });
  test('equipes: 4 a 5 políticos, sem repetição, maioria da classe do andar', () => {
    for (const cls of ev('CLASSES')) for (let i = 0; i < 30; i++) { const t = ev(`towerTeam('${cls}')`), ids = t.map(e => e[0]); assert.ok(t.length >= 4 && t.length <= 5 && new Set(ids).size === t.length); assert.ok(ids.filter(id => ev(`POL['${id}'].types[0]`) === cls).length > t.length / 2); }
  });
  test('a família Bolsonaro forma a equipe final e Jair é o último', () => {
    const t = ev('towerFamily()'); assert.equal(t.length, 5); assert.equal(t[4][0], 'golpenaro'); assert.ok(t[4][1] >= Math.max(...t.map(e => e[1])));
    for (const lv of [30, 50, 60, 90]) { const f = ev(`(G.party = [{ lvl: ${lv} }], familyTeam().map(m => m.lvl))`); assert.ok(f.slice(0, 4).every(l => l < f[4]), `${lv}: ${f}`); }
  });
  test('o elevador só fica ao alcance com o portão aberto; a cobertura tem saída', () => {
    const r = ev('(() => { const r = buildInterior(4); r.g[1][INT_MID] = "V"; for (let y = 2; y < 6; y++) r.g[y][INT_MID] = "c"; return r; })()');
    assert.ok(!reach(r).has('6,2')); r.g[6][6] = 'd'; assert.ok(reach(r).has('6,2')); assert.ok(reach(r).has(`6,${r.h - 1}`));
    const p = ev('buildPenthouse()'); assert.ok(reach(p).has(`${p.boss.x},${p.boss.y + 1}`)); assert.ok(reach(p).has(`6,${p.h - 1}`));
  });
  test('só abre depois do Congresso', () => {
    assert.equal(ev('towerOpen()'), false); assert.equal(ev('(G.badges = [BOSSES.cunha.badge], towerOpen())'), true); assert.equal(ev('towerDone()'), false);
  });
});
