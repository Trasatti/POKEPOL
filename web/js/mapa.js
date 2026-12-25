// POKÉPOL — mapa do Brasil em tela cheia (menu MAPA): ginásios, obras interditadas e empresas.

// Lugares do mapa, na ordem da viagem. state: 'done' | 'open' | 'locked'
function mapPlaces() {
  const out = [], center = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
  for (const c of (World.cities || []).slice().sort((a, b) => a.order - b.order)) {
    const at = { x: c.x + c.w / 2, y: c.y + c.h / 2 };
    if (c.id === 'brasilia') {
      const ok = badgeCount() >= TOTAL_GYMS();
      out.push({ kind: 'ginasio', icon: '🏛️', name: 'Brasília · Congresso e Trump Tower', ...at, state: towerDone() ? 'done' : ok ? 'open' : 'locked', info: ok ? towerOpen() ? 'Congresso vencido. O Planalto guarda a pista da Trump Tower.' : 'A Elite dos Lobbies espera no Congresso. Depois, a operação final.' : `Exige as ${TOTAL_GYMS()} insígnias.` });
    } else {
      const st = (G.gyms || {})[c.id] || {}, cls = gymClass(c), need = gymMissing(c);
      out.push({ kind: 'ginasio', icon: TYPES[cls].icon, name: c.name, ...at, state: st.badge ? 'done' : need ? 'locked' : 'open', info: st.badge ? 'Esquema desarticulado.' : `Ginásio de ${TYPES[cls].label}. ${need || 'Aberto! Leve ' + TYPES[losesTo(cls)].label + '.'}` });
    }
    for (const b of World.buildings) {
      if (b.city !== c.id) continue;
      if (b.kind === 'obra') { const o = obraById(b.obra), done = obraDone(o.id), req = obraRequired(o); out.push({ kind: 'obra', icon: '🚧', name: o.nick, ...center(b), state: done ? 'done' : badgeCount() >= req ? 'open' : 'locked', info: `Obra interditada perto de ${c.name}. ${done ? 'Vistoria concluída.' : badgeCount() >= req ? `Libera o ginásio de ${c.name}.` : `Exige ${req} insígnia(s).`}` }); }
      if (b.kind === 'empresa') out.push({ kind: 'empresa', icon: '🏢', name: b.label, ...center(b), state: ((G.empresas || {})[b.empresa] || {}).wins ? 'done' : 'open', info: `Empresa perto de ${c.name}. ${((G.empresas || {})[b.empresa] || {}).wins ? 'Dinheiro recuperado; dá para treinar de novo.' : 'O empresário controla políticos ligados ao caso.'}` });
    }
  }
  return out;
}

const MAP_FILTERS = [['TUDO', null], ['GINÁSIOS', 'ginasio'], ['OBRAS', 'obra'], ['EMPRESAS', 'empresa']];
const MAP_COLORS = { ginasio: '#f4c430', obra: '#f0762a', empresa: '#4a9af0' };

function openMap() {
  return new Promise(res => {
    const p = el('div', 'panel mapview', `<h2><span>MAPA DO BRASIL</span><span class="mf"></span></h2><div class="mv"><canvas></canvas><div class="ml"><div class="list"></div><div class="mi"></div></div></div>
      <div class="foot"><span style="color:#b98a0c">●</span> ginásio <span style="color:#d2602a">●</span> obra <span style="color:#2f7fc8">●</span> empresa · <b>${isTouch() ? '◀ ▶' : '←/→'}: filtrar · ${isTouch() ? 'B' : 'Z'}: voltar</b></div>`);
    ui.appendChild(p);
    const cvs = $('canvas', p), list = $('.list', p), all = mapPlaces();
    const land = worldCanvas(); cvs.width = 900; cvs.height = Math.round(900 * MAP_H / MAP_W);
    let fi = 0, items = [], idx = 0, rows = [];
    const x = cvs.getContext('2d'), kx = cvs.width / MAP_W, ky = cvs.height / MAP_H;
    const paint = () => {
      if (!p.isConnected) return;
      x.imageSmoothingEnabled = true; x.drawImage(land, 0, 0, cvs.width, cvs.height);
      const dot = (o, r, sel) => {
        const X = o.x * kx, Y = o.y * ky;
        x.beginPath(); x.arc(X, Y, r + 3, 0, 7); x.fillStyle = sel ? '#fff' : '#14213d'; x.fill();
        x.beginPath(); x.arc(X, Y, r, 0, 7); x.fillStyle = o.state === 'locked' ? '#8a8a94' : MAP_COLORS[o.kind]; x.fill();
        if (o.state === 'done') { x.strokeStyle = '#14213d'; x.lineWidth = 4; x.beginPath(); x.moveTo(X - r * 0.5, Y); x.lineTo(X - r * 0.1, Y + r * 0.45); x.lineTo(X + r * 0.55, Y - r * 0.45); x.stroke(); }
      };
      items.forEach((o, i) => { if (i !== idx) dot(o, o.kind === 'ginasio' ? 13 : 11, false); });
      const s = items[idx];
      if (s) { const pr = 24 + 7 * Math.sin(performance.now() / 180); x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.arc(s.x * kx, s.y * ky, pr, 0, 7); x.stroke(); dot(s, 15, true); }
      const at = INT ? INT.back : G, bl = Math.floor(performance.now() / 350) % 2;
      x.fillStyle = '#fff'; x.fillRect(at.x * kx - 11, at.y * ky - 11, 22, 22); x.fillStyle = bl ? '#d02030' : '#1e3a78'; x.fillRect(at.x * kx - 8, at.y * ky - 8, 16, 16);
      requestAnimationFrame(paint);
    };
    const sel = () => {
      rows.forEach((r, i) => r.classList.toggle('sel', i === idx)); if (rows[idx]) rows[idx].scrollIntoView({ block: 'nearest' });
      const s = items[idx]; $('.mi', p).textContent = s ? s.info : '';
    };
    const fill = () => {
      const [t, k] = MAP_FILTERS[fi]; $('.mf', p).textContent = `◀ ${t} ▶`;
      items = all.filter(o => !k || o.kind === k); idx = 0; list.innerHTML = '';
      rows = items.map((o, i) => { const r = el('div', 'row', `<span>${o.icon}</span><span class="grow">${o.name}</span><span>${o.state === 'done' ? '✔️' : o.state === 'locked' ? '🔒' : ''}</span>`); r.onclick = () => { idx = i; sel(); }; list.appendChild(r); return r; });
      sel();
    };
    const pop = pushHandler(b => {
      if (b === 'up' && items.length) { idx = (idx - 1 + items.length) % items.length; sel(); }
      else if (b === 'down' && items.length) { idx = (idx + 1) % items.length; sel(); }
      else if (b === 'left' || b === 'right') { fi = (fi + (b === 'left' ? MAP_FILTERS.length - 1 : 1)) % MAP_FILTERS.length; fill(); }
      else if (b === 'b' || b === 'start') { pop(); p.remove(); res(); }
    });
    $('.mf', p).onclick = () => { fi = (fi + 1) % MAP_FILTERS.length; fill(); };
    $('h2 span', p).onclick = () => { pop(); p.remove(); res(); };
    fill(); paint();
  });
}
