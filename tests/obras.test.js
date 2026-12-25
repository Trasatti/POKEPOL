// Obras interditadas: existem no mapa, dá para percorrer, ninguém pula vigia e o laudo libera o ginásio.
const { describe, test, before } = require('node:test');
const assert = require('node:assert');
const { load, readJSON } = require('./load');
let ev, obras;
before(async () => {
  ({ ev } = await load({ files: ['data.js', 'rules.js', 'map.js', 'obras.js', 'gyms.js', 'interior.js', 'travel.js'] }));
  ev(`GYMS = ${JSON.stringify(readJSON('data/gyms.json'))}; buildWorld(); seedPoolsByUF(); G.party = [{ lvl: 20 }, { lvl: 18 }]`);
  obras = ev('OBRAS');
});
const reach = (r, block) => {
  const seen = new Set([r.start.x + ',' + r.start.y]), q = [[r.start.x, r.start.y]];
  for (const [x, y] of q) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b), t = r.g[y + b] && r.g[y + b][x + a]; if (t && !seen.has(k) && !'#DS'.includes(t) && !block(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } }
  return seen;
};

describe('obras interditadas', () => {
  test('todas têm fato, fonte, personagens fictícios e prédio alcançável no mapa', () => {
    const src = readJSON('../docs/obras.json');
    for (const o of obras) {
      assert.ok(o.fact.length <= 230 && o.signs.length === 3 && o.guards.length === 3 && o.boss.line, o.id);
      assert.ok(src.find(s => s.id === o.id).sources.length >= 2, `${o.id}: fontes`);
      const b = ev(`World.buildings.find(b => b.obra === '${o.id}')`); assert.ok(b, `${o.id}: sem prédio`);
      assert.equal(ev(`tileAt(${b.door.x}, ${b.door.y + 1})`), 'path', `${o.id}: porta sem caminho`);
    }
  });
  test('cada andar: escada alcançável só passando pelo vigia, tesouros acessíveis', () => {
    for (const o of obras) for (let f = 0; f < ev('OBRA_FLOORS'); f++) {
      const r = ev(`buildObraFloor('${o.id}', ${f})`), free = reach(r, () => false), held = reach(r, (x, y) => x === r.guard.x && y === r.guard.y);
      let up = null; r.g.forEach((l, y) => l.forEach((t, x) => { if (t === '>') up = x + ',' + y; }));
      assert.ok(up && free.has(up), `${o.id}/${f}: escada`); assert.ok(!held.has(up), `${o.id}/${f}: dá para pular o vigia`);
      for (const l of r.loot) assert.ok(held.has(l.x + ',' + l.y), `${o.id}/${f}: tesouro`);
      assert.ok([...free].some(k => { const [x, y] = k.split(','); return r.g[y][x] === (f ? '<' : 'E'); }), `${o.id}/${f}: saída`);
      assert.deepEqual(ev(`buildObraFloor('${o.id}', ${f})`), r, 'o andar precisa ser fixo');
    }
    const t = ev(`buildObraFloor('${obras[0].id}', OBRA_FLOORS)`); assert.ok(reach(t, () => false).has(`${t.boss.x},${t.boss.y + 1}`));
  });
  test('sem o laudo o ginásio fica fechado; com ele, abre', () => {
    for (const o of obras) {
      const n = ev(`gymRequired(cityById('${o.city}'))`), b = JSON.stringify(Object.fromEntries(Array.from({ length: n }, (_, i) => ['x' + i, { badge: true }])));
      assert.ok(ev(`obraRequired(obraById('${o.id}'))`) <= n, 'a obra não pode exigir mais que o ginásio');
      assert.match(ev(`(G.gyms = ${b}, G.obras = {}, gymMissing(cityById('${o.city}')))`), /vistorie/);
      assert.equal(ev(`(G.obras = { '${o.id}': { done: true } }, gymMissing(cityById('${o.city}')))`), '');
    }
    assert.equal(ev(`(G.gyms = {}, G.obras = {}, gymMissing(cityById('curitiba')))`), '');
  });
  test('os raros da obra são mais fortes que a média', () => {
    const all = ev('POLITICOS.map(p => bst(p.id))'), pool = ev(`obraPool(cityById('recife')).map(([id]) => bst(id))`), avg = a => a.reduce((x, y) => x + y, 0) / a.length;
    assert.ok(avg(pool) > avg(all) * 1.08);
  });
});

describe('equipes e jatinho', () => {
  test('tamanho das equipes varia e cresce com a viagem', () => {
    const sizes = (o, r) => ev(`Array.from({ length: 80 }, () => teamSize(${o}, '${r}'))`);
    for (const r of ['leader', 'guard', 'road']) { assert.ok(Math.max(...sizes(1, r)) < Math.max(...sizes(26, r)), r); assert.ok(new Set(sizes(20, r)).size > 1, `${r} não varia`); assert.ok(Math.max(...sizes(26, r)) <= 6); }
    assert.ok(sizes(26, 'leader').includes(6));
  });
  test('nível do chefão acompanha o agente até o teto e nunca cai abaixo do da região', () => {
    const top = (lv, base) => ev(`(G.party = [{ lvl: ${lv} }], Math.max(...fitTeam([['temerario', ${base}]], 'leader', 10).map(m => m.lvl)))`);
    assert.ok(top(5, 20) >= 17); assert.ok(top(26, 20) >= 25); assert.ok(top(90, 20) <= 42);
  });
  test('voo caro: cresce com distância e saldo, e nunca passa de um quarto de um cofre cheio', () => {
    const p = (to, money, b = 5) => ev(`(G.money = ${money}, G.gyms = Object.fromEntries(Array.from({ length: ${b} }, (_, i) => [i, { badge: true }])), flightPrice(cityById('curitiba'), cityById('${to}')))`);
    assert.ok(p('manaus', 0) > p('florianopolis', 0) * 2); assert.ok(p('florianopolis', 0) >= 40000);
    assert.ok(p('manaus', 1e10) > 1e9 && p('manaus', 1e10) <= 2.6e9); assert.ok(p('sao_paulo', 0, 10) > p('sao_paulo', 0, 1));
  });
});
