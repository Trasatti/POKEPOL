// POKÉPOL — interior dos ginásios: o agente entra no palácio, é abordado pelos capangas,
// abre o portão do gabinete e fala com o chefão. Traz também a tela de confronto ("VS").
// Enquanto INT existe, G.x/G.y são coordenadas da sala; INT.back guarda o lugar na rua (é ele que vai para o save).

let INT = null;
const INT_W = 13, INT_MID = 6;
const INT_SOLID = new Set(['#', 'W', 'D', 'B', 'P', 'G', 'M', 'S', 'V', 'R']);

// Sala de n capangas. De baixo para cima: entrada, uma barreira por capanga (com uma passagem só) e o gabinete do chefão.
// Símbolos: # parede, W parede de frente, . piso, c tapete, d gabinete, D/B objetos, P coluna, G portão, M mesa, E saída.
function buildInterior(n) {
  const h = 11 + 3 * n, g = [], put = (x, y, t) => { g[y][x] = t; };
  for (let y = 0; y < h; y++) g.push(Array.from({ length: INT_W }, (_, x) => x === 0 || x === INT_W - 1 ? '#' : '.'));
  for (let x = 0; x < INT_W; x++) { put(x, 0, '#'); put(x, h - 1, '#'); if (x && x < INT_W - 1) put(x, 1, 'W'); }
  // gabinete: linhas 2 a 5; parede com portão na linha 6
  for (let y = 2; y < 6; y++) for (let x = 3; x < 10; x++) put(x, y, 'd');
  put(4, 3, 'M'); put(8, 3, 'M');
  for (const [x, y] of [[1, 2], [11, 2], [1, 4], [11, 4]]) put(x, y, 'D');
  put(2, 5, 'P'); put(10, 5, 'P');
  for (let x = 1; x < INT_W - 1; x++) put(x, 6, 'W');
  put(INT_MID, 6, 'G');
  const trainers = [], gaps = [3, 9, 6, 3, 9];
  for (let k = 0; k < n; k++) {
    const row = 6 + 3 * (n - k) - 1, gap = gaps[k % gaps.length];   // capanga 0 fica mais perto da entrada
    for (let x = 1; x < INT_W - 1; x++) if (x !== gap) put(x, row + 1, 'B');
    for (const x of [1, INT_W - 2]) put(x, row - 1, 'D');
    const tx = gap <= 6 ? gap + 4 : gap - 4;
    trainers.push({ k, x: tx, y: row, dir: tx > gap ? 'left' : 'right', gap });
  }
  put(1, h - 2, 'P'); put(INT_W - 2, h - 2, 'P');
  for (let y = h - 4; y < h - 1; y++) put(INT_MID, y, 'c');
  put(INT_MID, h - 1, 'E');
  return { h, g, trainers, boss: { x: INT_MID, y: 3 }, guide: { x: INT_MID + 2, y: h - 3 }, start: { x: INT_MID, y: h - 2 } };
}

const intTile = (x, y) => (INT.room.g[y] || [])[x] || '#';
const intNpc = (x, y) => INT.npcs.find(n => n.x === x && n.y === y && !n.gone);
const intSolid = (x, y) => INT_SOLID.has(intTile(x, y)) || !!intNpc(x, y);

// ---------- Arte da sala (32x32 por tile) ----------
const INT_THEME = {
  LAVAGEM: { floor: ['#d4e4f0', '#c4d8e8'], wall: '#e8f0f4', trim: '#2f7fc8', carpet: '#2f6fb0', dais: ['#5a7a9a', '#52708e'] },
  PROPINA: { floor: ['#ead9b0', '#e0cc9c'], wall: '#f4ead0', trim: '#b98a0c', carpet: '#8a2430', dais: ['#8a6a3a', '#7e6034'] },
  DESVIO:  { floor: ['#d2ccc2', '#c6bfb4'], wall: '#ece4da', trim: '#d2602a', carpet: '#c8743a', dais: ['#8a7a6a', '#7e6e60'] },
  OBRA:    { floor: ['#8e8a82', '#86827a'], wall: '#4a4650', trim: '#e0a020', carpet: '#6a665e', dais: ['#6a665e', '#625e56'] },
  TORRE:   { floor: ['#f0e0b0', '#e4d098'], wall: '#f4e4b0', trim: '#c89838', carpet: '#b01828', dais: ['#e8d8a8', '#d4bc80'] },
  EMP_jf:  { floor: ['#d8d4c8', '#cec9bb'], wall: '#eef0e6', trim: '#2e7d4f', carpet: '#8a2430', dais: ['#7a5a3a', '#6e5034'] },
  EMP_odebrecht: { floor: ['#d6d6d2', '#cacac4'], wall: '#f2efe2', trim: '#c8a020', carpet: '#3a4a6a', dais: ['#5a6070', '#525866'] },
  EMP_master: { floor: ['#d2dae6', '#c4cedd'], wall: '#e8eef8', trim: '#3a5fb0', carpet: '#1e2f5a', dais: ['#3a4668', '#343f5e'] },
  EMP_rural: { floor: ['#dcd0c0', '#d0c3b0'], wall: '#f2eae0', trim: '#b02a2a', carpet: '#7a1f2b', dais: ['#6e4a34', '#62412d'] },
  PODER:   { floor: ['#dcd2e4', '#d0c4da'], wall: '#f0eaf4', trim: '#8a4bb0', carpet: '#7a2a4a', dais: ['#6a4a7a', '#603f70'] },
};
const intArt = {};
function intProp(cls, name) {
  const key = cls + name;
  if (intArt[key]) return intArt[key];
  const th = INT_THEME[cls], [c, x] = mkCanvas(32, 32), R = (i, j, w, h, col) => { x.fillStyle = col; x.fillRect(i, j, w, h); };
  const O = (cx, cy, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
  const bill = (i, j) => { R(i, j, 9, 5, '#3f9a50'); R(i + 1, j + 1, 7, 3, '#a8e0a0'); R(i + 4, j + 1, 1, 3, '#3f9a50'); };
  const floor = (a, b) => { R(0, 0, 32, 32, a); R(0, 0, 16, 16, b); R(16, 16, 16, 16, b); R(0, 31, 32, 1, 'rgba(0,0,0,.07)'); R(31, 0, 1, 32, 'rgba(0,0,0,.07)'); };
  if (cls === 'OBRA' && name === '#') { R(0, 0, 32, 32, '#5e5a56'); R(0, 0, 32, 3, '#7a766e'); for (const [i, j] of [[0, 3], [16, 3], [8, 13], [24, 13], [0, 23], [16, 23]]) { R(i, j, 15, 9, '#6c6862'); R(i, j, 15, 1, '#827e76'); } }
  else if (name === 'R') { R(0, 8, 32, 6, '#c89a62'); R(0, 8, 32, 2, '#e4bc88'); R(0, 14, 32, 16, '#8a5a34'); R(0, 18, 32, 4, th.trim); R(0, 29, 32, 2, '#5a3a20'); R(5, 3, 9, 6, '#2a3040'); R(6, 4, 7, 4, '#8ad0f8'); R(19, 5, 8, 4, '#f4f4f8'); R(20, 6, 6, 1, '#8a8aa0'); }   // balcão da recepção
  else if (cls.startsWith('EMP_') && name === 'B') { R(1, 4, 30, 14, '#8a94a8'); R(1, 4, 30, 2, '#b0b8c8'); R(3, 7, 26, 9, th.trim); R(9, 8, 14, 10, '#1e2430'); R(10, 9, 12, 7, '#7ac8f0'); R(11, 10, 7, 1, '#e8f8ff'); R(11, 12, 9, 1, '#e8f8ff'); R(1, 18, 30, 5, '#d8b888'); R(1, 18, 30, 1, '#f0d4a8'); R(2, 23, 5, 8, '#a8845a'); R(25, 23, 5, 8, '#a8845a'); R(24, 15, 4, 4, '#f4f4f8'); outline(c); }   // baia com computador
  else if (cls.startsWith('EMP_') && name === 'D') { R(11, 22, 11, 9, '#b0563a'); R(10, 21, 13, 3, '#c86a4a'); O(16, 12, 6, '#2f8a48'); O(10, 15, 4, '#3a9a54'); O(22, 15, 4, '#3a9a54'); O(13, 7, 4, '#3fa85c'); O(20, 7, 4, '#3fa85c'); R(15, 13, 2, 9, '#6a4a2a'); outline(c); }   // vaso de planta
  else if (cls.startsWith('EMP_') && name === 'W') { R(0, 0, 32, 32, th.wall); R(0, 0, 32, 4, '#3a3346'); R(5, 7, 22, 12, '#5a6a80'); R(6, 8, 20, 10, '#a8d4f0'); R(15, 8, 2, 10, '#5a6a80'); R(8, 9, 4, 2, '#e4f4fc'); R(19, 9, 4, 2, '#e4f4fc'); R(0, 22, 32, 8, th.trim); R(0, 21, 32, 1, 'rgba(0,0,0,.25)'); R(0, 30, 32, 2, 'rgba(0,0,0,.35)'); }   // parede com janela
  else if (cls === 'OBRA' && name === 'D') { R(2, 18, 13, 12, '#c8c0ac'); R(2, 18, 13, 3, '#e0d8c4'); R(15, 20, 14, 10, '#b8b09c'); R(15, 20, 14, 3, '#d4ccb8'); R(8, 9, 14, 10, '#d0c8b4'); R(8, 9, 14, 3, '#e8e0cc'); R(24, 2, 2, 19, '#8a4a2a'); R(28, 5, 2, 16, '#8a4a2a'); outline(c); }
  else if (name === 'V') { R(0, 0, 32, 32, '#6a4a18'); R(2, 1, 28, 7, '#1a140c'); R(11, 2, 10, 5, '#2a4aa0'); R(14, 2, 4, 2, '#f6d468'); R(14, 4, 4, 3, '#f0a060'); R(3, 9, 26, 23, '#c89838'); R(5, 10, 10, 22, '#d0d4de'); R(17, 10, 10, 22, '#d0d4de'); R(7, 11, 2, 20, '#f0f4fa'); R(19, 11, 2, 20, '#f0f4fa'); R(15, 10, 2, 22, '#5a5e6a'); }
  else if (cls === 'TORRE' && name === 'D') { R(6, 26, 20, 5, '#8a6420'); R(9, 22, 14, 5, '#c89838'); R(13, 14, 6, 9, '#f0d070'); R(8, 3, 16, 12, '#f0c840'); R(10, 5, 3, 8, '#fff0a8'); R(4, 5, 4, 6, '#c89838'); R(24, 5, 4, 6, '#c89838'); outline(c); }   // troféu
  else if (name === 'S') { R(14, 16, 4, 15, '#8a6a3a'); R(4, 5, 24, 13, '#f0c020'); R(6, 7, 20, 9, '#2a2622'); R(8, 9, 16, 1, '#f0c020'); R(8, 12, 12, 1, '#f0c020'); outline(c); }
  else if (name === '>' || name === '<') { floor(...th.floor); for (let k = 0; k < 5; k++) R(4, name === '>' ? 24 - k * 5 : 4 + k * 5, 24, 5, ['#d8d0b8', '#c4bca4', '#b0a890', '#9c947c', '#888068'][name === '>' ? 4 - k : k]); x.fillStyle = '#f0c020'; x.beginPath(); if (name === '>') { x.moveTo(16, 6); x.lineTo(24, 16); x.lineTo(8, 16); } else { x.moveTo(16, 26); x.lineTo(24, 16); x.lineTo(8, 16); } x.fill(); }
  else if (name === 'L') { R(6, 14, 20, 14, '#8a5a2a'); R(6, 14, 20, 4, '#a87438'); R(14, 17, 4, 5, '#f0d070'); outline(c); }
  else if (name === '.') floor(...th.floor);
  else if (name === 'c') { floor(...th.floor); R(3, 0, 26, 32, th.carpet); R(5, 0, 2, 32, '#f0d070'); R(25, 0, 2, 32, '#f0d070'); }
  else if (name === 'd') { R(0, 0, 32, 32, th.dais[0]); for (let j = 0; j < 32; j += 8) R(0, j, 32, 1, th.dais[1]); R((INT_W % 2) * 16, 0, 1, 32, th.dais[1]); }
  else if (name === '#') { R(0, 0, 32, 32, '#2a2433'); R(0, 0, 32, 4, '#3a3346'); }
  else if (name === 'W') { R(0, 0, 32, 32, th.wall); R(0, 0, 32, 4, '#3a3346'); R(0, 22, 32, 8, th.trim); R(0, 21, 32, 1, 'rgba(0,0,0,.25)'); R(0, 30, 32, 2, 'rgba(0,0,0,.35)'); R(15, 6, 1, 15, 'rgba(0,0,0,.08)'); }
  else if (name === 'G') { R(0, 0, 32, 32, '#3a3346'); R(3, 3, 26, 29, '#6a4326'); R(5, 5, 10, 27, '#8a5a34'); R(17, 5, 10, 27, '#8a5a34'); R(13, 17, 2, 4, '#f0d070'); R(17, 17, 2, 4, '#f0d070'); R(8, 12, 16, 3, '#c03030'); R(8, 15, 16, 1, '#7a1a1a'); }
  else if (name === 'E') { R(0, 0, 32, 32, '#2a2433'); R(2, 0, 28, 24, '#c8a868'); R(4, 2, 24, 20, '#b08a48'); x.fillStyle = '#fff4d0'; x.beginPath(); x.moveTo(16, 19); x.lineTo(9, 10); x.lineTo(23, 10); x.fill(); R(14, 4, 4, 7, '#fff4d0'); }
  else if (name === 'P') { R(8, 27, 16, 4, '#8a8494'); R(10, 4, 12, 24, '#f4f0ea'); R(12, 4, 2, 24, '#d4ccd8'); R(17, 4, 2, 24, '#d4ccd8'); R(7, 1, 18, 4, '#c4bccc'); R(7, 5, 18, 1, '#8a8494'); outline(c); }
  else if (name === 'M') { R(1, 9, 30, 9, '#a06a3a'); R(1, 9, 30, 2, '#c08a52'); R(2, 18, 28, 11, '#7a4c26'); R(5, 20, 9, 7, '#8a5a30'); R(18, 20, 9, 7, '#8a5a30'); bill(4, 11); bill(8, 8); R(20, 5, 7, 7, '#e8e8f0'); R(21, 6, 5, 1, '#8a8aa0'); R(21, 8, 5, 1, '#8a8aa0'); outline(c); }
  else if (cls === 'LAVAGEM') {
    if (name === 'D' || name === 'B') {   // máquina de lavar dinheiro
      R(3, 3, 26, 27, '#f4f6fa'); R(3, 26, 26, 4, '#c8d0dc'); R(5, 5, 9, 4, '#a8b4c8'); O(24, 7, 2, '#e8743b'); O(18, 7, 2, '#5a6478');
      O(16, 18, 9, '#8a96aa'); O(16, 18, 7, '#3f9ae0'); O(14, 16, 3, '#8ad0f8'); bill(12, 18); bill(10, 14); outline(c);
    }
  } else if (cls === 'PROPINA') {
    if (name === 'D') { R(3, 3, 26, 26, '#6a7484'); R(5, 5, 22, 22, '#8a96a8'); O(15, 16, 7, '#d8dee8'); O(15, 16, 4, '#5a6478'); R(14, 9, 2, 4, '#5a6478'); R(23, 12, 2, 8, '#f0d070'); R(5, 29, 5, 2, '#3a4250'); R(22, 29, 5, 2, '#3a4250'); outline(c); }   // cofre
    else { R(3, 5, 26, 10, '#5a3218'); R(5, 7, 22, 6, '#7a4a28'); R(2, 15, 28, 13, '#6a3c1e'); R(4, 16, 24, 8, '#2f7a3e'); bill(5, 17); bill(14, 16); bill(18, 19); bill(9, 19); R(13, 26, 6, 2, '#f0d070'); outline(c); }   // mala de dinheiro
  } else if (cls === 'DESVIO') {
    if (name === 'D') { R(4, 22, 24, 7, '#b0563a'); R(4, 25, 24, 1, '#8a3e28'); R(12, 22, 1, 3, '#8a3e28'); R(20, 26, 1, 3, '#8a3e28'); R(8, 15, 16, 7, '#c0664a'); R(8, 18, 16, 1, '#8a3e28'); R(15, 15, 1, 3, '#8a3e28'); R(17, 3, 9, 12, '#f0862a'); R(17, 7, 9, 3, '#fff'); R(15, 13, 13, 2, '#d06a18'); outline(c); }   // tijolos e cone
    else { R(3, 5, 3, 26, '#8a8a92'); R(26, 5, 3, 26, '#8a8a92'); R(1, 8, 30, 8, '#fff'); R(1, 19, 30, 7, '#fff'); for (let i = 0; i < 30; i += 10) { R(1 + i, 8, 5, 8, '#f0762a'); R(1 + i, 19, 5, 7, '#f0762a'); } O(5, 5, 3, '#f8d030'); O(27, 5, 3, '#f8d030'); outline(c); }   // cavalete de obra
  } else if (name === 'D') { R(12, 2, 2, 28, '#c8a040'); R(14, 4, 14, 13, '#2f8a48'); x.fillStyle = '#f4d030'; x.beginPath(); x.moveTo(21, 5); x.lineTo(27, 10.5); x.lineTo(21, 16); x.lineTo(15, 10.5); x.fill(); O(21, 10.5, 2.6, '#2a4aa0'); R(8, 28, 10, 3, '#8a6a20'); outline(c); }   // bandeira
  else { R(3, 8, 4, 22, '#d8b048'); R(25, 8, 4, 22, '#d8b048'); O(5, 7, 3, '#f8e08a'); O(27, 7, 3, '#f8e08a'); R(7, 11, 18, 3, '#b02038'); R(9, 14, 14, 2, '#8a1428'); R(1, 28, 8, 3, '#a88020'); R(23, 28, 8, 3, '#a88020'); outline(c); }   // cordão de isolamento
  return (intArt[key] = c);
}

function drawInterior() {
  const tilePx = Math.max(16, Math.round(tileCss() * VIEW.dpr / 16) * 16), Z = tilePx / TILE, VW = cv.width / Z, VH = cv.height / Z;
  const snap = v => Math.round(v * Z) / Z, r = INT.room, cls = INT.theme || INT.cls;
  ctx.save(); ctx.setTransform(Z, 0, 0, Z, 0, 0);
  ctx.fillStyle = '#14101c'; ctx.fillRect(0, 0, VW, VH);
  const [px, py] = playerPixel(), cam = (p, v, size) => size <= v ? (size - v) / 2 : Math.max(0, Math.min(size - v, p));
  const rw = r.w || INT_W, cx = snap(cam(px - VW / 2 + TILE / 2, VW, rw * TILE)), cy = snap(cam(py - VH / 2 + TILE / 2, VH, r.h * TILE));
  const at = (img, x, y) => ctx.drawImage(img, x * TILE - cx, y * TILE - cy, TILE, TILE);
  const things = [];
  for (let y = 0; y < r.h; y++) for (let x = 0; x < rw; x++) {
    const t = r.g[y][x];
    if ('#W.cdE<>V'.includes(t)) at(intProp(cls, t), x, y);
    else {
      if (t !== 'G') at(intProp(cls, cls === 'TORRE' || (!INT.obra && y < 6 && x > 2 && x < 10) ? 'd' : '.'), x, y);
      things.push({ y: y * TILE - 1, draw: () => at(intProp(cls, t), x, y) });
    }
  }
  if (INT.obra) r.loot.forEach((l, i) => { if (!(G.picked || {})[lootKey(i)]) things.push({ y: l.y * TILE - 1, draw: () => at(intProp(cls, 'L'), l.x, l.y) }); });
  // símbolo da classe na parede do gabinete
  ctx.font = `${TILE * 0.62}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (!INT.obra) for (const x of INT.tower ? [3, 9] : [3, 6, 9]) ctx.fillText(INT.emp ? INT.emp.icon : TYPES[cls] ? TYPES[cls].icon : '⭐', (x + 0.5) * TILE - cx, 1.36 * TILE - cy);
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  for (const n of INT.npcs) if (!n.gone) things.push({ y: (n.y + (n.oy || 0)) * TILE, draw: () => {
    const X = (n.x + (n.ox || 0)) * TILE - cx, Y = (n.y + (n.oy || 0)) * TILE - cy;
    drawActor(personSprite(n.look, n.dir, n.fr || 0), X, Y);
    if (n.alert) drawAlert(X, Y);
  } });
  const fr = S.moving && S.mt < 0.6 ? 1 + (S.frame % 2) : 0;
  things.push({ y: py, draw: () => drawActor(personSprite(AGENT_LOOK, G.dir, fr), px - cx, py - cy - (fr ? 2 : 0)) });
  things.sort((a, b) => a.y - b.y).forEach(t => t.draw());
  if (INT.obra) {   // só a luz da lanterna
    const X = px - cx + TILE / 2, Y = py - cy + TILE / 2, rad = TILE * (r.boss ? 7 : 3.9 + 0.12 * Math.sin(performance.now() / 260)), g = ctx.createRadialGradient(X, Y, TILE * 0.8, X, Y, rad);
    g.addColorStop(0, 'rgba(255,220,140,.10)'); g.addColorStop(0.55, 'rgba(16,12,24,.45)'); g.addColorStop(1, 'rgba(10,8,16,.96)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  }
  ctx.restore();
}

// Fecha/abre a tela em círculo em volta do agente (entrada e saída do palácio).
function drawIris() {
  const w = cv.width, h = cv.height, r = Math.hypot(w, h) / 2 * S.iris;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0a0812';
  ctx.beginPath(); ctx.rect(0, 0, w, h); if (r > 0) ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2, true); ctx.fill('evenodd');
}
async function iris(from, to, ms = 420) { await anim(ms, t => { S.iris = from + (to - from) * t; }); if (to >= 1) S.iris = null; }

// ---------- Entrar, andar, falar e sair ----------
async function autoWalk(dir, steps) {
  const [dx, dy] = DIRS[dir];
  G.dir = dir;
  for (let i = 0; i < steps; i++) {
    S.fromX = G.x; S.fromY = G.y; G.x += dx; G.y += dy; S.moving = true; S.mt = 0; S.frame++;
    while (S.moving) await sleep(16);
  }
}

async function enterGym(city, st, g, cls, label) {
  sfx(196, 0.12, 'triangle', 0.08); await sleep(120); sfx(147, 0.2, 'triangle', 0.08);
  await iris(1, 0);
  const room = buildInterior(g.trainers.length), skin = '#e0ac84';
  INT = { city, st, g, cls, label, room, back: { x: G.x, y: G.y, dir: 'down' }, npcs: [] };
  room.trainers.forEach(t => INT.npcs.push({ role: 'capanga', k: t.k, x: t.x, y: t.y, dir: t.dir, look: Object.assign({ skin }, g.trainers[t.k].look) }));
  INT.npcs.push({ role: 'chefao', x: room.boss.x, y: room.boss.y, dir: 'down', look: Object.assign({ skin }, g.boss.look) });
  INT.npcs.push({ role: 'guia', x: room.guide.x, y: room.guide.y, dir: 'left', look: AGENT_LOOK });
  if (st.beaten >= g.trainers.length) room.g[6][INT_MID] = 'd';
  G.x = room.start.x; G.y = room.start.y; G.dir = 'up'; S.moving = false;
  const b = el('div', 'gym-banner', `<div class="gi">${TYPES[cls].icon}</div><div class="gl">${label}</div><div class="gt">GINÁSIO DE ${TYPES[cls].label.toUpperCase()}</div><div class="gw">Ponto fraco: ${TYPES[losesTo(cls)].icon} ${TYPES[losesTo(cls)].label}</div>`);
  b.style.setProperty('--gc', TYPES[cls].color);
  ui.appendChild(b);
  [262, 330, 392].forEach((f, i) => setTimeout(() => sfx(f, 0.14, 'square', 0.035), i * 130));
  await sleep(1900); b.remove();
  await iris(0, 1);
  await autoWalk('up', 1);
  if (!st.seen) { st.seen = true; await guideTalk(); }
}

async function guideTalk() {
  if (INT.emp) return empresaGuide();
  const { cls, st, g } = INT, need = losesTo(cls), ok = G.party.filter(m => m.moves.some(k => MOVES[k].pow && MOVES[k].type === need)).map(monName);
  if (st.beaten >= g.trainers.length) return talk([`Agente da PF: "O caminho está livre. ${g.boss.name} espera no gabinete!"`]);
  await talk([
    `Agente da PF: "Aqui funciona o QG de ${g.boss.name}. A quadrilha é da classe ${TYPES[cls].label}."`,
    `"Golpes de ${TYPES[need].label} levam vantagem contra ela. Já os seus aliados da classe ${TYPES[TYPES[cls].beats].label} vão sofrer."`,
    ok.length ? `"Na sua equipe, quem tem esses golpes: ${ok.join(', ')}. Bom trabalho!"` : `"Ninguém da sua equipe tem golpe dessa classe. Vale capturar um político de ${TYPES[need].label} antes."`,
    `"Derrote os ${g.trainers.length - st.beaten} capangas para abrir o portão do gabinete. Para sair, use o tapete da entrada."`,
  ]);
}

async function leaveGym() {
  await iris(1, 0, 300);
  Object.assign(G, INT.back); INT = null; S.moving = false;
  await iris(0, 1, 300);
}

function interiorStep() {
  if (INT.obra) return obraStep();
  if (INT.tower && towerStep()) return;
  if (intTile(G.x, G.y) === 'E') { runScript(leaveGym); return; }
  const t = INT.npcs.find(n => n.role === 'capanga' && n.k === INT.st.beaten && n.y === G.y);
  if (t) runScript(() => spotted(t));
}

// O capanga vê o agente passar, vem até ele e desafia.
async function spotted(t) {
  await noticeAndCome(t);
  await fightTrainer(t);
}

function interiorPress() {
  if (INT.obra) return obraPress();
  const [dx, dy] = DIRS[G.dir], x = G.x + dx, y = G.y + dy, n = intNpc(x, y), t = intTile(x, y);
  if (INT.tower && towerPress(n, t)) return;
  if (n) {
    n.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[G.dir];
    if (n.role === 'guia') return runScript(guideTalk);
    if (n.role === 'chefao') return runScript(INT.emp ? fightOwner : fightLeader);
    return runScript(() => n.k < INT.st.beaten ? talk([`${INT.g.trainers[n.k].name}: "${INT.emp ? INT.emp.staff[n.k].lose : loseLine(INT.cls, n.k)}"`]) : fightTrainer(n));
  }
  if (t === 'G') return runScript(() => talk([`${INT.tower ? 'O acesso ao elevador está trancado' : INT.emp ? 'A sala do dono está trancada' : 'O gabinete está trancado'}. Faltam ${INT.g.trainers.length - INT.st.beaten} ${INT.emp ? 'funcionário' : 'capanga'}(s).`]));
  if (INT.emp && (t === 'D' || t === 'B' || t === 'R')) return runScript(() => talk([pick(INT.emp.props)]));
  if (t === 'D' || t === 'B' || t === 'M') return runScript(() => talk([pick(t === 'M' ? PROP_LINES.MESA : PROP_LINES[INT.cls])]));
}
const PROP_LINES = {
  MESA: ['Uma pilha de dinheiro ao lado de uma pilha de recibos em branco.', 'A agenda diz: "10h, deputado. 11h, outro deputado. 12h, almoço com deputado."'],
  LAVAGEM: ['A máquina está no ciclo "notas delicadas".', 'O visor mostra: "Enxágue em paraíso fiscal: 12 minutos".'],
  PROPINA: ['A etiqueta diz: "Panetone". Panetone não costuma ter fecho de segurança.', 'O cofre tem uma fila de senhas para atendimento.'],
  DESVIO: ['A placa diz: "Obra pronta em 90 dias". A placa é de 2009.', 'Os tijolos são de isopor. A nota fiscal é de mármore.'],
  PODER: ['O aviso diz: "Sabe com quem está falando? Pegue a senha."', 'Uma pilha de decretos já assinados, faltando só o texto.'],
};

// ---------- Lutas ----------
const LOSE_LINES = {
  LAVAGEM: ['Vocês mancharam a minha ficha... que tinha acabado de sair limpa!', 'Meu dinheiro encolheu na lavagem!', 'Desta vez não sobrou nem o troco no bolso.', 'O chefe vai me torcer e pendurar no varal.'],
  PROPINA: ['Quanto fica para esquecer que isso aconteceu?', 'Devolvo a mala. O recibo, esse não existe.', 'Eu só carregava a mala! Juro que não olhei dentro.', 'O chefe vai descontar isso da minha comissão.'],
  DESVIO: ['Minha defesa saiu mais cara que a obra!', 'Pode embargar. Ninguém ia terminar mesmo.', 'O aditivo não chegou a tempo...', 'O chefe vai me superfaturar a bronca.'],
  PODER: ['Você não sabe com quem está falando! ...Agora sabe.', 'Vou recorrer a todas as instâncias. Até às que eu inventar.', 'Minha carteirada foi recusada!', 'O chefe vai me exonerar por decreto.'],
};
const loseLine = (cls, k) => LOSE_LINES[cls][k % LOSE_LINES[cls].length];

async function fightTrainer(n) {
  const { st, g, city, cls } = INT, t = g.trainers[n.k], team = fitTeam(st.teams[n.k], 'guard', city.order);
  await transition();
  await versus({ name: t.name, title: t.title || 'Capanga', look: n.look, lines: [t.line || 'Você não vai passar!'] }, { cls, team, tag: INT.tower ? `TRUMP TOWER · ${INT.floor + 1}º ANDAR · ${n.k + 1} de ${g.trainers.length}` : INT.emp ? `${INT.emp.empresa.toUpperCase()} · ${n.k + 1} de ${g.trainers.length}` : `CAPANGA ${n.k + 1} de ${g.trainers.length}` });
  const res = await battle({ team, boss: { name: t.name, title: t.title || 'Capanga', look: n.look, cls } });
  if (res !== 'win') { if (res === 'lose') { st.teams[n.k] = INT.reroll ? INT.reroll(n.k) : buildGymTeam(city, n.k, false); await whiteout(); } return; }
  st.beaten = n.k + 1;
  const prize = Math.round((8000 + rand(0, 6000)) * (city.order || 1) * (1 + Math.random()));
  G.money += prize; G.recovered = (G.recovered || 0) + prize; saveGame();
  await say(`${t.name}: "${t.lose || loseLine(cls, n.k)}"`);
  sfx(988, 0.08); await sleep(90); sfx(1318, 0.12);
  await say(`${pick(LOOT_PLACES)} ${fmtMoney(prize)} do esquema. Direto para o Cofre Público!`);
  const left = g.trainers.length - st.beaten;
  if (left) await say(INT.tower ? `${left === 1 ? 'Falta 1 agente' : `Faltam ${left} agentes`} para liberar o elevador.` : INT.emp ? `${left === 1 ? 'Falta 1 funcionário' : `Faltam ${left} funcionários`} antes do dono.` : `${left === 1 ? 'Falta 1 capanga' : `Faltam ${left} capangas`} antes do chefão.`);
  closeDlg();
  if (!left) await openGate();
}

async function openGate() {
  for (let i = 0; i < 6; i++) { sfx(90 + i * 12, 0.09, 'sawtooth', 0.04); INT.room.g[6][INT_MID] = i % 2 ? 'd' : 'G'; await sleep(110); }
  INT.room.g[6][INT_MID] = 'd'; sfx(523, 0.2, 'triangle', 0.08);
  await talk([INT.tower ? 'O elevador está liberado! Dá para ouvir a música daqui.' : INT.emp ? `A sala da presidência se abriu! ${INT.g.boss.name} está lá dentro.` : `O portão do gabinete se abriu! ${INT.g.boss.name} está lá dentro.`]);
}

async function fightLeader() {
  const { st, g, city, cls } = INT, boss = INT.npcs.find(n => n.role === 'chefao');
  boss.dir = 'down';
  await say(`${g.boss.name}: "Então a Federal chegou até o meu gabinete..."`);
  await say('Enfrentar o chefão agora?', { wait: false });
  if (!(await yesNo())) { closeDlg(); return; }
  closeDlg();
  const team = fitTeam(st.teams[st.teams.length - 1], 'leader', city.order);
  await transition();
  await versus({ name: g.boss.name, title: g.boss.title, crime: g.boss.crime, look: boss.look, lines: g.boss.intro }, { cls, team, leader: true, tag: 'LÍDER DO GINÁSIO' });
  const res = await battle({ team, boss: { name: g.boss.name, title: g.boss.title, look: boss.look, cls, lead: true, heals: city.order >= 8 ? 2 : 1 } });
  if (res !== 'win') { if (res === 'lose') { st.teams[st.teams.length - 1] = buildGymTeam(city, 0, true); await whiteout(); } return; }   // na revanche, outra escalação
  st.badge = true;
  const prize = Math.round((250000 + rand(0, 150000)) * (city.order || 1));
  G.money += prize; G.recovered = (G.recovered || 0) + prize;
  G.badges = G.badges || [];
  if (!G.badges.includes(g.badge)) G.badges.push(g.badge);
  refreshGates(); saveGame();
  await say(`${g.boss.name}: "${g.boss.lose || 'Isso não vai ficar assim...'}"`);
  closeDlg();
  const pop = el('div', 'badge-pop', `<img src="${badgeIcon(city.uf || '', true, 45)}"><b>${g.badge}</b>`);
  ui.appendChild(pop);
  for (const f of [523, 659, 784, 1046]) { sfx(f, 0.14); await sleep(140); }
  await say(`Operação concluída! Você recebeu a ${g.badge}.`);
  await say(`O cofre do chefão tinha ${fmtMoney(prize)}. Tudo foi para o Cofre Público. O crime não compensa... mas combater o crime compensa!`);
  pop.remove();
  await say(`${city.name} está livre do esquema. (${badgeCount()}/${TOTAL_GYMS()} insígnias)`);
  closeDlg();
  await leaveGym();
  await checkGameComplete();
}

// ---------- Tela de confronto ----------
let V = null;
const silCache = {};
function polShadow(p) {
  if (silCache[p.id]) return silCache[p.id];
  const img = polImg(p);
  try { return (silCache[p.id] = silhouette(img)); } catch (e) { return img; }
}

// who: { name, title, crime, look | pol, lines }. Os políticos da equipe aparecem como marionetes, em silhueta.
async function versus(who, { cls = 'PODER', team = [], leader = false, tag = '' } = {}) {
  V = { who, cls, team, leader, tag, k: 0, vs: 0, flash: 0, t0: performance.now() };
  S.mode = 'versus';
  sfx(leader ? 98 : 147, 0.5, 'sawtooth', 0.05);
  await anim(leader ? 620 : 460, t => { V.k = 1 - Math.pow(1 - t, 3); });
  sfx(70, 0.25, 'square', 0.07); V.flash = 1;
  await anim(260, t => { V.vs = t; V.flash = 1 - t; });
  for (const l of who.lines || []) await say(`${who.name}: "${l}"`);
  closeDlg();
  for (let i = 0; i < 4; i++) { V.flash = i % 2 ? 0 : 1; await sleep(70); }
  V.flash = 1;
  await sleep(60);
}

function drawVersus() {
  if (!V) return;
  const t = (performance.now() - V.t0) / 1000, k = V.k, col = TYPES[V.cls].color, L = V.leader;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, SW, SH); ctx.clip();
  if (L && V.vs > 0 && V.vs < 1) ctx.translate(Math.sin(t * 90) * 5 * (1 - V.vs), 0);
  // metade do agente e metade do adversário, separadas em diagonal
  ctx.fillStyle = '#14213d'; ctx.fillRect(0, 0, SW, SH);
  const cut = SW + 90 - k * (SW * 0.5 + 40);
  ctx.save(); ctx.beginPath(); ctx.moveTo(cut + 60, 0); ctx.lineTo(SW + 10, 0); ctx.lineTo(SW + 10, SH); ctx.lineTo(cut - 60, SH); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,.16)';
  for (let i = -1; i < 9; i++) { const x = ((i * 64 - t * 110) % 576 + 576) % 576 - 40 + 0; ctx.beginPath(); ctx.moveTo(x + 60, 0); ctx.lineTo(x + 86, 0); ctx.lineTo(x - 34, SH); ctx.lineTo(x - 60, SH); ctx.fill(); }
  if (L) { ctx.fillStyle = `rgba(20,0,10,${0.22 + 0.16 * Math.sin(t * 7)})`; ctx.fillRect(0, 0, SW, SH); }
  ctx.font = '20px sans-serif'; ctx.globalAlpha = 0.35;
  if (V.cls !== 'NORMAL') for (let i = 0; i < 9; i++) ctx.fillText(TYPES[V.cls].icon, 250 + (i * 53) % 230, ((i * 61 + t * 42) % 230) - 10);
  ctx.globalAlpha = 1; ctx.restore();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cut + 60, 0); ctx.lineTo(cut - 60, SH); ctx.stroke();
  // políticos como marionetes, presos por fios à mão do adversário
  const fx = SW - k * 165, n = Math.min(6, V.team.length), hs = L ? 176 : 152;
  for (let i = 0; i < n; i++) {
    const X = SW + 40 - k * (n * 17 + 100) + i * 34, Y = 34 + Math.sin(t * 3 + i * 1.3) * 5;
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X + 20, Y + 4); ctx.lineTo(X + 20, 22); ctx.stroke();
    ctx.globalAlpha = 0.85; ctx.drawImage(polShadow(POL[V.team[i].id]), X, Y, 40, 40); ctx.globalAlpha = 1;
  }
  const person = (img, x, h) => { const w = h * img.width / img.height; ctx.drawImage(img, x - w / 2, 188 - h, w, h); };
  person(personSprite(AGENT_LOOK, 'right', 0), -70 + k * 165, 152);
  if (V.who.pol) drawPol(POL[V.who.pol], false, fx - 20, 50, 138);
  else person(personSprite(V.who.look, 'left', 0), fx + 55, hs - 24);
  // faixa com função e classe
  ctx.fillStyle = 'rgba(8,10,24,.82)'; ctx.fillRect(0, 0, SW, 21);
  ctx.textAlign = 'left'; ctx.fillStyle = '#f4c430'; ctx.font = '800 11px Nunito, sans-serif'; ctx.fillText(V.tag, 8, 14.5);
  ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; if (V.cls !== 'NORMAL') ctx.fillText(`${TYPES[V.cls].icon} ${TYPES[V.cls].label}`, SW - 8, 14.5);
  if (V.vs > 0) {
    const s = 1 + (1 - V.vs) * 2.2;
    ctx.save(); ctx.translate(SW / 2 - 8, 112); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.font = '30px "Press Start 2P", monospace';
    ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.strokeStyle = '#14101c'; ctx.strokeText('VS', 0, 14); ctx.fillStyle = L ? '#ff5040' : '#f4c430'; ctx.fillText('VS', 0, 14); ctx.restore();
    // placa com nome, função e crime do adversário
    ctx.font = '800 15px Nunito, sans-serif'; let w = ctx.measureText(V.who.name).width;
    ctx.font = '700 10.5px Nunito, sans-serif'; w = Math.max(w, ctx.measureText(V.who.title || '').width);
    ctx.font = '700 9.5px Nunito, sans-serif'; w = Math.min(268, 18 + Math.max(w, V.who.crime ? ctx.measureText(`Esquema: ${V.who.crime}`).width : 0));
    const x = SW - w - 6, y = V.who.crime ? 139 : 149, h = V.who.crime ? 42 : 32;
    ctx.fillStyle = 'rgba(8,10,24,.88)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); ctx.fill();
    ctx.textAlign = 'right';
    const fit = (s, size, weight, color, yy) => { ctx.font = `${weight} ${size}px Nunito, sans-serif`; const m = ctx.measureText(s).width; if (m > w - 14) ctx.font = `${weight} ${size * (w - 14) / m}px Nunito, sans-serif`; ctx.fillStyle = color; ctx.fillText(s, SW - 13, yy); };
    fit(V.who.name, 15, 800, '#fff', y + 14.5); fit(V.who.title || '', 10.5, 700, '#ffe08a', y + 26.5);
    if (V.who.crime) fit(`Esquema: ${V.who.crime}`, 9.5, 700, '#d8dcf0', y + 37.5);
  }
  ctx.textAlign = 'left';
  if (V.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${V.flash})`; ctx.fillRect(0, 0, SW, SH); }
  ctx.restore();
}
