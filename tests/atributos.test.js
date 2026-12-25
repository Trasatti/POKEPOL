// Atributos: cada um faz o que a tela promete, o treino tem limite e o save antigo continua valendo.
const { describe, test, before } = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');
let ev;
before(async () => {
  ({ ev } = await load());
  ev(`var Z0 = { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0 };
    var mk = (tr = {}, tm = 0) => ({ id: 'temerario', lvl: 40, iv: [15,15,15,15,15,15], tm, tr: [0,1,2,3,4,5].map(i => tr[i] || 0), hp: 999, status: null, moves: [], pp: {} });
    var dmg = (a, d, cat) => { let s = 0; for (let i = 0; i < 4000; i++) s += calcDamage(a, d, { type: 'NORMAL', pow: 80, acc: 100, cat }, Z0, Z0).dmg; return s / 4000; };`);
});

describe('atributos', () => {
  test('Truculência e Couraça só mexem em golpe físico; Influência e Assessoria só em golpe à distância', () => {
    const base = { fis: ev('dmg(mk(), mk(), "fis")'), esp: ev('dmg(mk(), mk(), "esp")') };
    const r = (a, d, cat) => ev(`dmg(mk(${a}), mk(${d}), "${cat}")`) / base[cat];
    assert.ok(r('{1:100}', '{}', 'fis') > 1.15); assert.ok(Math.abs(r('{1:100}', '{}', 'esp') - 1) < 0.05);
    assert.ok(r('{3:100}', '{}', 'esp') > 1.15); assert.ok(Math.abs(r('{3:100}', '{}', 'fis') - 1) < 0.05);
    assert.ok(r('{}', '{2:100}', 'fis') < 0.9); assert.ok(Math.abs(r('{}', '{2:100}', 'esp') - 1) < 0.05);
    assert.ok(r('{}', '{4:100}', 'esp') < 0.9); assert.ok(Math.abs(r('{}', '{4:100}', 'fis') - 1) < 0.05);
  });
  test('temperamento: +10% em um atributo, -10% em outro, Vida intacta', () => {
    const b = ev('stats(mk())'), k = ev('STATS').map(s => s.k);
    ev('TEMPERS').forEach(([n, up, down], i) => {
      const s = ev(`stats(mk({}, ${i}))`); assert.equal(s.hp, b.hp);
      if (up !== down) { assert.ok(s[k[up]] > b[k[up]], n); assert.ok(s[k[down]] < b[k[down]], n); }
    });
  });
  test('treino respeita o limite por atributo e o total', () => {
    const r = ev(`(() => { const m = mk(); m.hp = stats(m).hp; const got = [0,1,2,3].map(i => train(m, i, 500)); return { got, tr: m.tr, full: m.hp === stats(m).hp }; })()`);
    assert.deepEqual(r.got, [100, 100, 50, 0]); assert.equal(r.tr.reduce((a, b) => a + b, 0), ev('TRAIN_TOTAL')); assert.ok(r.full);
  });
  test('aliado de save antigo (sem temperamento e treino) é atualizado', () => {
    const m = ev(`(() => { const m = { id: 'temerario', lvl: 12, xp: 1728, hp: 20, moves: movesAt('temerario', 12) }; upgradeMon(m); return m; })()`);
    assert.ok(Number.isInteger(m.tm) && m.tr.length === 6); assert.ok(ev(`stats(${JSON.stringify(m)}).atk`) > 0);
  });
  test('a maioria dos políticos tem golpes físicos e à distância', () => {
    const n = ev(`POLITICOS.map(p => new Set(p.learn.map(([, k]) => MOVES[k]).filter(m => m.pow).map(moveCat)).size)`);
    assert.ok(n.filter(x => x > 1).length / n.length >= 0.8);
  });
  test('todo item de treino aponta para um atributo diferente', () => {
    assert.deepEqual(ev('Object.values(ITEMS).filter(i => i.train != null).map(i => i.train)').sort(), [0, 1, 2, 3, 4, 5]);
  });
});
