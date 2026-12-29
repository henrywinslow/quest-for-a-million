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
  const H = 640, DECK = 580;           // canvas height; where feet meet the boardwalk deck (deck art starts ~558)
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
  let curPhase = phase(), prevPhase = curPhase, fadeStart = 0;
  setInterval(() => { const p = phase(); if (p !== curPhase) { prevPhase = curPhase; curPhase = p; fadeStart = performance.now(); } }, 60000);

  function drawSky(key, alpha) {
    // Henry's skylines (12:5, boardwalk included): fit to height, center horizontally
    const img = Art.sky(key);
    if (!img) return;
    const sc = H / img.height, dw = img.width * sc;
    g.globalAlpha = alpha;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(img, Math.round((W - dw) / 2), 0, dw, H);
    g.globalAlpha = 1;
  }

  function drawSheet(key, frame, x, baseline, shadow = 1) {
    const s = Art.sheet(key);
    if (!s.img) return 0;
    g.fillStyle = `rgba(30,15,5,${(0.35 * shadow).toFixed(3)})`;
    g.beginPath(); g.ellipse(x + s.fw / 2, DECK + 10, s.fw * 0.38 * (0.6 + 0.4 * shadow), 7, 0, 0, Math.PI * 2); g.fill();
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const sw = s.img.width / 4; // source frames may be stored larger than drawn
    g.drawImage(s.img, frame * sw, 0, sw, s.img.height, Math.round(x), Math.round(baseline - s.fh), s.fw, s.fh);
    return s.fw;
  }

  function drawWalkers(t) {
    const f = Math.floor(t / 170) % 4;
    // the lineup, left to right: bots in reverse join order (first to join walks right behind Henry), then Henry.
    // Gaps are equal between bodies (wings and hats may reach into them); the group is centered.
    const keys = [...lineupKeys().reverse(), 'hero'];
    const sheets = keys.map((k) => Art.sheet(k));
    const bodyW = sheets.reduce((w, s) => w + s.body[1] - s.body[0], 0);
    const gap = Math.max(12, Math.min(60, (W - bodyW) / (keys.length + 1)));
    let bx = Math.round((W - bodyW - gap * (keys.length - 1)) / 2);   // left edge of the next body
    keys.forEach((k, i) => {
      const s = sheets[i];
      const x = bx - s.body[0];
      if (k === 'hero') {
        drawSheet('hero', f, x, DECK + 12 + (f % 2 ? -5 : 0));
      } else if (s.float) {
        // hovers above the deck, bobbing gently; feet never touch the boards
        const lift = 45 + Math.sin(t / 450 + i) * 10;
        drawSheet(k, 0, x, DECK + 12 - lift, 1 - (lift - 35) / 40);
      } else {
        const pf = (f + i + 1) % 4;
        drawSheet(k, pf, x, DECK + 12 + (pf % 2 ? -5 : 0));
      }
      bx += s.body[1] - s.body[0] + gap;
    });
  }

  /* ---------- who walks the boardwalk: Henry plus up to 3 bots. With more than 3 bots, visitors
     swap members the SNES way: pick one card (its finger cursor blinks), then pick another to confirm.
     Saved on their device. Henry is always on the boardwalk. ---------- */
  const FIELD = 3;
  let lineup = [];                      // party indices on the boardwalk, longest-serving first
  function lineupKeys() { return lineup.map((i) => party[i]).filter(Boolean); }
  function loadLineup(names) {
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem('quest-lineup') || '[]'); } catch (e) {}
    lineup = saved.map((n) => names.indexOf(n)).filter((i) => i >= 0).slice(0, FIELD);
    for (let i = 0; lineup.length < Math.min(FIELD, names.length); i++) if (!lineup.includes(i)) lineup.push(i);
  }
  function saveLineup(names) { localStorage.setItem('quest-lineup', JSON.stringify(lineup.map((j) => names[j]))); }
  // swap two party members: two on the boardwalk trade places; one on and one off trade spots
  function swapMembers(a, b, names) {
    const sa = lineup.indexOf(a), sb = lineup.indexOf(b);
    if (sa < 0 && sb < 0) return false;
    if (sa >= 0) lineup[sa] = b;
    if (sb >= 0) lineup[sb] = a;
    saveLineup(names);
    return true;
  }

  let ready = false;
  Art.load().then(() => { ready = true; });
  function loop(t) {
    if (ready) {
      g.setTransform(K, 0, 0, K, 0, 0);
      const k = fadeStart ? Math.min(1, (t - fadeStart) / 4000) : 1;
      if (k < 1) drawSky(prevPhase, 1);
      drawSky(curPhase, k);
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
    const names = s.party.map((a) => a.name);
    loadLineup(names);
    const rotating = s.party.length > FIELD;
    $('#partyCount').textContent = s.party.length ? s.party.length : '';
    const cards = $('#partyCards');
    cards.innerHTML = '';
    if (!s.party.length) {
      cards.innerHTML = '<div class="empty">Henry walks alone for now. Agents join the party here as you recruit them.</div>';
    }
    s.party.forEach((a, i) => {
      const el = document.createElement('div');
      el.className = 'card';
      const key = Art.robotFor(a.cls, i);
      const pic = Art.sheet(key).portrait;
      const big = document.createElement(pic ? 'img' : 'canvas');
      if (pic) { big.src = pic; big.alt = ''; big.className = 'portrait'; }
      else Art.load().then(() => {
        const sh = Art.sheet(key);
        if (!sh.img) return;
        big.width = sh.fw; big.height = sh.fh;
        big.getContext('2d').drawImage(sh.img, 0, 0, sh.img.width / 4, sh.img.height, 0, 0, sh.fw, sh.fh);
      });
      el.appendChild(big);
      const info = document.createElement('div');
      info.innerHTML = `<div class="cn">${esc(a.name)}</div><div class="cj">${esc(a.job)}</div>
        <div class="cs">${esc(a.scope)}</div>
        <div class="cm">${esc(a.metric)}${a.stat ? `: <em>${esc(a.stat)}</em>` : ''}</div>
        ${a.workflows ? `<div class="cs">Runs ${a.workflows} workflow${a.workflows === 1 ? '' : 's'} solo</div>` : ''}`;
      el.appendChild(info);
      if (rotating) {
        el.classList.add('rot');
        el.tabIndex = 0;
        el.setAttribute('role', 'button');
        const tag = document.createElement('div');
        tag.className = 'ctag';
        el.appendChild(tag);
        const cur = document.createElement('img');
        cur.src = '/img/finger.png'; cur.alt = ''; cur.className = 'finger';
        el.appendChild(cur);
        el.addEventListener('pointerenter', () => point(i));
        el.addEventListener('focus', () => point(i));
        el.addEventListener('click', () => pick(i));
        el.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(i); }
          else if (ev.key === 'Escape') { picked = null; Sound.sfx('blip'); markCards(); }
          else if (['ArrowRight', 'ArrowDown'].includes(ev.key)) { ev.preventDefault(); cards.children[(i + 1) % n]?.focus(); }
          else if (['ArrowLeft', 'ArrowUp'].includes(ev.key)) { ev.preventDefault(); cards.children[(i - 1 + n) % n]?.focus(); }
        });
      }
      cards.appendChild(el);
    });
    const n = s.party.length;
    let picked = null, pointed = null;
    function point(i) {
      if (pointed === i) return;
      pointed = i; Sound.sfx('blip'); markCards();
    }
    function pick(i) {
      pointed = i;
      if (picked === null) { picked = i; Sound.sfx('select'); }
      else if (picked === i) { picked = null; Sound.sfx('blip'); }
      else { swapMembers(picked, i, names) ? Sound.sfx('swap') : Sound.sfx('blip'); picked = null; }
      markCards();
    }
    function markCards() {
      if (!rotating) return;
      cards.classList.add('rotating');
      [...cards.children].forEach((el, i) => {
        const on = lineup.includes(i);
        el.classList.toggle('on', on);
        el.classList.toggle('pointed', pointed === i);
        el.classList.toggle('picked', picked === i);
        el.querySelector('.ctag').textContent = picked === i ? 'Swap with…' : on ? 'On the boardwalk' : 'In reserve';
      });
      $('#partyHint').textContent = picked === null ? 'Pick a party member, then pick who to swap them with.' : `Now pick who swaps with ${names[picked]}.`;
    }
    markCards();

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
