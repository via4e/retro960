// Procedural pixel art sprites and tiles, in the classic 1983 CGA palette
import { C, mulberry32 } from './config.js';

// C = classic.png palette. Shading letters are tints/shades of the same inks.
const SP = {
  '.': null,
  K: C.black,
  Y: C.orange,
  D: C.orangeDark,
  O: C.orange,
  R: C.red,
  r: C.redDark,
  G: C.green,
  g: C.greenDark,
  W: C.orangePale,
  C: C.green,
  L: C.orangeLight,
};

// The hero is the original 1983 Digger: a little red-suited digger with an
// orange-outlined helmet and a green blaster. Three-frame walk cycles for each
// facing (left is drawn by mirroring the right frames).
const PLAYER_RIGHT = [
  [
    '................',
    '......YY........',
    '.....YDDY.......',
    '.....Y..Y.......',
    '.....Y..Y.......',
    '.....D..D.......',
    '...RRRRRRR.GGGGG',
    '..RRRRRRRRGGgggg',
    '.rrRRRRRRRGG....',
    'r..rRRRrrRgGGGGG',
    '.DD.rRr..r.ggggg',
    'Y..Y.r.DD.......',
    'D..D..Y..Y......',
    '.DD...D..D......',
    '.......DD.......',
    '................',
  ],
  [
    '................',
    '................',
    '......YY........',
    '.....YDDY.......',
    '.....Y..Y.......',
    '.....D..D...GGG.',
    '...RRRRRRRGGGgg.',
    '..RRRRRRRRGGg...',
    '.RRRRRRrrRGG....',
    'RrrRRRr..rGGG...',
    'r..rRr.DD.ggGGG.',
    '.DD.r.Y..Y..ggg.',
    'Y..Y..D..D......',
    'D..D...DD.......',
    '.DD.............',
    '................',
  ],
  [
    '................',
    '................',
    '................',
    '......YY........',
    '.....YDDY...GG..',
    '.....D..D..GGg..',
    '...RRRRRRRGGg...',
    '..RRRRRRRRGG....',
    '.rrRRRRRRRGG....',
    'r..rRRRrrRGG....',
    '.DD.rRr..rgGG...',
    'Y..Y.r.DD..gGG..',
    'D..D..Y..Y..gg..',
    '.DD...D..D......',
    '.......DD.......',
    '................',
  ],
];

const PLAYER_UP = [
  [
    '....GG.GG.......',
    '....GG.GG.......',
    '....GG.GG.......',
    '....gG.Gg.......',
    '.....ggg........',
    '.DD.rRRRR.......',
    'Y..Y.RRRRDDDY...',
    'D..D.RRRR...YY..',
    '.DD.RRRRR...YD..',
    '....RRRRRDDDD...',
    '....rRRRR.......',
    '..DD.rRRr.......',
    '.Y..Y.Rr........',
    '.D..D.r.........',
    '..DD.r..........',
    '................',
  ],
  [
    '...GG...GG......',
    '...GG...GG......',
    '...GGG.GGG......',
    '...gGGGGGg......',
    '....ggggg.......',
    '..DD.rRRR.......',
    '.Y..Y.RRRDDY....',
    '.D..D.RRR..YY...',
    '..DD.RRRR..YD...',
    '.....RRRRDDD....',
    '....RRRRR.......',
    '.DD.rRRRr.......',
    'Y..Y.RRr........',
    'D..D.Rr.........',
    '.DD.rr..........',
    '................',
  ],
  [
    '................',
    '..GG.....GG.....',
    '..gGG...GGg.....',
    '...gGGGGGg......',
    '....ggggg.......',
    '.DD.rRRRR.......',
    'Y..Y.RRRRDY.....',
    'D..D.RRRR.YY....',
    '.DD.RRRRR.YD....',
    '....RRRRRDD.....',
    '....rRRRR.......',
    '..DD.rRRr.......',
    '.Y..Y.Rr........',
    '.D..D.r.........',
    '..DD.r..........',
    '................',
  ],
];

const PLAYER_DOWN = [
  [
    '..........r.DD..',
    '.........R.Y..Y.',
    '........RR.D..D.',
    '.......RRRR.DD..',
    '.......RRRRR....',
    '...YDDDRRRRR....',
    '..YY...RRRRr.DD.',
    '..DY...RRRR.Y..Y',
    '...DDDDRRRR.D..D',
    '.......rrrrr.DD.',
    '........GGG.....',
    '.......GGgGG....',
    '.......GG.GG....',
    '.......GG.GG....',
    '.......gg.gg....',
    '................',
  ],
  [
    '..........Rr.DD.',
    '.........RR.Y..Y',
    '........RRR.D..D',
    '.......RRRRR.DD.',
    '.......RRRRr....',
    '....YDDRRRR.....',
    '...YY..RRRr.DD..',
    '...DY..RRR.Y..Y.',
    '....DDDRRR.D..D.',
    '.......rrrr.DD..',
    '.......GGgG.....',
    '......GGg.gGG...',
    '......GG...GG...',
    '......GG...GG...',
    '......gg...gg...',
    '................',
  ],
  [
    '..........r.DD..',
    '.........R.Y..Y.',
    '........RR.D..D.',
    '.......RRRR.DD..',
    '.......RRRRR....',
    '.....YDRRRRR....',
    '....YY.RRRRr.DD.',
    '....DY.RRRR.Y..Y',
    '.....DDRRRR.D..D',
    '.......rrrrr.DD.',
    '.......GGGGG....',
    '......GGgggGG...',
    '.....GGg...gGG..',
    '.....gg.....gg..',
    '................',
    '................',
  ],
];

const PLAYER_DEAD = [
  '................',
  '.......YD....YY.',
  '......YY.Y..YYDY',
  '......DYYD..DY.D',
  '..GGG..DD.RR.DD.',
  'GGggGGR..RRRR..r',
  'gg..GGRRRRRRRRr.',
  '..GGGgRRRRRRRr..',
  'GGggg.rrrrrrr...',
  'gg.....D..YD....',
  '........D.Y.....',
  '.......D..YY....',
  '........DYYD....',
  '.........DD.....',
  '................',
  '................',
];

// Original 1983 Nobbin walk cycle (three frames)
const NOBBIN_1 = [
  '................',
  '...OOO....OOO...',
  '..OO..OGGOO..O..',
  '..OO..OGGOO..O..',
  '..OOOOOGGOOOOO..',
  '...OOOGGGGOOO...',
  '....GGG..GGG....',
  '.....GG..GG.....',
  '...RR.G..G.RR...',
  '..RR..G..G..RR..',
  '..RR...GG...RR..',
  '.RRRR.......RR..',
  'RRRRRR......RR..',
  '...........RRRR.',
  '..........RRRRRR',
  '................',
];

const NOBBIN_2 = [
  '................',
  '...OOO....OOO...',
  '..OOOOOGGOOOOO..',
  '..OO..OGGOO..O..',
  '..OO..OGGOO..O..',
  '...OOOGGGGOOO...',
  '....GGGGGGGG....',
  '.....GG..GG.....',
  '...RR.G..G.RR...',
  '..RR..GGGG..RR..',
  '..RR...GG...RR..',
  '..RR........RR..',
  '.RRRR......RRRR.',
  'RRRRRR....RRRRRR',
  '................',
  '................',
];

const NOBBIN_3 = [
  '................',
  '...OOO....OOO...',
  '..OOOOOGGOOOOO..',
  '..O..OOGGO..OO..',
  '..O..OOGGO..OO..',
  '...OOOGGGGOOO...',
  '....GGGGGGGG....',
  '.....GGGGGG.....',
  '...RR.G..G.RR...',
  '..RR..GGGG..RR..',
  '..RR...GG...RR..',
  '..RR.......RRRR.',
  '..RR......RRRRRR',
  '.RRRR...........',
  'RRRRRR..........',
  '................',
];

// Original 1983 Hobbin walk cycle (three frames, facing right; mirrored left)
const HOBBIN_1 = [
  '....G.OOO.G.....',
  '...G.OOOOO.G....',
  '..GG.O..OO.G....',
  '.GGG.O..OO.GG...',
  '.GGGG.OOO.GGGG..',
  '.GGGGG...GGGGGG.',
  '..GGGGGGGRRRRR..',
  '...GGGGGR.......',
  '....GGGGGRRRRR..',
  '.....GGGGGGGG...',
  '.......RR.......',
  '.......RR.......',
  '.......RR.......',
  '......RRRR......',
  '.....RRRRRR.....',
  '................',
];

const HOBBIN_2 = [
  '....G.OOO.G.....',
  '...G.OOOOO.G....',
  '..GG.OO..O.GG...',
  '.GGG.OO..O.GGG..',
  '.GGGG.OOO.GGGGG.',
  '.GGGGG...GGGRRR.',
  '..GGGGGGGRRR....',
  '...GGGGGR.......',
  '....GGGGGRR.....',
  '.....GGGGGGRRR..',
  '.......RR..GGG..',
  '.......RR.......',
  '......RRRR......',
  '.....RRRRRR.....',
  '................',
  '................',
];

const HOBBIN_3 = [
  '....G.OOO.G.....',
  '...G.OO..O.G....',
  '..GG.OO..O.GG...',
  '.GGG.OOOOO.GGG..',
  '.GGGG.OOO.GGGRR.',
  '.GGGGG...GGRR...',
  '..GGGGGGGRR.....',
  '...GGGGGR.......',
  '....GGGGGRR.....',
  '.....GGGGGGRR...',
  '.......RR..GGR..',
  '......RRRR......',
  '.....RRRRRR.....',
  '................',
  '................',
  '................',
];

// Gold money bag / emerald gem / bonus cherries, straight from the 1983 set
const BAG = [
  '................',
  '......OOOO......',
  '.......OO.......',
  '......OOOO......',
  '....OOOOOOOO....',
  '...OOOO..OOOO...',
  '..OO........OO..',
  '.OO..OO..OOOOOO.',
  '.OO..........OO.',
  '.OOOOOO..OO..OO.',
  '.OO..OO..OO..OO.',
  '.OOO........OOO.',
  '..OOOOO..OOOOO..',
  '....OOOOOOOO....',
  '................',
  '................',
];

const EMERALD = [
  '................',
  '................',
  '................',
  '................',
  '......GGGGGGG...',
  '.....GGOGGGGGG..',
  '....GGOGGGGGGGG.',
  '.....GGOGGGG.G..',
  '......GGGGG.G...',
  '.......GGG.G....',
  '........GGG.....',
  '.........G......',
  '................',
  '................',
  '................',
  '................',
];

const BONUS = [
  '........GGG.....',
  '.......GGGGG....',
  '.......GG.GG....',
  '......GG...GG...',
  '......GG....GG..',
  '.....GG...G.GG.G',
  '.....GG....GGGG.',
  '..G.GG.G....GG..',
  '...GGGG....RRR..',
  '...RRR....ROORR.',
  '..ROORR..ROORRRR',
  '.RRORRRR.RRRRRRR',
  '.RRRRRRR..RRRRR.',
  '..RRRRR....RRR..',
  '...RRR..........',
  '................',
];

const BULLET = [
  '................',
  '......gggg......',
  '.....gGGGGg.....',
  '....gGGGGGGg....',
  '....gGGWWGGg....',
  '...gGGWWWWGGg...',
  '...gGGWWWWGGg...',
  '..ggGGWWWWGGgg..',
  '..ggGGWWWWGGgg..',
  '...gGGWWWWGGg...',
  '...gGGWWWWGGg...',
  '....gGGWWGGg....',
  '....gGGGGGGg....',
  '.....gGGGGg.....',
  '......gggg......',
  '................',
];

const HELMET = [
  '..YYYYYY..',
  '.YYYYYYYY.',
  'YYYYYYYYYY',
  'YYYYYYYYYY',
  '.DDDDDDDD.',
  '..DDDDDD..',
];

export function makeSprite(map, pal = SP, scale = 1) {
  const w = map[0].length;
  const h = map.length;
  const cv = document.createElement('canvas');
  cv.width = w * scale;
  cv.height = h * scale;
  const ctx = cv.getContext('2d');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const col = pal[map[y][x]];
      if (col) {
        ctx.fillStyle = col;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }
  return cv;
}

let spriteStore = null;

export function getSprites() {
  if (spriteStore) return spriteStore;
  spriteStore = {
    player: PLAYER_RIGHT.map((f) => makeSprite(f)),
    playerUp: PLAYER_UP.map((f) => makeSprite(f)),
    playerDown: PLAYER_DOWN.map((f) => makeSprite(f)),
    playerDead: makeSprite(PLAYER_DEAD),
    nobbin: [makeSprite(NOBBIN_1), makeSprite(NOBBIN_2), makeSprite(NOBBIN_3)],
    hobbin: [makeSprite(HOBBIN_1), makeSprite(HOBBIN_2), makeSprite(HOBBIN_3)],
    bag: makeSprite(BAG),
    gem: makeSprite(EMERALD),
    bonus: makeSprite(BONUS),
    bullet: makeSprite(BULLET),
    life: makeSprite(HELMET),
  };
  return spriteStore;
}

function makeDirtTile(variant) {
  const cv = document.createElement('canvas');
  cv.width = 16;
  cv.height = 16;
  const ctx = cv.getContext('2d');
  const rng = mulberry32(1337 + variant * 97);
  ctx.fillStyle = '#7a4300';
  ctx.fillRect(0, 0, 16, 16);
  // soft top highlight / bottom shadow, both shades of the classic orange
  ctx.fillStyle = '#94510a';
  ctx.fillRect(0, 0, 16, 1);
  ctx.fillStyle = '#4a2900';
  ctx.fillRect(0, 15, 16, 1);
  // scattered pebbles and clods
  const specks = ['#3d2100', '#4a2900', '#9a5600', '#cc7400', '#5f3400', '#8f4e00'];
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = specks[(rng() * specks.length) | 0];
    const x = 1 + ((rng() * 14) | 0);
    const y = 1 + ((rng() * 14) | 0);
    ctx.fillRect(x, y, 1, 1);
  }
  for (let i = 0; i < 2; i++) {
    const x = 1 + ((rng() * 13) | 0);
    const y = 2 + ((rng() * 12) | 0);
    ctx.fillStyle = i === 0 ? '#9a5600' : '#3d2100';
    ctx.fillRect(x, y, 2, 1);
    ctx.fillRect(x, y + 1, 1, 1);
  }
  if (variant === 3) {
    ctx.fillStyle = '#2a1500';
    ctx.fillRect(6, 6, 3, 2);
  }
  return cv;
}

function makeEmptyTile() {
  const cv = document.createElement('canvas');
  cv.width = 16;
  cv.height = 16;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = C.black;
  ctx.fillRect(0, 0, 16, 16);
  const rng = mulberry32(4242);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = rng() > 0.5 ? '#140a00' : '#1c0e00';
    ctx.fillRect((rng() * 16) | 0, (rng() * 16) | 0, 1, 1);
  }
  return cv;
}

function makeRockTile() {
  const cv = document.createElement('canvas');
  cv.width = 16;
  cv.height = 16;
  const ctx = cv.getContext('2d');
  // Indestructible rock: red masonry bricks under an orange upper rim
  ctx.fillStyle = '#3a0600';
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillStyle = '#240300';
  ctx.fillRect(0, 15, 16, 1);
  ctx.fillStyle = '#cc7400';
  ctx.fillRect(0, 0, 16, 1);
  ctx.fillStyle = '#7a4300';
  ctx.fillRect(0, 1, 16, 1);
  const brick = (x, y, w, h) => {
    ctx.fillStyle = '#cc0000';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#e22a1e';
    ctx.fillRect(x, y, w, 1);
    ctx.fillStyle = '#8a0000';
    ctx.fillRect(x, y + h - 1, w, 1);
  };
  brick(0, 2, 7, 6);
  brick(8, 2, 8, 6);
  brick(0, 9, 3, 6);
  brick(4, 9, 7, 6);
  brick(12, 9, 4, 6);
  return cv;
}

let tileStore = null;

export function getTiles() {
  if (tileStore) return tileStore;
  tileStore = {
    dirt: [makeDirtTile(0), makeDirtTile(1), makeDirtTile(2), makeDirtTile(3)],
    empty: makeEmptyTile(),
    rock: makeRockTile(),
  };
  return tileStore;
}

export function drawSprite(ctx, img, x, y, flip = false) {
  x = Math.round(x);
  y = Math.round(y);
  if (flip) {
    ctx.save();
    ctx.translate(x + img.width, y);
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  } else {
    ctx.drawImage(img, x, y);
  }
}
