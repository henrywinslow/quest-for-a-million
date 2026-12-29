// Game rules: XP values, level curve, secret badges.
// Badge definitions live only on the server, so locked badges never reach the browser.

export const GOAL_CENTS = 100_000_000; // $1,000,000
export const TZ = 'America/Chicago';
export const MAX_LEVEL = 99;

export const XP = {
  journal: 10,
  ship: 50,
  new_customer: 40,
  agent_recruited: 75,
  workflow_automated: 150,
  workflow_30_days: 100,
  idea_retired: 100,
  quarterly_review: 200,
};

// Total XP needed to reach a level. Front-loaded: Lv 10 ≈ 600 XP, Lv 99 ≈ 20,000 XP.
export function xpForLevel(level) {
  if (level <= 1) return 0;
  return Math.round(24 * Math.pow(level - 1, 1.47));
}

export function levelForXp(xp) {
  let lv = 1;
  while (lv < MAX_LEVEL && xp >= xpForLevel(lv + 1)) lv++;
  return lv;
}

export function emptyState() {
  return {
    version: 1,
    hero: { name: 'Henry', title: 'Founder' },
    gold: 0, // revenue, in cents
    xp: 0,
    status: {
      current: 'Gathering supplies. Picking the first business idea.',
      next: 'Model the $1M math and shortlist ideas.',
      goal: '$1,000,000 in revenue during 2027',
    },
    party: [],
    badges: [],
    log: [],
    stats: {
      entries: 0,
      customers: 0,
      ships: 0,
      shipWeeks: [],
      workflows: 0,
      workflows30: 0,
      ideasRetired: 0,
      reviews: 0,
      biggestDay: 0,
    },
    updatedAt: null,
  };
}

// ---------- dates ----------
export function localParts(date = new Date()) {
  const f = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false,
  });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  return { ymd: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) % 24 };
}

// ISO week key like "2027-W05" for a YYYY-MM-DD date
export function weekKey(ymd) {
  const d = new Date(ymd + 'T12:00:00Z');
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day + 3);
  const firstThu = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const wk = 1 + Math.round(((d - firstThu) / 86400000 - 3 + ((firstThu.getUTCDay() + 6) % 7)) / 7);
  return `${d.getUTCFullYear()}-W${String(wk).padStart(2, '0')}`;
}

function weekIndex(key) {
  const [y, w] = key.split('-W').map(Number);
  return y * 53 + w;
}

export function longestShipStreak(weeks) {
  const idx = [...new Set(weeks)].map(weekIndex).sort((a, b) => a - b);
  let best = 0, run = 0, prev = null;
  for (const i of idx) {
    run = prev !== null && i - prev === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = i;
  }
  return best;
}

// ---------- secret badges ----------
// icon names map to pixel icons drawn in public/art.js
const BADGES = [
  { id: 'first-gold', name: 'First Gold', desc: 'Earned your first dollar.', icon: 'coin', test: (s) => s.gold > 0 },
  { id: 'first-customer', name: 'First Customer', desc: 'Someone paid you. A real one.', icon: 'heart', test: (s) => s.stats.customers >= 1 },
  { id: 'gold-1k', name: 'Pocket Money', desc: '$1,000 in revenue.', icon: 'bag', test: (s) => s.gold >= 100_000 },
  { id: 'gold-10k', name: 'Treasure Chest', desc: '$10,000 in revenue.', icon: 'chest', test: (s) => s.gold >= 1_000_000 },
  { id: 'gold-100k', name: 'Dragon Hoard', desc: '$100,000 in revenue.', icon: 'gem', test: (s) => s.gold >= 10_000_000 },
  { id: 'gold-250k', name: 'Quarter Mil', desc: '$250,000 in revenue.', icon: 'gem2', test: (s) => s.gold >= 25_000_000 },
  { id: 'gold-500k', name: 'Halfway There', desc: '$500,000 in revenue.', icon: 'flag', test: (s) => s.gold >= 50_000_000 },
  { id: 'gold-1m', name: 'Millionaire', desc: '$1,000,000. You beat the game.', icon: 'crown', test: (s) => s.gold >= GOAL_CENTS },
  { id: 'big-day', name: 'Big Day', desc: '$1,000+ logged in a single entry.', icon: 'sun', test: (s) => s.stats.biggestDay >= 100_000 },
  { id: 'whale', name: 'Whale Sighting', desc: '$10,000+ logged in a single entry.', icon: 'wave', test: (s) => s.stats.biggestDay >= 1_000_000 },
  { id: 'customers-10', name: 'Regulars', desc: '10 paying customers.', icon: 'people', test: (s) => s.stats.customers >= 10 },
  { id: 'customers-100', name: 'Packed Tavern', desc: '100 paying customers.', icon: 'mug', test: (s) => s.stats.customers >= 100 },
  { id: 'recruited', name: 'Recruited', desc: 'Your first agent joined the party.', icon: 'sword', test: (s) => s.party.length >= 1 },
  { id: 'full-party', name: 'Full Party', desc: 'Four agents in the party.', icon: 'shield', test: (s) => s.party.length >= 4 },
  { id: 'guild-master', name: 'Guild Master', desc: 'Eight agents in the party.', icon: 'castle', test: (s) => s.party.length >= 8 },
  { id: 'hands-free', name: 'Hands Free', desc: 'First workflow running without you.', icon: 'gear', test: (s) => s.stats.workflows >= 1 },
  { id: 'clockwork', name: 'Clockwork', desc: 'Five workflows running without you.', icon: 'gear2', test: (s) => s.stats.workflows >= 5 },
  { id: 'automaton', name: 'Automaton', desc: 'A workflow ran 30 days without you touching it.', icon: 'robot', test: (s) => s.stats.workflows30 >= 1 },
  { id: 'first-ship', name: 'Launch Day', desc: 'Shipped your first thing.', icon: 'ship', test: (s) => s.stats.ships >= 1 },
  { id: 'shipwright', name: 'Shipwright', desc: 'Shipped four weeks in a row.', icon: 'anchor', test: (s) => longestShipStreak(s.stats.shipWeeks) >= 4 },
  { id: 'iron-streak', name: 'Iron Streak', desc: 'Shipped twelve weeks in a row.', icon: 'chain', test: (s) => longestShipStreak(s.stats.shipWeeks) >= 12 },
  { id: 'mercy-kill', name: 'Mercy Kill', desc: 'Retired an idea on schedule. Brave.', icon: 'skull', test: (s) => s.stats.ideasRetired >= 1 },
  { id: 'quarter-boss', name: 'Quarter Boss', desc: 'Finished a quarterly review.', icon: 'scroll', test: (s) => s.stats.reviews >= 1 },
  { id: 'four-seasons', name: 'Four Seasons', desc: 'All four quarterly reviews done.', icon: 'tree', test: (s) => s.stats.reviews >= 4 },
  { id: 'scribe', name: 'Scribe', desc: '10 journal entries.', icon: 'quill', test: (s) => s.stats.entries >= 10 },
  { id: 'chronicler', name: 'Chronicler', desc: '50 journal entries.', icon: 'book', test: (s) => s.stats.entries >= 50 },
  { id: 'level-10', name: 'Getting Warm', desc: 'Reached level 10.', icon: 'star', test: (s) => levelForXp(s.xp) >= 10 },
  { id: 'level-25', name: 'Seasoned', desc: 'Reached level 25.', icon: 'star2', test: (s) => levelForXp(s.xp) >= 25 },
  { id: 'level-50', name: 'Veteran', desc: 'Reached level 50.', icon: 'star3', test: (s) => levelForXp(s.xp) >= 50 },
  { id: 'level-99', name: 'Max Level', desc: 'Level 99. Nothing left to grind.', icon: 'crown2', test: (s) => levelForXp(s.xp) >= 99 },
  { id: 'night-owl', name: 'Night Owl', desc: 'Journaled after midnight.', icon: 'moon', test: (s, c) => c.hour >= 0 && c.hour < 4 },
  { id: 'early-bird', name: 'Early Bird', desc: 'Journaled before 6 AM.', icon: 'bird', test: (s, c) => c.hour >= 4 && c.hour < 6 },
  { id: 'new-year', name: 'Press Start', desc: 'Journaled on January 1, 2027.', icon: 'bang', test: (s, c) => c.ymd === '2027-01-01' },
];

export function checkBadges(state, ctx) {
  const have = new Set(state.badges.map((b) => b.id));
  const fresh = [];
  for (const b of BADGES) {
    if (have.has(b.id)) continue;
    let ok = false;
    try { ok = b.test(state, ctx); } catch { ok = false; }
    if (ok) {
      const earned = { id: b.id, name: b.name, desc: b.desc, icon: b.icon, earned: ctx.ymd };
      state.badges.push(earned);
      fresh.push(earned);
    }
  }
  return fresh;
}

// ---------- applying a confirmed journal entry ----------
// robot sprites in public/img (robot-<name>.png)
// Henry makes art for each agent as it joins (CUSTOM, newest last). The 8 stock robots are only a fallback.
const CUSTOM_CLASSES = ['valkyrie', 'locke', 'robo', 'tia'];
const AGENT_CLASSES = [...CUSTOM_CLASSES, 'steel', 'android', 'rusty', 'red', 'alien', 'golem', 'skeleton', 'screen'];
// Unused custom art goes to the agent it was made for (by name, or Claude's pick), else the next agent who joins; otherwise Claude's pick, then any unused stock robot.
function pickClass(state, wanted, name) {
  const used = new Set(state.party.map((a) => a.cls));
  const fresh = CUSTOM_CLASSES.filter((c) => !used.has(c));
  const byName = fresh.find((c) => slug(name).split('-').includes(c));
  if (byName) return byName;
  if (fresh.includes(wanted)) return wanted;
  if (fresh.length) return fresh[0];
  return AGENT_CLASSES.includes(wanted) && !used.has(wanted) ? wanted : defaultClass(state);
}
function defaultClass(state) {
  const used = new Set(state.party.map((a) => a.cls));
  return CUSTOM_CLASSES.find((c) => !used.has(c)) || AGENT_CLASSES.find((c) => !used.has(c)) || AGENT_CLASSES[0];
}

function slug(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'agent';
}

function findAgent(state, name) {
  const n = String(name || '').toLowerCase().trim();
  return state.party.find((a) => a.name.toLowerCase() === n || a.id === slug(n));
}

// events: the confirmed list from the journal page. Returns a result summary.
export function applyEntry(state, { id, date, summary, events = [], status }, now = new Date()) {
  const ctx = { ...localParts(now) };
  const entryDate = /^\d{4}-\d{2}-\d{2}$/.test(date || '') ? date : ctx.ymd;
  const levelBefore = levelForXp(state.xp);
  let gold = 0;
  let xp = XP.journal;
  const notes = [];

  for (const e of events) {
    switch (e.type) {
      case 'revenue': {
        const cents = Math.round(Number(e.amount || 0) * 100);
        if (!Number.isFinite(cents) || cents === 0) break;
        gold += cents;
        const newCustomers = Math.max(0, Math.floor(Number(e.count || 0)));
        state.stats.customers += newCustomers;
        xp += newCustomers * XP.new_customer;
        break;
      }
      case 'ship':
        state.stats.ships += 1;
        state.stats.shipWeeks.push(weekKey(entryDate));
        xp += XP.ship;
        break;
      case 'agent_recruited': {
        if (!e.name) break;
        if (findAgent(state, e.name)) break;
        state.party.push({
          id: slug(e.name),
          name: String(e.name).slice(0, 24),
          job: String(e.job || 'Adventurer').slice(0, 32),
          cls: pickClass(state, e.cls, e.name),
          scope: String(e.scope || '').slice(0, 120),
          metric: String(e.metric || '').slice(0, 48),
          stat: '',
          workflows: 0,
          joined: entryDate,
        });
        xp += XP.agent_recruited;
        notes.push(`${e.name} joined the party`);
        break;
      }
      case 'agent_stat': {
        const a = findAgent(state, e.name);
        if (a && e.text) a.stat = String(e.text).slice(0, 32);
        break;
      }
      case 'workflow_automated': {
        state.stats.workflows += 1;
        const a = findAgent(state, e.name);
        if (a) a.workflows = (a.workflows || 0) + 1;
        xp += XP.workflow_automated;
        break;
      }
      case 'workflow_30_days':
        state.stats.workflows30 += 1;
        xp += XP.workflow_30_days;
        break;
      case 'idea_retired':
        state.stats.ideasRetired += 1;
        xp += XP.idea_retired;
        break;
      case 'quarterly_review':
        state.stats.reviews += 1;
        xp += XP.quarterly_review;
        break;
      default:
        break;
    }
  }

  state.gold = Math.max(0, state.gold + gold);
  state.stats.biggestDay = Math.max(state.stats.biggestDay, gold);
  state.xp += xp;
  state.stats.entries += 1;
  if (status && typeof status === 'object') {
    if (status.current) state.status.current = String(status.current).slice(0, 200);
    if (status.next) state.status.next = String(status.next).slice(0, 200);
  }

  const levelAfter = levelForXp(state.xp);
  const newBadges = checkBadges(state, { ...ctx, ymd: entryDate });
  state.log.unshift({
    id,
    date: entryDate,
    summary: String(summary || '').slice(0, 280),
    gold,
    xp,
    level: levelAfter > levelBefore ? levelAfter : null,
    badges: newBadges.map((b) => b.name),
  });
  state.updatedAt = now.toISOString();
  return { gold, xp, levelBefore, levelAfter, newBadges, notes };
}

// What the public page gets: the state plus derived numbers.
export function publicView(state) {
  const level = levelForXp(state.xp);
  return {
    hero: state.hero,
    gold: state.gold,
    goal: GOAL_CENTS,
    xp: state.xp,
    level,
    levelXp: xpForLevel(level),
    nextLevelXp: level >= MAX_LEVEL ? null : xpForLevel(level + 1),
    status: state.status,
    party: state.party,
    badges: state.badges,
    log: state.log,
    stats: {
      entries: state.stats.entries,
      customers: state.stats.customers,
      ships: state.stats.ships,
      workflows: state.stats.workflows,
      shipStreak: longestShipStreak(state.stats.shipWeeks),
    },
    updatedAt: state.updatedAt,
  };
}
