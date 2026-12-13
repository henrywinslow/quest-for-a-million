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
    $('#view-about').classList.toggle('hidden', b.dataset.view !== 'about');
    Sound.sfx('blip');
  }));
  const sndBtn = $('#snd');
  const paintSnd = (on) => { sndBtn.textContent = on ? '♪ on' : '♪ off'; sndBtn.classList.toggle('on', on); };
  paintSnd(Sound.on);
  Sound.onChange(paintSnd);
  sndBtn.addEventListener('click', () => Sound.toggle());

  /* ---------- the field: Henry and the party marching along the Lady Bird Lake boardwalk ---------- */
  const cv = $('#field'), g = cv.getContext('2d');
  const H = 640, DECK = 560;           // canvas height, top of the boardwalk deck
  const SRC_Y = 40;                     // skyline images are 759x501, drawn at 2x; this is the top crop
  let W = 1518, K = 1;                  // W: scene width in design units; K: canvas pixels per unit
  function fit() {
    // draw at the screen's real resolution so nothing gets resampled by the browser
    W = innerWidth < 720 ? 1000 : 1518;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cw = Math.round((cv.clientWidth || 950) * dpr);
    cv.width = cw; cv.height = Math.round(cw * H / W); K = cw / W;
  }
  fit(); addEventListener('resize', fit);
  let party = [];                       // robot sheet keys, in party order

  // Time of day in Austin (same zone as Chicago)
  const forced = new URLSearchParams(location.search).get('time'); // preview: ?time=dawn|day|dusk|night
  function phase() {
    if (['dawn', 'day', 'dusk', 'night'].includes(forced)) return forced;
    const h = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', hour12: false }).format(new Date())) % 24;
    if (h >= 6 && h < 9) return 'dawn';
    if (h >= 9 && h < 17) return 'day';
    if (h >= 17 && h < 20) return 'dusk';
    return 'night';
  }
  const TINT = { dawn: 'rgba(255,140,170,.16)', day: 'rgba(0,0,0,0)', dusk: 'rgba(255,120,60,.16)', night: 'rgba(16,24,80,.45)' };
  const HAZE = { dawn: 'rgba(255,220,235,.10)', day: 'rgba(220,235,255,.12)', dusk: 'rgba(255,200,170,.08)', night: 'rgba(10,16,60,.18)' };
  let curPhase = phase(), prevPhase = curPhase, fadeStart = 0;
  setInterval(() => { const p = phase(); if (p !== curPhase) { prevPhase = curPhase; curPhase = p; fadeStart = performance.now(); } }, 60000);

  function drawSky(key, alpha) {
    const img = Art.sky(key);
    if (!img) return;
    g.globalAlpha = alpha;
    // center the skyline horizontally, 2x scale
    const sx = Math.max(0, (img.width * 2 - W) / 2) / 2;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(img, sx, SRC_Y, W / 2, H / 2, 0, 0, W, H);
    g.globalAlpha = 1;
  }

  const BLK = 5; // one art pixel, matching the sprites
  function block(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x / BLK) * BLK, y, w, h); }

  function drawBoardwalk(t, tint) {
    const off = (t * 0.06) % 120;      // planks scroll left as the party marches right
    // railing behind the party
    for (let x = -120; x < W + 120; x += 120) {
      const px = x - off;
      block(px, DECK - 95, 15, 95, '#5a3418');
      block(px + 5, DECK - 95, 5, 95, '#8a5a30');
    }
    g.fillStyle = '#6a4020'; g.fillRect(0, DECK - 85, W, 10);
    g.fillStyle = '#a06a3a'; g.fillRect(0, DECK - 85, W, 5);
    // deck
    g.fillStyle = '#b07a48'; g.fillRect(0, DECK, W, 30);
    g.fillStyle = '#c8905a'; g.fillRect(0, DECK, W, 5);
    for (let x = -40; x < W + 40; x += 40) { g.fillStyle = '#8a5a32'; g.fillRect(Math.round(x - (off % 40)), DECK + 5, 5, 25); }
    g.fillStyle = '#5a3418'; g.fillRect(0, DECK + 30, W, 15);
    g.fillStyle = '#3a2010'; g.fillRect(0, DECK + 45, W, 5);
    // pilings into the water
    for (let x = -120; x < W + 120; x += 120) { const px = Math.round(x - off + 50); g.fillStyle = '#3a2010'; g.fillRect(px, DECK + 50, 20, H - DECK - 50); g.fillStyle = '#5a3418'; g.fillRect(px + 5, DECK + 50, 5, H - DECK - 50); }
    if (tint) { g.fillStyle = tint; g.fillRect(0, DECK - 95, W, H - DECK + 95); }
  }

  function drawSheet(key, frame, x, baseline) {
    const s = Art.sheet(key);
    if (!s.img) return 0;
    g.fillStyle = 'rgba(30,15,5,.35)';
    g.beginPath(); g.ellipse(x + s.fw / 2, DECK + 14, s.fw * 0.38, 7, 0, 0, Math.PI * 2); g.fill();
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(s.img, frame * s.fw, 0, s.fw, s.fh, Math.round(x), Math.round(baseline - s.fh), s.fw, s.fh);
    return s.fw;
  }

  function drawWalkers(t) {
    const f = Math.floor(t / 170) % 4;
    const heroX = Math.round(W * 0.6);
    const bob = f % 2 ? -5 : 0;
    // party follows to the left, nearest first; as many as fit
    let x = heroX - 20;
    for (let i = 0; i < party.length; i++) {
      const s = Art.sheet(party[i]);
      x -= s.fw * 0.92;
      if (x < -s.fw * 0.3) break;
      const pf = (f + i + 1) % 4;
      drawSheet(party[i], pf, x, DECK + 12 + (pf % 2 ? -5 : 0));
    }
    drawSheet('hero', f, heroX, DECK + 12 + bob);
  }

  let ready = false;
  Art.load().then(() => { ready = true; });
  function loop(t) {
    if (ready) {
      g.setTransform(K, 0, 0, K, 0, 0);
      const k = fadeStart ? Math.min(1, (t - fadeStart) / 4000) : 1;
      if (k < 1) drawSky(prevPhase, 1);
      drawSky(curPhase, k);
      g.fillStyle = HAZE[curPhase]; g.fillRect(0, 0, W, H);
      drawBoardwalk(t, TINT[curPhase]);
      drawWalkers(t);
    }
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
    $('#heroName').textContent = s.hero.name || 'Henry';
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
    party = s.party.map((a, i) => Art.robotFor(a.cls, i));
    $('#partyCount').textContent = s.party.length ? s.party.length : '';
    const cards = $('#partyCards');
    cards.innerHTML = '';
    if (!s.party.length) {
      cards.innerHTML = '<div class="empty">Henry walks alone for now. Agents join the party here as you recruit them.</div>';
    }
    s.party.forEach((a, i) => {
      const el = document.createElement('div');
      el.className = 'card';
      const big = document.createElement('canvas');
      const key = Art.robotFor(a.cls, i);
      Art.load().then(() => {
        const sh = Art.sheet(key);
        if (!sh.img) return;
        big.width = sh.fw; big.height = sh.fh;
        big.getContext('2d').drawImage(sh.img, 0, 0, sh.fw, sh.fh, 0, 0, sh.fw, sh.fh);
      });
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
      el.appendChild(Art.icon(b.icon));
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
    if (n.icon) ic.appendChild(Art.icon(n.icon));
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
