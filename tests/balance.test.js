// Equilíbrio das batalhas no mato: simula lutas dos iniciais contra selvagens no nível que o jogo sorteia
// (de 3 abaixo a 1 acima). Meta, como no Pokémon: o jogador vence quase sempre, em 3+ turnos, e sobra vida.
const { describe, test, before } = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

let ev;
before(async () => { ({ ev } = await load()); });

describe('classes de crime (pedra, papel e tesoura)', () => {
  test('ciclo fechado: cada classe vence uma e perde para outra', () => {
    const r = ev(`CLASSES.map(t => [t, TYPES[t].beats, losesTo(t), typeMult(t, [TYPES[t].beats]), typeMult(t, [losesTo(t)]), typeMult(t, [t])])`);
    assert.equal(new Set(r.map(x => x[1])).size, r.length);
    let c = r[0][0], n = 0; do { c = r.find(x => x[0] === c)[1]; n++; } while (c !== r[0][0] && n < 10);
    assert.equal(n, r.length, 'o ciclo precisa passar por todas as classes');
    for (const [t, b, l, s, w, same] of r) { assert.notEqual(b, l); assert.ok(s > 1 && w < 1 && same === 1, t); }
  });
  test('todo político tem exatamente uma classe e nenhuma passa de 40% do elenco', () => {
    const r = ev(`POLITICOS.map(p => [p.id, p.types])`), n = {}, cl = ev('CLASSES');
    for (const [id, t] of r) { assert.ok(t.length === 1 && cl.includes(t[0]), `${id}: ${t}`); n[t[0]] = (n[t[0]] || 0) + 1; }
    for (const c of cl) assert.ok(n[c] >= 15 && n[c] / r.length <= 0.4, `${c}: ${n[c]}`);
  });
});

describe('captura', () => {
  test('mandado comum: vida vermelha prende quase sempre, amarela na maioria, e o chefão final segue difícil', () => {
    const r = ev(`POLITICOS.map(p => { const m = makeMon(p.id, 20), mx = stats(m).hp, c = f => { m.hp = Math.max(1, Math.round(mx * f)); return catchChance(m, 1); }; return [p.id, c(1), c(0.4), c(0.1)]; })`);
    const n = r.filter(x => x[0] !== 'golpenaro'), avg = i => n.reduce((a, x) => a + x[i], 0) / n.length;
    console.log('[INFO] captura (mandado):', JSON.stringify({ cheia: avg(1), amarela: avg(2), vermelha: avg(3), pior_vermelha: Math.min(...n.map(x => x[3])) }));
    for (const [id, full, yellow, red] of n) { assert.ok(full < yellow && yellow < red, id); assert.ok(yellow >= 0.35 && red >= 0.65, `${id} ${yellow} ${red}`); }
    assert.ok(avg(2) >= 0.5 && avg(3) >= 0.9);
    const g = r.find(x => x[0] === 'golpenaro'); assert.ok(g[3] < 0.5, 'golpenaro fácil demais');
  });
});

describe('equilíbrio das batalhas selvagens', () => {
  test('cada inicial vence >= 80% das lutas, que duram >= 3 turnos em média', () => {
    const res = ev(`(() => {
      const z = () => ({ atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0 });
      const ids = POLITICOS.map(p => p.id).filter(i => i !== 'golpenaro');
      // o jogador escolhe pelo dano esperado: poder x classe x bônus da própria classe
      const worth = (a, d, m) => m.pow * typeMult(m.type, POL[d.id].types) * (POL[a.id].types.includes(m.type) ? 1.5 : 1) * (m.acc || 100);
      const pickR = a => a[Math.floor(Math.random() * a.length)];
      const ENEMY = FOE_DMG_WILD;   // mesmo fator do doMove (game.js) para selvagens
      const fight = (me, foe) => {
        let t = 0;
        const hit = (a, d, mv, k) => { if (!mv.pow || Math.random() * 100 >= (mv.acc || 100)) return; d.hp -= Math.max(1, Math.floor(calcDamage(a, d, mv, z(), z()).dmg * k)); };
        while (me.hp > 0 && foe.hp > 0 && t < 40) {
          t++;
          const best = me.moves.map(k => MOVES[k]).filter(m => m.pow).sort((x, y) => worth(me, foe, y) - worth(me, foe, x))[0] || MOVES.desespero;
          const fm = MOVES[pickR(foe.moves)];
          if (stats(me).spe >= stats(foe).spe) { hit(me, foe, best, 1); if (foe.hp > 0) hit(foe, me, fm, ENEMY); }
          else { hit(foe, me, fm, ENEMY); if (me.hp > 0) hit(me, foe, best, 1); }
        }
        return [foe.hp <= 0, t];
      };
      const out = {};
      for (const st of STARTERS) for (const L of [5, 15, 30]) {
        let win = 0, turns = 0; const N = 800;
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
