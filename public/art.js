/* Art for the dashboard.
   - Henry, the robots and the Austin skylines are Henry's own artwork, in public/img/.
     Each character sheet has 4 marching frames side by side (stand, left leg up, stand, right leg up).
   - Badge icons: if public/img/badges/<icon>.png exists it is used; otherwise a placeholder pixel icon below. */

const SPRITES = {"hero": {"w": 110, "h": 287, "body": [0, 110]}, "robots": {"valkyrie": {"w": 238, "h": 278, "float": true, "portrait": true, "body": [41, 197]}, "locke": {"w": 126, "h": 266, "portrait": true, "body": [0, 124]}, "robo": {"w": 162, "h": 254, "portrait": true, "body": [0, 162]}, "tia": {"w": 145, "h": 259, "portrait": true, "body": [0, 145]}, "steel": {"w": 123, "h": 228}, "android": {"w": 158, "h": 215}, "rusty": {"w": 122, "h": 221}, "red": {"w": 119, "h": 228}, "alien": {"w": 106, "h": 219}, "golem": {"w": 155, "h": 219}, "skeleton": {"w": 112, "h": 220}, "screen": {"w": 122, "h": 225}}};
const ROBOTS = Object.keys(SPRITES.robots);

/* ---------- badge icons (12x12) ---------- */
const ICONS = {
  coin: ['....oooo....', '..ooyyyyoo..', '.oyyYYYYyyo.', '.oyYyyyyYyo.', 'oyyYyoooYyyo', 'oyyYyyyyYyyo', 'oyyYyyyyYyyo', 'oyyYyoooYyyo', '.oyYyyyyYyo.', '.oyyYYYYyyo.', '..ooyyyyoo..', '....oooo....'],
  heart: ['............', '.ooo....ooo.', 'orrro..orrro', 'orwrrooorrro', 'orwrrrrrrrro', 'orrrrrrrrrro', '.orrrrrrrro.', '..orrrrrro..', '...orrrro...', '....orro....', '.....oo.....', '............'],
  bag: ['....oooo....', '...oyyyyo...', '....oyyo....', '...oooooo...', '..obbbbbbo..', '.obbbyybbbo.', '.obbyYbybbo.', '.obbbyybbbo.', '.obbbbyybbo.', '.obbbbbbbbo.', '..oBBBBBBo..', '...oooooo...'],
  chest: ['............', '..oooooooo..', '.obbbbbbbbo.', 'obbBBBBBBbbo', 'oooooooooooo', 'obbbbyybbbbo', 'oyyyyYYyyyyo', 'obbbbyybbbbo', 'obbbbbbbbbbo', 'oBBBBBBBBBBo', 'oooooooooooo', '............'],
  gem: ['............', '...oooooo...', '..oggwggggo.', '.ogwggggGGgo'.slice(0, 12), 'oooooooooooo', '.oggggggGGo.', '..oggggGGo..', '...oggGGo...', '....ogGo....', '.....oo.....', '............', '............'],
  gem2: null,
  flag: ['.o..........', '.oorrrrro...', '.orrwrrrro..', '.orrrrrrrro.', '.orrrrrrro..', '.oorrrrro...', '.o.ooooo....', '.o..........', '.o..........', '.o..........', 'ooo.........', '............'],
  crown: ['............', 'o....oo....o', 'oo..oyyo..oo', 'oyo.oyyo.oyo', 'oyyoyyyyoyyo', 'oyyyyrryyyyo', 'oyyyyrryyyyo', 'oyYyyyyyyYyo', 'oYYYYYYYYYYo', 'oooooooooooo', '............', '............'],
  sun: ['.....oo.....', '..o..yy..o..', '...oyyyyo...', '..oyyyyyyo..', '.oyyywyyyyo.', 'oyyywyyyyyyo', 'oyyyyyyyyyyo', '.oyyyyyyyYo.', '..oyyyyyYo..', '...oyYYYo...', '..o..oo..o..', '............'],
  wave: ['............', '....ooo.....', '...obbbo....', '..obwwbbo...', '..obo.obbo..', '......obbo..', '.oo..obbbo..', 'obboobbbbo.o', 'obbbbbbbbbob', 'oBBBBBBBBBBo', 'oooooooooooo', '............'],
  people: ['............', '..oo....oo..', '.osso..osso.', '.osso..osso.', '..oo....oo..', '.otto..orro.', 'otttto orrro'.replace(' ', 'o'), 'otttto.orrro', 'otttto.orrro', '.o..o...o.o.', '............', '............'],
  mug: ['............', '..wwwwww....', '.owwwwwwo...', '.oyyyyyyooo.', '.oyyyyyyo.o.', '.oyYyyyyo.o.', '.oyYyyyyo.o.', '.oyYyyyyooo.', '.oyyyyyyo...', '.oYYYYYYo...', '.oooooooo...', '............'],
  sword: ['..........oo', '.........owo', '........owo.', '.......owo..', '......owo...', '.....owo....', '.oo.owo.....', '.oyoGo......', '..oyo.......', '.oboyo......', 'obo.oo......', 'oo..........'],
  shield: ['oooooooooooo', 'obbbbyybbbbo', 'obbbbyybbbbo', 'obyyyyyyyybo', 'obyyyyyyyybo', 'obbbbyybbbbo', 'obbbbyybbbbo', '.obbbyybbbo.', '.obbbyybbbo.', '..obbbbbbo..', '...obbbbo...', '....oooo....'],
  castle: ['o.o....o.o..'.slice(0, 12), 'ooo.oo.ooo..', 'owo.oo.owo..', 'owooooooowo.', 'owwwwwwwwwo.', 'owwwoooowwo.', 'owwwobbowwo.', 'owwwobbowwo.', 'owwwobbowwo.', 'oooooooooooo', '............', '............'],
  gear: ['....oooo....', '..o.oggo.o..', '.ogooggoogo.', '..oggggggo..', 'oogggooogggo', 'ogggo..ogggo', 'ogggo..ogggo', 'oogggooogggo', '..oggggggo..', '.ogooggoogo.', '..o.oggo.o..', '....oooo....'],
  gear2: null,
  robot: ['.....oo.....', '.....ro.....', '..oooooooo..', '.oggggggggo.', '.ogGGggGGgo.', '.ogGGggGGgo.', '.oggggggggo.', '.oggoooogo.'.padEnd(12, '.'), '..oooooooo..', '.ogggggggggo'.slice(0, 12), '.og.oggo.go.', '..o.oooo.o..'],
  ship: ['.....o......', '.....owo....', '.....owwo...', '.....owwwo..', '.....owwwwo.', '.....oooooo.', '.....o......', 'oooooooooooo', 'obbbbbbbbbbo', '.obbbbbbbbo.', '..oBBBBBBo..', '............'],
  anchor: ['....oooo....', '....o..o....', '....oooo....', '..oooggooo..', '.....og.....', '.....og.....', 'oo...og...oo', 'ogo..og..ogo', '.ogo.og.ogo.', '..oggggggo..', '...oooooo...', '............'],
  chain: ['............', 'ooo.........', 'ogoo........', 'oo.ogoo.....', '...oo.ogo...', '....ogoo.o..', '.....oo.ogo.', '.......ogoo.', '........oogo', '..........oo', '............', '............'],
  skull: ['...oooooo...', '..owwwwwwo..', '.owwwwwwwwo.', '.owwwwwwwwo.', '.owoowwoowo.', '.owoowwoowo.', '.owwwwwwwwo.', '..owwooowwo.'.slice(0, 12), '..owwwwwwo..', '...owowowo..', '...oooooo...', '............'],
  scroll: ['............', '.oooooooooo.', 'owwwwwwwwwwo', '.owccccccwo.', '.owwwwwwwwo.', '.owccccccwo.', '.owwwwwwwwo.', '.owcccccwwo.', '.owwwwwwwwo.', 'owwwwwwwwwwo', '.oooooooooo.', '............'],
  tree: ['....oooo....', '..oogggGoo..', '.oggggggGGo.', 'ogggwggggGGo', 'oggggggggGGo', '.ogggggggGo.', '..oooggooo..', '....obbo....', '....obbo....', '...obbbbo...', '..oooooooo..', '............'],
  quill: ['.........oo.', '........owwo', '.......owwwo', '......owwwo.', '.....owwwo..', '....owwwo...', '...owwwo....', '...owwo.....', '..ooo.......', '.oo.........', 'oo..........', '............'],
  book: ['............', '.oooooooooo.', 'orrrrrrrrrwo', 'orrryyyrrrwo', 'orrrrrrrrrwo', 'orrryyyrrrwo', 'orrrrrrrrrwo', 'orrrrrrrrrwo', 'oRRRRRRRRRwo', '.ooooooooooo', '............', '............'],
  star: ['.....oo.....', '.....oo.....', '....oyyo....', '....oyyo....', 'oooooyyooooo', '.oyyywyyyyo.', '..oyyyyyyo..', '...oyyyyo...', '..oyyooyyo..', '..oyo..oyo..', '.ooo....ooo.', '............'],
  star2: null,
  star3: null,
  moon: ['....ooo.....', '..ooyyo.....', '.oyyyo......', '.oyyo.......', 'oyyyo.......', 'oyyyo.......', 'oyyyyo......', 'oyyyyyo..oo.', '.oyyyyyoooyo', '.ooyyyyyyyo.', '...ooooooo..', '............'],
  bird: ['............', '......ooo...', '.....obbbo..', '.....obwbooo', '..oooobbbyyo', '.obbbbbbbooo', 'obbbbbbbbo..', '.oBBbbbbbo..', '..oBBbbbo...', '...ooooo....', '.....o.o....', '....oo.oo...'],
  bang: ['....oooo....', '....oyyo....', '....oyyo....', '....oyyo....', '....oyyo....', '....oyyo....', '.....oo.....', '............', '....oooo....', '....oyyo....', '....oooo....', '............'],
};
const ICON_PAL = { o: '#1c1420', y: '#f6c844', Y: '#c08a20', w: '#ffffff', r: '#e04050', R: '#a02838', b: '#a06a38', B: '#6a4422', g: '#9aa4b8', G: '#5a6478', c: '#8a7a60', s: '#f0c090', t: '#4a7ad0' };
const ICON_VARIANTS = {
  gem: { g: '#4ad0f0', G: '#2a80c0', w: '#e0ffff' },
  gem2: { base: 'gem', g: '#e04080', G: '#a02060', w: '#ffe0f0' },
  gear2: { base: 'gear', g: '#f6c844', G: '#c08a20' },
  crown2: { base: 'crown', y: '#e8e8ff', Y: '#9a9ac8', r: '#4ad0f0' },
  star2: { base: 'star', y: '#7ad0f0', w: '#ffffff' },
  star3: { base: 'star', y: '#e070f0', w: '#ffffff' },
  tree: { g: '#4ab858', G: '#2a7a38' },
  robot: { g: '#9aa4b8', G: '#4ad0f0', r: '#e04050' },
  wave: { b: '#4a9ae0', B: '#2a60a8', w: '#e0f4ff' },
  ship: { w: '#ffffff', b: '#a06a38', B: '#6a4422' },
  mug: { w: '#ffffff', y: '#e8a030', Y: '#b07018' },
  bird: { b: '#e06a40', B: '#a04020', y: '#f6c844', w: '#ffffff' },
  castle: { w: '#c8ccd8', b: '#6a4422' },
  people: { s: '#f0c090', t: '#4a7ad0', r: '#e04050' },
};

/* ---------- loading and drawing ---------- */
function loadImage(src) {
  return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}

function drawMap(rows, pal, scale = 1) {
  const h = rows.length, w = Math.max(...rows.map((r) => r.length));
  const c = document.createElement('canvas');
  c.width = w * scale; c.height = h * scale;
  const g = c.getContext('2d');
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const col = pal[row[x]];
      if (!col || row[x] === '.') continue;
      g.fillStyle = col;
      g.fillRect(x * scale, y * scale, scale, scale);
    }
  });
  return c;
}

const sheets = {};
const skies = {};
const Art = {
  robots: ROBOTS,
  load() {
    if (this._p) return this._p;
    this._p = (async () => {
    const jobs = [['hero', 'img/hero.png'], ...ROBOTS.map((r) => [r, `img/robot-${r}.png`])]
      .map(async ([k, src]) => { sheets[k] = await loadImage('/' + src); });
    const sky = ['dawn', 'day', 'dusk', 'night'].map(async (k) => { skies[k] = await loadImage(`/img/austin-${k}.png`); });
    await Promise.all([...jobs, ...sky]);
    })();
    return this._p;
  },
  // { img, fw, fh } where frame i is at x = i * fw
  sheet(key) {
    const meta = key === 'hero' ? SPRITES.hero : SPRITES.robots[key] || SPRITES.robots[ROBOTS[0]];
    const img = sheets[key] || sheets[ROBOTS[0]];
    return { img, fw: meta.w, fh: meta.h, float: !!meta.float, body: meta.body || [0, meta.w], portrait: meta.portrait ? `/img/portrait-${key}.png` : null };
  },
  sky(k) { return skies[k]; },
  robotFor(cls, i) { return ROBOTS.includes(cls) ? cls : ROBOTS[i % ROBOTS.length]; },
  // badge icon element: Henry's PNG if present, else the placeholder pixel icon
  icon(name) {
    const holder = document.createElement('span');
    holder.className = 'icon';
    const img = new Image();
    img.onload = () => { holder.innerHTML = ''; holder.appendChild(img); };
    img.onerror = () => {
      let rows = ICONS[name], pal = { ...ICON_PAL };
      const v = ICON_VARIANTS[name];
      if (v) { if (v.base) rows = ICONS[v.base]; Object.assign(pal, v); }
      holder.innerHTML = '';
      holder.appendChild(drawMap(rows || ICONS.star, pal, 1));
    };
    img.src = `/img/badges/${name}.png`;
    return holder;
  },
};
window.Art = Art;
