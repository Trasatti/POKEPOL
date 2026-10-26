// Equilíbrio das batalhas no mato: simula lutas dos iniciais contra selvagens no nível que o jogo sorteia
// (de 3 abaixo a 1 acima). Meta, como no Pokémon: o jogador vence quase sempre, em 3+ turnos, e sobra vida.
const { describe, test, before } = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

let ev;
before(async () => { ({ ev } = await load()); });

describe('equilíbrio das batalhas selvagens', () => {
  test('cada inicial vence >= 80% das lutas, que duram >= 3 turnos em média', () => {
    const res = ev(`(() => {
      const z = () => ({ atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0 });
      const ids = POLITICOS.map(p => p.id).filter(i => i !== 'golpenaro');
      const pickR = a => a[Math.floor(Math.random() * a.length)];
      const ENEMY = 0.75;   // mesmo fator do doMove (game.js) para selvagens
      const fight = (me, foe) => {
        let t = 0;
        const hit = (a, d, mv, k) => { if (!mv.pow || Math.random() * 100 >= (mv.acc || 100)) return; d.hp -= Math.max(1, Math.floor(calcDamage(a, d, mv, z(), z()).dmg * k)); };
        while (me.hp > 0 && foe.hp > 0 && t < 40) {
          t++;
          const best = me.moves.map(k => MOVES[k]).filter(m => m.pow).sort((x, y) => y.pow * typeMult(y.type, POL[foe.id].types) - x.pow * typeMult(x.type, POL[foe.id].types))[0] || MOVES.desespero;
          const fm = MOVES[pickR(foe.moves)];
          if (stats(me).spe >= stats(foe).spe) { hit(me, foe, best, 1); if (foe.hp > 0) hit(foe, me, fm, ENEMY); }
          else { hit(foe, me, fm, ENEMY); if (me.hp > 0) hit(me, foe, best, 1); }
        }
        return [foe.hp <= 0, t];
      };
      const out = {};
      for (const st of STARTERS) for (const L of [5, 15, 30]) {
        let win = 0, turns = 0; const N = 200;
        for (let k = 0; k < N; k++) {
          const fl = Math.max(2, L - 3 + Math.floor(Math.random() * 5));
          const [w, t] = fight(makeMon(st, L), makeMon(pickR(ids), fl)); win += w; turns += t;
        }
        out[st + '@' + L] = { win: win / N, turns: turns / N };
      }
      return out;
    })()`);
    console.log('[INFO] lutas no mato:', JSON.stringify(res));
    for (const [k, v] of Object.entries(res)) {
      assert.ok(v.win >= 0.8, `${k} vence só ${Math.round(v.win * 100)}%`);
      assert.ok(v.turns >= 3, `${k} luta curta demais (${v.turns.toFixed(1)} turnos)`);
    }
  });
});
