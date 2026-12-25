// Itens de PP, repelente, etiquetas da mochila e limite de recuperações do adversário.
const { describe, test, before } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const { load } = require('./load');
let ev;
before(async () => {
  ({ ev } = await load());
  const src = fs.readFileSync(require('path').join(__dirname, '../web/js/game.js'), 'utf8').replace(/\r\n/g, '\n');
  const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
  ev(cut('const cures =', '// Chance de prisão com este item') + cut('function enemyChooseMove', 'async function doMove') + '; var B = {}; 0');
});
describe('itens', () => {
  test('todo item tem descrição útil; éter e elixir equivalentes e repelente à venda e entre os achados', () => {
    for (const [k, it] of Object.entries(ev('ITEMS'))) assert.ok(it.desc.length > 18, k);
    for (const k of ['cartao', 'fundo', 'fundao', 'giroflex']) assert.ok(ev('SHOP').includes(k), k);
    assert.ok(ev('ITEMS.giroflex.repel') >= 200 && ev('ITEMS.giroflex.repel') <= 300);
  });
  test('cartão recupera só o golpe escolhido; fundo recupera todos; nada passa do máximo nem se gasta à toa', () => {
    const r = ev(`(() => { const m = makeMon('temerario', 30), max = m.moves.map(k => movePP(MOVES[k])); G.items = { cartao: 2, fundo: 2, fundao: 1 }; m.moves.forEach(k => m.pp[k] = 0);
      useHealItem('cartao', m, m.moves[0]); const a = m.moves.map(k => m.pp[k]); useHealItem('fundo', m); const b = m.moves.map(k => m.pp[k]); useHealItem('fundao', m); const c = m.moves.map(k => m.pp[k]);
      return { a, b, c, max, nada: useHealItem('fundo', m), left: G.items }; })()`);
    assert.equal(r.a[0], 10); assert.ok(r.a.slice(1).every(x => x === 0));
    r.max.forEach((x, i) => assert.equal(r.b[i], Math.min(x, r.a[i] + 10))); assert.deepEqual(r.c, r.max);
    assert.equal(r.nada, false); assert.deepEqual(r.left, { cartao: 1, fundo: 1 });
  });
  test('esgotadas as recuperações, a IA não escolhe golpe de cura', () => {
    const n = rec => ev(`(() => { B = { wild: false, recov: ${rec} }; const h = Object.keys(MOVES).find(k => MOVES[k].eff === 'heal'), f = makeMon('temerario', 40), p = makeMon('temerario', 40); f.moves = ['discurso', h]; f.pp = { discurso: 20, [h]: 20 }; f.hp = 5; let c = 0; for (let i = 0; i < 200; i++) if (enemyChooseMove(f, p) === h) c++; return c; })()`);
    assert.ok(n(1) > 100); assert.equal(n(0), 0);
  });
  test('reanimação: atestado devolve metade da vida e alta devolve toda, só em aliado nocauteado', () => {
    const r = ev(`['atestado', 'alta'].map(k => { const m = makeMon('temerario', 40), max = stats(m).hp; G.items = { [k]: 2 }; const vivo = useHealItem(k, m); m.hp = 0; useHealItem(k, m); return [vivo, m.hp, max, G.items[k]]; })`);
    assert.deepEqual(r.map(x => [x[0], x[3]]), [[false, 1], [false, 1]]); assert.equal(r[0][1], Math.floor(r[0][2] / 2)); assert.equal(r[1][1], r[1][2]);
  });
});
