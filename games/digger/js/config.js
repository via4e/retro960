// Global constants and helpers for Digger 960
export const W = 960;
export const H = 540;
export const HUD_H = 60;
// The playfield is a chess-like board of square tiles: every game object is
// exactly one tile (16x16) and every move goes from tile centre to tile centre.
export const TILE = 16;
export const COLS = 60;
export const ROWS = 30;
export const FIELD_W = COLS * TILE; // 960
export const FIELD_H = ROWS * TILE; // 480
export const FIELD_Y = HUD_H;

export const T = { EMPTY: 0, DIRT: 1, ROCK: 2 };

// Classic 1983 CGA palette taken from description/classic.png:
// pure black, red #cc0000, orange #cc7400 and green #00cc00.
// The lighter/darker tints below are only shades of those three inks.
export const C = {
  black: '#000000',
  bg: '#000000',
  hud: '#000000',
  hudLine: '#cc7400',

  orange: '#cc7400',
  red: '#cc0000',
  green: '#00cc00',

  orangeLight: '#ffb347',
  orangePale: '#ffe0a8',
  orangeDark: '#7a4300',
  orangeDeep: '#3d2100',
  redLight: '#ff3a2e',
  redDark: '#6e0000',
  greenLight: '#5cff5c',
  greenDark: '#007700',

  // semantic aliases used across the HUD and overlays
  gold: '#cc7400',
  goldDark: '#7a4300',
  goldLight: '#ffb347',
  white: '#ffe0a8',
  grey: '#b06412',
  dim: '#7a4300',
  dark: '#1a0d00',
  cyan: '#00cc00',
  purple: '#7a4300',
  dirt: '#8f5200',
  dirtDark: '#3d2100',
  dirtLight: '#cc7400',
  cave: '#000000',
  rock: '#7a1200',
};

export const SCORE = {
  GOLD: 250,
  GEM: 1000,
  BONUS: 500,
  NOBBIN: 100,
  HOBBIN: 250,
  CRUSH: 500,
};

export const PLAYER_STEP_TIME = 0.11; // seconds to step one whole tile
export const FIRE_CD = 0.34;
export const BULLET_STEP_TIME = 0.035; // seconds per tile
export const BULLET_RANGE = 14; // tiles before the shot fizzles out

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

// rectangle overlap using center-based boxes
export function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function fmtScore(n) {
  const s = Math.max(0, Math.floor(n)).toString();
  return s.padStart(6, '0');
}
