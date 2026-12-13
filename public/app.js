/* Dashboard: loads /api/state, draws the marching field, fills the windows, celebrates new levels and badges. */
(function () {
  const $ = (s) => document.querySelector(s);
  const money = (cents) => '$' + Math.floor(cents / 100).toLocaleString('en-US');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let S = null;

  /* ---------- tabs and sound ---------- */
  document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('sel', x === b));
    $('#view-status').classList.toggle('hidden', b.dataset.view !== 'status');
    $('#view-log').classList.toggle('hidden', b.dataset.view !== 'log');
    Sound.sfx('blip');
  }));
  const sndBtn = $('#snd');
  const paintSnd = (on) => { sndBtn.textContent = on ? '♪ on' : '♪ off'; sndBtn.classList.toggle('on', on); };
  paintSnd(Sound.on);
  Sound.onChange(paintSnd);
  sndBtn.addEventListener('click', () => Sound.toggle());

  /* ---------- the field: hero and party marching across a scrolling landscape ---------- */
  const cv = $('#field'), g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  let W = cv.width;
  const H = cv.height, GROUND = 88;
  function fit() { const w = innerWidth < 720 ? 210 : 320; if (cv.width !== w) { cv.width = w; W = w; g.imageSmoothingEnabled = false; } }
  fit(); addEventListener('resize', fit);
  const heroFrames = Art.heroFrames();
  const hs = Art.heroSize();
  let partyFrames = [];

  // deterministic pseudo-random for scenery
  const rnd = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };

  function drawScene(t) {
    const sky = g.createLinearGradient(0, 0, 0, GROUND);
    sky.addColorStop(0, '#3a58c8'); sky.addColorStop(0.6, '#7aa0f0'); sky.addColorStop(1, '#c8d8ff');
    g.fillStyle = sky; g.fillRect(0, 0, W, GROUND);

    // clouds
    g.fillStyle = '#f4f8ff';
    for (let i = 0; i < 6; i++) {
      const x = ((rnd(i) * 520 - t * 0.004) % 520 + 520) % 520 - 100;
      const y = 8 + rnd(i + 9) * 26;
      g.fillRect(Math.round(x), Math.round(y), 26, 5); g.fillRect(Math.round(x) + 5, Math.round(y) - 3, 14, 3);
    }
    // far mountains
    const off1 = t * 0.006;
    g.fillStyle = '#5068b8';
    for (let x = 0; x < W; x++) {
      const wx = x + off1;
      const h = 22 + Math.round(10 * Math.sin(wx / 23) + 6 * Math.sin(wx / 9.3));
      g.fillRect(x, GROUND - 14 - h, 1, h + 14);
    }
    // near hills
    const off2 = t * 0.014;
    g.fillStyle = '#3c8a4a';
    for (let x = 0; x < W; x++) {
      const wx = x + off2;
      const h = 10 + Math.round(5 * Math.sin(wx / 17) + 3 * Math.sin(wx / 7.1));
      g.fillRect(x, GROUND - h, 1, h);
    }
    g.fillStyle = '#2c6a38';
    for (let x = 0; x < W; x += 1) {
      const wx = Math.floor(x + off2);
      if (rnd(wx) > 0.93) { g.fillRect(x, GROUND - 14 - Math.floor(rnd(wx + 1) * 6), 3, 8); }
    }
    // ground: grass edge and path
    const off3 = Math.floor(t * 0.03);
    g.fillStyle = '#58b048'; g.fillRect(0, GROUND, W, 3);
    g.fillStyle = '#c8a060'; g.fillRect(0, GROUND + 3, W, H - GROUND - 3);
    g.fillStyle = '#a87e44';
    for (let x = -16; x < W + 16; x += 16) {
      const wx = x - (off3 % 16);
      g.fillRect(wx, GROUND + 6, 4, 1); g.fillRect(wx + 9, GROUND + 9, 3, 1);
    }
    g.fillStyle = '#3c8a3a';
    for (let x = -8; x < W + 8; x += 8) { const wx = x - (off3 % 8); g.fillRect(wx, GROUND - 1, 1, 1); g.fillRect(wx + 4, GROUND - 2, 1, 2); }
  }

  function drawWalkers(t) {
    const f = Math.floor(t / 170) % 4;
    const bob = f % 2 ? -1 : 0;
    const heroX = Math.round(W * 0.62);
    // party trails behind the hero (to the left), drawn at 2x so they stand about as tall
    const maxShown = Math.min(partyFrames.length, Math.floor((heroX - 10) / 38));
    for (let i = maxShown - 1; i >= 0; i--) {
      const fr = partyFrames[i][(f + i + 1) % 4];
      const pb = (f + i + 1) % 2 ? -1 : 0;
      const x = heroX - 34 - i * 38;
      g.drawImage(fr, x, GROUND + 2 - fr.height * 2 + pb, fr.width * 2, fr.height * 2);
    }
    const hf = heroFrames[f];
    g.drawImage(hf, heroX, GROUND + 2 - hs.h + bob);
  }

  function loop(t) {
    drawScene(t);
    drawWalkers(t);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------- rendering the windows ---------- */
  function countUp(el, to, fmt) {
    const from = Number(el.dataset.v || 0);
    el.dataset.v = to;
    const start = performance.now(), dur = 1200;
    const tick = (now) => {
      const k = Math.min(1, (now - start) / dur);
      el.textContent = fmt(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function dayTag() {
    const now = new Date();
    const today = new Date(now.toLocaleString('en-US', { timeZone: 'America/Chicago' }));
    const start = new Date(2027, 0, 1), end = new Date(2028, 0, 1);
    if (today < start) {
      const d = Math.ceil((start - today) / 86400000);
      return `Prologue · ${d} day${d === 1 ? '' : 's'} until 2027`;
    }
    if (today >= end) return 'Epilogue';
    const day = Math.floor((today - start) / 86400000) + 1;
    return `Day ${day} of 365`;
  }

  function render(s) {
    S = s;
    $('#dayTag').textContent = dayTag();
    $('#heroName').textContent = (s.hero.name || 'Henry').toUpperCase();
    $('#heroTitle').textContent = s.hero.title || '';
    $('#lv').textContent = s.level;
    if (s.nextLevelXp == null) {
      $('#xpText').textContent = `${s.xp.toLocaleString()} · MAX`;
      $('#xpBar').style.width = '100%';
    } else {
      $('#xpText').textContent = `${s.xp.toLocaleString()} / ${s.nextLevelXp.toLocaleString()}`;
      const k = (s.xp - s.levelXp) / (s.nextLevelXp - s.levelXp);
      $('#xpBar').style.width = (Math.max(0, Math.min(1, k)) * 100).toFixed(1) + '%';
    }
    countUp($('#gold'), s.gold, money);
    const pct = Math.min(1, s.gold / s.goal);
    $('#goldBar').style.width = (pct * 100).toFixed(2) + '%';
    $('#goldPct').textContent = (pct * 100 < 1 && pct > 0 ? (pct * 100).toFixed(2) : (pct * 100).toFixed(1)) + '%';
    $('#sCust').textContent = s.stats.customers;
    $('#sShip').textContent = s.stats.ships;
    $('#sStreak').textContent = s.stats.shipStreak;
    $('#sFlow').textContent = s.stats.workflows;

    $('#qCurrent').textContent = s.status.current;
    $('#qNext').textContent = s.status.next;
    $('#qGoal').textContent = s.status.goal;

    // party
    partyFrames = s.party.map((a) => Art.partyFrames(a.cls));
    $('#partyCount').textContent = s.party.length ? s.party.length : '';
    const cards = $('#partyCards');
    cards.innerHTML = '';
    if (!s.party.length) {
      cards.innerHTML = '<div class="empty">Henry walks alone for now. Agents join the party here as you recruit them.</div>';
    }
    s.party.forEach((a, i) => {
      const el = document.createElement('div');
      el.className = 'card';
      const c = Art.partyFrames(a.cls)[0];
      const big = document.createElement('canvas');
      big.width = c.width; big.height = c.height;
      big.getContext('2d').drawImage(c, 0, 0);
      el.appendChild(big);
      const info = document.createElement('div');
      info.innerHTML = `<div class="cn">${esc(a.name)}</div><div class="cj">${esc(a.job)}</div>
        <div class="cs">${esc(a.scope)}</div>
        <div class="cm">${esc(a.metric)}${a.stat ? `: <em>${esc(a.stat)}</em>` : ''}</div>
        ${a.workflows ? `<div class="cs">Runs ${a.workflows} workflow${a.workflows === 1 ? '' : 's'} solo</div>` : ''}`;
      el.appendChild(info);
      cards.appendChild(el);
    });

    // badges: only earned ones exist here
    const grid = $('#badgeGrid');
    grid.innerHTML = '';
    $('#badgeCount').textContent = s.badges.length ? s.badges.length : '';
    if (!s.badges.length) grid.innerHTML = '<div class="empty">None yet. They\'re out there, waiting to be found.</div>';
    s.badges.forEach((b) => {
      const el = document.createElement('div');
      el.className = 'badge';
      el.title = b.desc;
      el.appendChild(Art.icon(b.icon, 1));
      const t = document.createElement('div');
      t.innerHTML = `<div class="bn">${esc(b.name)}</div><div class="bd">${esc(b.desc)}</div>`;
      el.appendChild(t);
      grid.appendChild(el);
    });

    // log
    const list = $('#logList');
    list.innerHTML = s.log.length ? '' : '<li><span></span><span class="empty">The story starts with the first journal entry.</span><span></span></li>';
    s.log.forEach((l) => {
      const li = document.createElement('li');
      const d = new Date(l.date + 'T12:00:00');
      const extra = [l.level ? `Reached LV ${l.level}` : '', ...(l.badges || []).map((n) => `Badge: ${n}`)].filter(Boolean).join(' · ');
      li.innerHTML = `<span class="ld">${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        <span>${esc(l.summary)}${extra ? `<div class="lx">${esc(extra)}</div>` : ''}</span>
        <span class="lr">${l.gold ? `<span class="g">${l.gold > 0 ? '+' : ''}${money(l.gold)}</span>` : ''}<span class="x">+${l.xp} XP</span></span>`;
      list.appendChild(li);
    });

    $('#foot').textContent = s.updatedAt ? `Last journal entry ${new Date(s.updatedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}` : '';
    celebrate(s);
  }

  /* ---------- celebrations: anything new since this device last looked ---------- */
  const SEEN = 'quest-seen';
  const queue = [];
  function celebrate(s) {
    let seen = null;
    try { seen = JSON.parse(localStorage.getItem(SEEN)); } catch {}
    const now = { level: s.level, badges: s.badges.map((b) => b.id) };
    localStorage.setItem(SEEN, JSON.stringify(now));
    if (!seen) return; // first visit on this device: nothing to celebrate yet
    if (s.level > seen.level) queue.push({ title: 'LEVEL UP!', text: `${s.hero.name} reached LV ${s.level}`, sfx: 'levelup' });
    s.badges.filter((b) => !seen.badges.includes(b.id)).forEach((b) =>
      queue.push({ title: b.name, text: `Badge get! ${b.desc}`, icon: b.icon, sfx: 'badge' }));
    showNext();
  }
  function showNext() {
    const n = queue.shift();
    const el = $('#banner');
    if (!n) { el.classList.add('hidden'); return; }
    $('#bTitle').textContent = n.title;
    $('#bText').textContent = n.text;
    const ic = $('#bIcon'); ic.innerHTML = '';
    if (n.icon) ic.appendChild(Art.icon(n.icon, 1));
    el.classList.remove('hidden');
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    Sound.sfx(n.sfx);
  }
  $('#banner').addEventListener('click', showNext);
  addEventListener('keydown', (e) => { if (!$('#banner').classList.contains('hidden') && (e.key === 'Enter' || e.key === ' ')) showNext(); });

  /* ---------- load ---------- */
  fetch('/api/state', { cache: 'no-store' })
    .then((r) => r.json())
    .then(render)
    .catch(() => { $('#foot').textContent = 'Could not load the save file. Try again in a moment.'; });
})();
