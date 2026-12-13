/* Pixel art for the dashboard. Every sprite is a text map: one character per pixel, '.' is transparent.
   To change any art, edit a map or a palette here. */

const HERO = {"pal": {"a": "#462a20", "b": "#8a7c58", "c": "#c4af7c", "d": "#f7bc86", "e": "#241a1f", "f": "#f7f5ec", "g": "#2d1e1d", "h": "#405d68", "i": "#5c3e2c", "j": "#d7d2c5", "k": "#423d3f", "l": "#2f282c", "m": "#d48556", "n": "#aaa397", "o": "#7a573b", "p": "#eea872"}, "frames": [["........lgoi.........", "......eeoagieg.......", "....keogaooeaig.f....", "...geaogageeiigag....", "...egieegepmeegoa....", "....eeemdpdddmeaok...", "....eemddddddmegeg...", "...eogmddddddmeoe....", "...eogdggddggbgia....", "....ggpjemdgjagae....", "....mgdfeddifdgdg....", "....bmdddpddddmcf....", "....jgdddggdddgg.....", ".....gmmiagiamg......", "......eiddpdpg.......", ".......eddddgg.......", ".....bkeegiggel......", "....kklipmmmmeeen....", "...elkkeeddiklkele...", ".eekkkklkllkekkklke..", ".eeklkkkleeekkleele..", "ekekeekkkkkkkeeekele.", "ekkleekkkkkkleeekkke.", "jeeleekkkkkkeeeelkee.", "..emmeekkleeeeeemme..", ".fpdmeekeeelkeeempe..", ".edpgfeeeekkleenmpde.", ".eddefeekkkkeeefedde.", ".edmefeekkkleeefedde.", ".edmeeekkeeeklefedde.", ".ddlfeeeklleeeeefpde.", "edddeeeekkklleeegdddl", "eddpibccbibibcbedpddg", ".edmibcccbcbcccemmde.", ".gmmeoccoooobcceemg..", "..eglccccbebcccbeeg..", "....gccccbebcccbe....", "...gbcccbbgbcccbbg...", "...gbccbbbgbbcccbg...", "...gcccbbg.gbbcccg...", "...fgccbbg.gbcccg....", "....gggggg.ggggg.....", "....gpdmg...gmdg.....", "....gmdmg...gpdm.....", "...hmddme..eapdme....", "...kbddme..nmpdme....", "...hhffje...hffjl....", "...nhhhhb...khhhl....", "....jffe....efffe....", "...eeefe....effee....", "..eefffee...ejeffe...", "..njfbfne...ejnnnnl..", ".effbnfje...efjjfffe.", "ejfnffjle...gljfnfnje", "ebfffee......eeefffbe", ".eeee...........eeee."], ["........lgoi.........", "......eeoagieg.......", "....keogaooeaig.f....", "...geaogageeiigag....", "...egieegepmeegoa....", "....eeemdpdddmeaok...", "....eemddddddmegeg...", "...eogmddddddmeoe....", "...eogdggddggbgia....", "....ggpjemdgjagae....", "....mgdfeddifdgdg....", "....bmdddpddddmcf....", "....jgdddggdddgg.....", ".....gmmiagiamg......", "......eiddpdpg.......", ".......eddddgg.......", ".....bkeegiggel......", "....kklipmmmmeeen....", "...elkkeeddiklkele...", ".eekkkklkllkekkklke..", ".eeklkkkleeekkleele..", "ekekeekkkkkkkeeekele.", "ekkleekkkkkkleeekkke.", "jeeleekkkkkkeeeelkee.", "..emmeekkleeeeeemme..", ".fpdmeekeeelkeeempe..", ".edpgfeeeekkleenmpde.", ".eddefeekkkkeeefedde.", ".edmefeekkkleeefedde.", ".edmeeekkeeeklefedde.", ".ddlfeeeklleeeeefpde.", "edddeeeekkklleeegdddl", "eddpibccbibibcbedpddg", ".edmibcccbcbcccemmde.", ".gmmeoccoooobcceemg..", "..eglccccbebcccbeeg..", "....gccccbebcccbe....", "...gbcccbbgbcccbbg...", "...gbccbbbgbbcccbg...", "...gcccbbg.gbbcccg...", "...fgccbbg.gbcccg....", "....gggggg.ggggg.....", "....gpdmg...gmdg.....", "....gmdmg...gpdm.....", "...hmddme..eapdme....", "...kbddme..nmpdme....", "....jffe....hffjl....", "...eeefe....khhhl....", "..eefffee...efffe....", "..njfbfne...effee....", ".effbnfje...ejeffe...", "ejfnffjle...ejnnnnl..", "ebfffee.....efjjfffe.", ".eeee.......gljfnfnje", ".............eeefffbe", "................eeee."], ["........lgoi.........", "......eeoagieg.......", "....keogaooeaig.f....", "...geaogageeiigag....", "...egieegepmeegoa....", "....eeemdpdddmeaok...", "....eemddddddmegeg...", "...eogmddddddmeoe....", "...eogdggddggbgia....", "....ggpjemdgjagae....", "....mgdfeddifdgdg....", "....bmdddpddddmcf....", "....jgdddggdddgg.....", ".....gmmiagiamg......", "......eiddpdpg.......", ".......eddddgg.......", ".....bkeegiggel......", "....kklipmmmmeeen....", "...elkkeeddiklkele...", ".eekkkklkllkekkklke..", ".eeklkkkleeekkleele..", "ekekeekkkkkkkeeekele.", "ekkleekkkkkkleeekkke.", "jeeleekkkkkkeeeelkee.", "..emmeekkleeeeeemme..", ".fpdmeekeeelkeeempe..", ".edpgfeeeekkleenmpde.", ".eddefeekkkkeeefedde.", ".edmefeekkkleeefedde.", ".edmeeekkeeeklefedde.", ".ddlfeeeklleeeeefpde.", "edddeeeekkklleeegdddl", "eddpibccbibibcbedpddg", ".edmibcccbcbcccemmde.", ".gmmeoccoooobcceemg..", "..eglccccbebcccbeeg..", "....gccccbebcccbe....", "...gbcccbbgbcccbbg...", "...gbccbbbgbbcccbg...", "...gcccbbg.gbbcccg...", "...fgccbbg.gbcccg....", "....gggggg.ggggg.....", "....gpdmg...gmdg.....", "....gmdmg...gpdm.....", "...hmddme..eapdme....", "...kbddme..nmpdme....", "...hhffje...hffjl....", "...nhhhhb...khhhl....", "....jffe....efffe....", "...eeefe....effee....", "..eefffee...ejeffe...", "..njfbfne...ejnnnnl..", ".effbnfje...efjjfffe.", "ejfnffjle...gljfnfnje", "ebfffee......eeefffbe", ".eeee...........eeee."], ["........lgoi.........", "......eeoagieg.......", "....keogaooeaig.f....", "...geaogageeiigag....", "...egieegepmeegoa....", "....eeemdpdddmeaok...", "....eemddddddmegeg...", "...eogmddddddmeoe....", "...eogdggddggbgia....", "....ggpjemdgjagae....", "....mgdfeddifdgdg....", "....bmdddpddddmcf....", "....jgdddggdddgg.....", ".....gmmiagiamg......", "......eiddpdpg.......", ".......eddddgg.......", ".....bkeegiggel......", "....kklipmmmmeeen....", "...elkkeeddiklkele...", ".eekkkklkllkekkklke..", ".eeklkkkleeekkleele..", "ekekeekkkkkkkeeekele.", "ekkleekkkkkkleeekkke.", "jeeleekkkkkkeeeelkee.", "..emmeekkleeeeeemme..", ".fpdmeekeeelkeeempe..", ".edpgfeeeekkleenmpde.", ".eddefeekkkkeeefedde.", ".edmefeekkkleeefedde.", ".edmeeekkeeeklefedde.", ".ddlfeeeklleeeeefpde.", "edddeeeekkklleeegdddl", "eddpibccbibibcbedpddg", ".edmibcccbcbcccemmde.", ".gmmeoccoooobcceemg..", "..eglccccbebcccbeeg..", "....gccccbebcccbe....", "...gbcccbbgbcccbbg...", "...gbccbbbgbbcccbg...", "...gcccbbg.gbbcccg...", "...fgccbbg.gbcccg....", "....gggggg.ggggg.....", "....gpdmg...gmdg.....", "....gmdmg...gpdm.....", "...hmddme..eapdme....", "...kbddme..nmpdme....", "...hhffje...efffe....", "...nhhhhb...effee....", "....jffe....ejeffe...", "...eeefe....ejnnnnl..", "..eefffee...efjjfffe.", "..njfbfne...gljfnfnje", ".effbnfje....eeefffbe", "ejfnffjle.......eeee.", "ebfffee..............", ".eeee................"]]};

/* ---------- party members: one body, eight classes ---------- */
const BODY = [
  '................',
  '................',
  '................',
  '....oooooooo....',
  '...ohhhhhhhho...',
  '...ohhhhhhhho...',
  '...ohsssssssho..'.slice(0, 16),
  '...osesssseso...',
  '...osssssssso...',
  '....osssSsso....',
  '.....oSSSSo.....',
  '....ottrrtto....',
  '...otttrrttto...',
  '..ostttrrtttso..',
  '..ostttrrtttso..',
  '..oTtttrrtttTo..',
  '..osTttrrttTso..',
  '...oTTTxxTTTo...',
  '...oppppppppo...',
  '...opppoopppo...',
  '...oppo..oppo...',
  '...oppo..oppo...',
  '...obbo..obbo...',
  '..obbbo..obbbo..',
  '..oooo....oooo..',
];
BODY[6] = '...ohssssssho...';

// row index -> replacement row, per class
const HATS = {
  knight: { 2: '.......rr.......', 3: '....oooooooo....', 4: '...ommmmmmmmo...', 5: '...ommmmmmmmo...', 6: '...omssssssmo...' },
  mage: { 0: '.......oo.......', 1: '......occo......', 2: '.....occcco.....', 3: '....occcccco....', 4: '..oooooooooooo..' },
  scout: { 3: '....oooooooo....', 4: '...occcccccco...', 5: '..occcccccccco..', 6: '..occsssssscco..' },
  scribe: { 2: '.....oooooo.....', 3: '....occcccco....', 4: '...occcccccco...' },
  merchant: { 1: '.....oooooo.....', 2: '....occcccco....', 3: '....occcccco....', 4: '.oooooooooooooo.' },
  bard: { 1: '...........r....', 2: '..........or....', 3: '....ooooooocro..', 4: '...occcccccco...' },
  healer: { 3: '....oooooooo....', 4: '...owwwrrwwwo...', 5: '...owwwwwwwwo...', 6: '...owssssssw o..'.replace(' ', 'o').slice(0, 16) },
  tinker: { 6: '...ogGgoogGgo...' },
};
HATS.healer[6] = '...owsssssswo...';

const CLASS_PAL = {
  knight:   { t: '#3a5cc8', T: '#243c8a', r: '#e8c050', p: '#5a5a70', b: '#3a2a20', x: '#e8c050', h: '#6a4020', m: '#c8d0e0', s: '#f0c090', S: '#d09060' },
  mage:     { t: '#7040b8', T: '#4a2a80', r: '#f0d060', p: '#3a2a60', b: '#2a1a30', x: '#f0d060', h: '#e8e8f0', c: '#4a2a90', s: '#e8b088', S: '#c08060' },
  scout:    { t: '#3a8a4a', T: '#286234', r: '#a07040', p: '#6a5030', b: '#4a3020', x: '#a07040', h: '#c06030', c: '#2a6a38', s: '#d89a6a', S: '#b07448' },
  scribe:   { t: '#4a6aa8', T: '#344c80', r: '#e8e0c8', p: '#3a3a4a', b: '#2a2028', x: '#e8e0c8', h: '#2a2028', c: '#8a2a3a', s: '#a06a48', S: '#7a4c30' },
  merchant: { t: '#c07830', T: '#8a5220', r: '#f0d070', p: '#5a3a20', b: '#3a2414', x: '#f0d070', h: '#3a2414', c: '#6a4020', s: '#f0c8a0', S: '#c89a70' },
  bard:     { t: '#c03a4a', T: '#882834', r: '#f0d060', p: '#2a4a6a', b: '#3a2a20', x: '#f0d060', h: '#f0c050', c: '#2a8a7a', s: '#f0c090', S: '#d09060' },
  healer:   { t: '#e8e8f0', T: '#b0b0c8', r: '#d83a3a', p: '#b0b0c8', b: '#6a5a50', x: '#d83a3a', h: '#8a5a30', w: '#f8f8ff', s: '#c88a60', S: '#a06a44' },
  tinker:   { t: '#8a6a3a', T: '#644a28', r: '#c8c8d0', p: '#4a4a58', b: '#2a2a30', x: '#c8c8d0', h: '#d84a20', g: '#3a3a40', G: '#7ad0f0', s: '#f0c090', S: '#d09060' },
};
const COMMON = { o: '#1c1420', e: '#1c1420' };

function classMap(cls) {
  const rows = BODY.slice();
  const hat = HATS[cls] || {};
  for (const k in hat) rows[k] = hat[k];
  return rows;
}

// Lift one leg for the marching animation: shift that leg's pixels up a row
function liftLeg(rows, fromCol, toCol, fromRow) {
  const out = rows.map((r) => r.split(''));
  for (let y = fromRow; y < out.length; y++) {
    for (let x = fromCol; x <= toCol; x++) {
      out[y][x] = y + 1 < rows.length ? rows[y + 1][x] : '.';
    }
  }
  return out.map((r) => r.join(''));
}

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

/* ---------- rendering ---------- */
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

const cache = {};
const Art = {
  heroFrames() {
    return cache.hero || (cache.hero = HERO.frames.map((f) => drawMap(f, HERO.pal)));
  },
  heroSize() { return { w: HERO.frames[0][0].length, h: HERO.frames[0].length }; },
  partyFrames(cls) {
    const key = 'p:' + cls;
    if (cache[key]) return cache[key];
    const pal = { ...COMMON, ...(CLASS_PAL[cls] || CLASS_PAL.knight) };
    const base = classMap(cls);
    const left = liftLeg(base, 3, 6, 20);
    const right = liftLeg(base, 9, 12, 20);
    return (cache[key] = [base, left, base, right].map((f) => drawMap(f, pal)));
  },
  icon(name, scale = 1) {
    let rows = ICONS[name], pal = { ...ICON_PAL };
    const v = ICON_VARIANTS[name];
    if (v) { if (v.base) rows = ICONS[v.base]; Object.assign(pal, v); }
    if (!rows) rows = ICONS.star;
    return drawMap(rows, pal, scale);
  },
  classes: Object.keys(CLASS_PAL),
};
window.Art = Art;
