// Interior das empresas (funcionários, dono, revanche) e distribuição regional dos políticos.
const { describe, test, before } = require('node:test');
const assert = require('node:assert');
const { load, readJSON } = require('./load');
let ev, emp;
before(async () => {
  emp = readJSON('data/empresas.json');
  ({ ev } = await load({ files: ['data.js', 'rules.js', 'map.js', 'empresas.js', 'obras.js', 'gyms.js', 'interior.js'] }));
  ev(`GYMS = ${JSON.stringify(readJSON('data/gyms.json'))}; EMPRESAS = ${JSON.stringify(emp)}; buildWorld(); seedPoolsByUF(); G.party = [{ lvl: 20 }]`);
});

describe('empresas', () => {
  test('secretário na recepção, dois superiores, tema próprio e falas completas', () => {
    for (const e of emp) {
      assert.equal(e.staff.length, 3, e.id);
      assert.match(e.staff[0].title, /Secret|Recep/, e.id);
      for (const s of e.staff) assert.ok(s.name && s.title && s.line && s.lose && s.look.shirt, `${e.id}: ${s.name}`);
      assert.ok(e.props.length && e.icon && ev(`!!INT_THEME['EMP_${e.id}'] && !!TYPES['${e.cls}']`), e.id);
    }
  });
  test('o dono só usa políticos ligados ao caso e tem o maior time', () => {
    for (const e of emp) for (let i = 0; i < 20; i++) {
      const st = ev(`(G.empresas = {}, empresaState(empresaById('${e.id}'), cityById('${e.city}')))`), boss = st.teams[3], ok = new Set(e.team.map(t => t.id));
      assert.ok(boss.length >= 3 && boss.every(([id]) => ok.has(id)), `${e.id}: ${boss}`);
      for (const t of st.teams.slice(0, 3)) assert.ok(t.length >= 1 && t.length < boss.length, `${e.id}: ${t.length}/${boss.length}`);
    }
  });
  test('progresso fica guardado e a revanche recomeça da recepção', () => {
    const r = ev(`(() => { const E = EMPRESAS[0], c = cityById(E.city); G.empresas = { [E.id]: { wins: 2 } };   // save antigo
      const a = empresaState(E, c); a.beaten = 2; const b = empresaState(E, c), keep = b.beaten; b.clear = true; const d = empresaState(E, c); return [a.wins, keep, d.beaten, d.clear]; })()`);
    assert.deepEqual([...r], [2, 2, 0, false]);
  });
});

describe('distribuição regional', () => {
  test('todo político com estado aparece na capital, nas rotas e nas trilhas do estado, e não em estados distantes', () => {
    const bad = ev(`POLITICOS.filter(p => p.uf && !STARTERS.includes(p.id)).filter(p => {
      const on = Object.entries(World.areas).filter(([, a]) => (a.pool || []).some(([id]) => id === p.id));
      return !on.some(([k, a]) => a.kind === 'cidade' && a.uf.includes(p.uf)) || on.some(([, a]) => !a.uf.includes(p.uf) && a.uf.length > 1) || Object.values(World.areas).some(a => a.kind === 'trilha' && a.uf.includes(p.uf) && !(a.pool || []).some(([id]) => id === p.id));
    }).map(p => p.id)`);
    assert.deepEqual([...bad], []);
  });
  test('o Polidex informa a região de todos', () => {
    assert.deepEqual([...ev(`POLITICOS.filter(p => !homeLabel(p) || /undefined/.test(homeLabel(p))).map(p => p.id)`)], []);
  });
});
