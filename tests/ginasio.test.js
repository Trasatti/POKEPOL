// Interior dos ginásios: toda sala dá para percorrer, ninguém pula capanga e a equipe respeita a classe.
const { describe, test, before } = require('node:test');
const assert = require('node:assert');
const { load, readJSON } = require('./load');

let ev, cities, gyms;
before(async () => {
  gyms = readJSON('data/gyms.json');
  ({ ev } = await load({ files: ['data.js', 'rules.js', 'map.js', 'obras.js', 'gyms.js', 'interior.js'] }));
  ev(`GYMS = ${JSON.stringify(gyms)}; buildWorld(); seedPoolsByUF()`);
  cities = ev('World.cities').filter(c => c.id !== 'brasilia');
});

// posições alcançáveis a partir da entrada; stop(x, y) encerra o caminho ali (o capanga aborda)
function reach(r, solid, stop = () => false) {
  const seen = new Set([r.start.x + ',' + r.start.y]), q = [[r.start.x, r.start.y]];
  for (const [x, y] of q) {
    if (stop(x, y)) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = (x + dx) + ',' + (y + dy);
      if (!seen.has(k) && r.g[y + dy] && r.g[y + dy][x + dx] && !solid(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); }
    }
  }
  return seen;
}

describe('sala do ginásio', () => {
  for (const n of [1, 2, 3, 4, 5]) test(`${n} capanga(s): percurso em ordem, portão e saída`, () => {
    const r = ev(`buildInterior(${n})`), S = new Set(ev('[...INT_SOLID]'));
    assert.ok(r.g.every(l => l.length === ev('INT_W')) && r.g.length === r.h);
    const npcs = [...r.trainers, r.boss, r.guide], at = (x, y) => npcs.some(p => p.x === x && p.y === y);
    for (const p of npcs) assert.ok(!S.has(r.g[p.y][p.x]), 'personagem dentro de objeto');
    for (let k = 0; k <= n; k++) {   // k capangas já vencidos
      const gate = k < n;
      const seen = reach(r, (x, y) => at(x, y) || (S.has(r.g[y][x]) && !(r.g[y][x] === 'G' && !gate)), (x, y) => k < n && y === r.trainers[k].y);
      for (let j = k + 1; j < n; j++) assert.ok(![...seen].some(s => +s.split(',')[1] === r.trainers[j].y), `dá para pular o capanga ${k}`);
      if (k < n) assert.ok([...seen].some(s => +s.split(',')[1] === r.trainers[k].y), `capanga ${k} inalcançável`);
      assert.equal(seen.has(`${r.boss.x},${r.boss.y + 1}`), !gate, 'portão do chefão');
      assert.ok(seen.has(`6,${r.h - 1}`), 'sem saída');
    }
  });
});

describe('classe dos ginásios', () => {
  test('capangas e chefão usam maioria da classe, sem repetir político', () => {
    for (const c of cities) for (let i = 0; i < 4; i++) for (const leader of [false, true]) {
      const team = ev(`buildGymTeam(cityById('${c.id}'), ${i}, ${leader})`), cls = gyms[c.id].classe;
      const own = team.filter(([id]) => ev(`POL['${id}'].types[0]`) === cls).length;
      assert.ok(own / team.length > 0.5, `${c.id}: ${own}/${team.length} ${cls}`);
      assert.equal(new Set(team.map(t => t[0])).size, team.length, `${c.id}: repetido`);
      if (leader) assert.equal(ev(`POL['${team.at(-1)[0]}'].types[0]`), cls, `${c.id}: último do chefão`);
    }
  });
  test('as 4 classes aparecem e nenhuma se repete em três capitais seguidas', () => {
    const seq = cities.sort((a, b) => a.order - b.order).map(c => gyms[c.id].classe);
    assert.equal(new Set(seq).size, 4);
    for (let i = 2; i < seq.length; i++) assert.ok(!(seq[i] === seq[i - 1] && seq[i] === seq[i - 2]), `ordem ${i + 1}`);
  });
  test('todo adversário tem frase de efeito própria', () => {
    for (const c of cities) { const g = gyms[c.id]; assert.ok(g.boss.intro.length && g.boss.crime, c.id); for (const t of g.trainers) assert.ok(t.line, `${c.id}: ${t.name}`); }
  });
});
