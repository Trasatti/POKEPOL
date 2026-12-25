// Estados: cinco, como no Pokémon, cada um com item próprio e golpes que o causam.
const { describe, test, before } = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');
let ev;
before(async () => { ({ ev } = await load()); });
describe('estados', () => {
  test('cada estado tem equivalente, explicação, item de cura à venda e pelo menos 8 golpes que o causam', () => {
    const S = ev('STATUS_INFO'); assert.deepEqual(Object.values(S).map(s => s.like).sort(), ['congelado', 'dormindo', 'envenenado', 'paralisado', 'queimado']);
    const cures = new Set();
    for (const [k, s] of Object.entries(S)) {
      assert.ok(s.does && s.tag && ev(`ITEMS['${s.cure}'].cure`) === k, k); assert.ok(ev('SHOP').includes(s.cure), k); cures.add(s.cure);
      const n = ev(`Object.values(MOVES).filter(m => m.eff === '${k}').length`); assert.ok(n >= 8, `${k}: ${n} golpes`);
    }
    assert.equal(cures.size, 5); assert.ok(ev('SHOP.some(k => ITEMS[k].cure === true)'));
  });
  test('queimado reduz só o dano físico à metade', () => {
    ev(`var Z = { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0 }; var mkq = st => ({ id: 'temerario', lvl: 40, iv: [15,15,15,15,15,15], hp: 1, status: st }); var avg = (st, cat) => { let s = 0; for (let i = 0; i < 4000; i++) s += calcDamage(mkq(st), mkq(null), { type: 'NORMAL', pow: 80, acc: 100, cat }, Z, Z).dmg; return s / 4000; };`);
    assert.ok(Math.abs(ev('avg("queimado","fis") / avg(null,"fis")') - 0.5) < 0.06); assert.ok(Math.abs(ev('avg("queimado","esp") / avg(null,"esp")') - 1) < 0.06);
  });
  test('estado no alvo ajuda a prender', () => {
    const c = st => ev(`(() => { const m = makeMon('temerario', 20); m.status = ${st}; return catchChance(m, 1); })()`);
    assert.ok(c('"investigado"') > c('null') && c('"congelado"') > c('"investigado"') && c('"vista"') === c('"congelado"'));
  });
});
