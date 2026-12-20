// Global constants and helpers for Juja Snake 960
export const W = 960;
export const H = 540;
export const HUD_H = 60;

// Playfield: the classic 40x30 snake board on 16x16 pixel tiles.
export const TILE = 16;
export const COLS = 40;
export const ROWS = 30;
export const FIELD_X = 0;
export const FIELD_Y = HUD_H;
export const FIELD_W = COLS * TILE; // 640
export const FIELD_H = ROWS * TILE; // 480
export const SIDEBAR_X = FIELD_W; // 640
export const SIDEBAR_W = W - FIELD_W; // 320

// 80s arcade palette: dark forest greens, bright snake greens, gold and red.
export const C = {
  black: '#000000',
  bg: '#000000',
  hud: '#000000',
  hudLine: '#00cc66',

  green: '#00cc44',
  greenLight: '#5cff7a',
  greenPale: '#b8ffc4',
  greenDark: '#007a2a',
  greenDeep: '#003d15',
  forest: '#0b3a1e',

  gold: '#ffcc00',
  goldLight: '#ffe680',
  goldDark: '#a66a00',

  orange: '#ff8800',
  orangeLight: '#ffb347',
  orangePale: '#ffe0a8',
  orangeDark: '#7a4300',
  orangeDeep: '#3d2100',

  red: '#e02020',
  redLight: '#ff5a4a',
  redDark: '#6e0000',

  cyan: '#00cccc',
  cyanLight: '#66ffff',
  blue: '#2266dd',
  purple: '#aa44cc',
  purpleLight: '#dd88ff',

  white: '#f8f8e8',
  grey: '#88a088',
  dim: '#3a5a44',
  dark: '#102418',
  fieldBg: '#04140a',
};

export const DIR_VEC = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export const OPPOSITE = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

export const SCORE_FOOD_PER_LEVEL = 10;
export const GROW_PER_FOOD = 5;
export const LEVEL_BONUS_PER_LEVEL = 200;

// Original level table: 400ms -> 320ms, 3 -> 11 foods. Beyond level 5 the
// game keeps getting slightly faster and asks for more food.
const LEVEL_TABLE = [
  { speedMs: 400, foods: 3 },
  { speedMs: 380, foods: 5 },
  { speedMs: 360, foods: 7 },
  { speedMs: 340, foods: 9 },
  { speedMs: 320, foods: 11 },
];

export function levelConfig(level) {
  if (level <= LEVEL_TABLE.length) {
    const base = LEVEL_TABLE[Math.max(0, level - 1)];
    return { speedMs: base.speedMs, foods: base.foods };
  }
  const extra = level - LEVEL_TABLE.length;
  return {
    speedMs: Math.max(150, 320 - extra * 15),
    foods: 11 + extra * 2,
  };
}

export function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

// small deterministic PRNG
export function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function fmtScore(n) {
  const s = Math.max(0, Math.floor(n)).toString();
  return s.padStart(6, '0');
}
