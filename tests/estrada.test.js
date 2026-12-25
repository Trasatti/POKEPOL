// Adversários de rota, itens escondidos, estoque progressivo e o nível "12+1".
const { describe, test, before } = require('node:test');
const assert = require('node:assert');
const { load, readJSON, fs, path, JS } = require('./load');
let ev;
before(async () => {
  ({ ev } = await load({ files: ['data.js', 'rules.js', 'map.js', 'obras.js', 'gyms.js', 'interior.js', 'estrada.js', 'travel.js'] }));
  const art = fs.readFileSync(path.join(JS, 'art.js'), 'utf8');
  ev(art.match(/function rng\(seed\) \{[\s\S]*?\n\}/)[0].replace(/\r/g, ''));
  ev(`var DIRS = { up: [0,-1], down: [0,1], left: [-1,0], right: [1,0] }; var startPos = () => { const b = World.buildings.find(b => b.kind === 'pf' && b.city === 'curitiba'); return { x: b.door.x, y: b.door.y + 1 }; };`);
  ev(`GYMS = ${JSON.stringify(readJSON('data/gyms.json'))}; buildWorld(); seedPoolsByUF(); spawnFoes()`);
});

describe('nível 13', () => {
  test('aparece como 12+1 e nenhuma tela escreve o nível direto', () => {
    assert.deepEqual(ev('[12, 13, 14].map(lvTxt)'), ['12', '12+1', '14']);
    for (const f of fs.readdirSync(JS)) { const s = fs.readFileSync(path.join(JS, f), 'utf8'); assert.ok(!/(Nv ?|nível )\$\{(m|foe|p|e)\.lvl\}/.test(s) && !/'Nv ' \+ m\.lvl/.test(s), f); }
  });
});

describe('adversários no caminho', () => {
  test('um por rota e todos os apoiadores, fora do caminho e enxergando a passagem', () => {
    const n = ev('World.npcs.filter(n => n.foe)');
    assert.ok(n.filter(x => x.id.startsWith('foe_rota_')).length >= 24, `rotas: ${n.length}`);
    assert.deepEqual(n.filter(x => x.foe.named && !x.foe.known).map(x => x.foe.id).sort(), ev('NAMED_FOES.map(f => f.id)').sort());
    for (const x of n) {
      assert.notEqual(ev(`tileAt(${x.x},${x.y})`), 'path', x.foe.id);
      const [dx, dy] = ev(`DIRS['${x.dir}']`); let sees = false;
      for (let i = 1; i <= ev('FOE_SIGHT'); i++) if (ev(`tileAt(${x.x + dx * i},${x.y + dy * i})`) === 'path' && ev(`(foeSeeing(${x.x + dx * i},${x.y + dy * i})||{}).id`) === x.id) sees = true;
      assert.ok(sees, `${x.foe.id} não vê o caminho`);
      assert.ok(x.foe.line && x.foe.lose && ev('CLASSES').includes(x.foe.cls));
    }
  });
  test('apoiadores reais nunca aparecem com etiqueta de crime', () => {
    assert.match(ev('fieldFight.toString()'), /cls: f\.named \? 'NORMAL'/);
    const known = ev('KNOWN_FOES');
    assert.ok(known.length >= 20 && new Set(known.map(f => f.id)).size === known.length);
    for (const f of known) { assert.ok(f.real && f.fact && f.fact.length <= 230 && f.nick !== f.real, f.id); assert.ok(!/crime|corrup|propina|lavagem|ladr/i.test(f.nick + ' ' + f.lose), f.id); }
    for (const n of ev('World.npcs.filter(n => n.foe && n.foe.known)')) assert.ok(n.foe.named && n.foe.fact, n.foe.who);
    for (const f of ev('NAMED_FOES')) assert.ok(!/propina|lavagem|desvio|crime|corrup|preso|réu/i.test(`${f.name} ${f.title} ${f.line} ${f.lose}`), f.id);
  });
  test('vencido não desafia de novo', () => {
    const r = ev(`(() => { const n = World.npcs.find(n => n.foe), [dx, dy] = DIRS[n.dir]; const a = !!foeSeeing(n.x + dx, n.y + dy); G.foes = { [n.foe.id]: true }; const b = !!foeSeeing(n.x + dx, n.y + dy); G.foes = {}; return [a, b]; })()`);
    assert.deepEqual(r, [true, false]);
  });
});

describe('itens escondidos', () => {
  test('poucos, alcançáveis, fora do caminho e diferentes a cada jogo', () => {
    const runs = [1, 2, 3].map(s => ev(`(G.seed = ${s * 7919}, G.picked = {}, scatterItems())`));
    for (const it of runs) {
      assert.ok(it.length >= 24 && it.length <= 32, String(it.length));
      assert.equal(it.filter(i => i.item === 'emenda').length, ev('EMENDAS'));
      for (const i of it) { assert.ok(ev(`!!ITEMS['${i.item}']`)); assert.ok(ev(`reachableMap()[${i.y} * MAP_W + ${i.x}] === 1 && !isSolid(${i.x},${i.y})`), i.id); assert.notEqual(ev(`tileAt(${i.x},${i.y})`), 'path'); assert.ok(!ev(`_M.boxGrid[${i.y} * MAP_W + ${i.x}]`), 'dentro da cidade'); }
      const hid = it.filter(i => ev(`(() => { let w = tileAt(${i.x},${i.y}) === 'tall' ? 3 : 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (SOLID.has(tileAt(${i.x} + a, ${i.y} + b))) w++; return w >= 3; })()`)).length;
      assert.ok(hid / it.length >= 0.75, `escondidos: ${hid}/${it.length}`);
    }
    assert.notDeepEqual(runs[0].map(i => [i.x, i.y]), runs[1].map(i => [i.x, i.y]));
    assert.deepEqual(ev(`(G.seed = 7919, scatterItems())`), runs[0], 'mesmo jogo, mesmos lugares');
  });
});

describe('almoxarifado progressivo', () => {
  test('começa básico, cresce com capital e insígnias e nunca vende a Emenda Pix', () => {
    const at = (cities, badges) => ev(`(G.visited = Object.fromEntries(World.cities.filter(c => c.order <= ${cities}).map(c => [c.id, true])), G.gyms = Object.fromEntries(Array.from({ length: ${badges} }, (_, i) => ['g' + i, { badge: true }])), stockList())`);
    assert.deepEqual(at(1, 0), ['mandado', 'cafe', 'envelope']);
    const t = ev('SHOP.map(k => ITEMS[k].tier || 1)'); assert.deepEqual(t, [...t].sort((a, b) => a - b), 'SHOP na ordem de chegada');
    assert.ok(!at(26, 0).includes('tornozeleira'), 'viajar sem insígnia não libera tudo');
    assert.ok(at(4, 1).includes('tornozeleira')); assert.ok(!at(10, 7).includes('preventiva')); assert.ok(at(11, 8).includes('preventiva'));
    assert.deepEqual(at(27, 26), ev('SHOP')); assert.ok(!ev('SHOP').includes('emenda'));
    let last = 0; for (let k = 1; k <= 26; k++) { const n = at(k, k - 1).length; assert.ok(n >= last); last = n; }
  });
});
