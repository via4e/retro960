// Asset loading and background textures for Juja Snake 960
import {
  TILE, COLS, ROWS, FIELD_W, FIELD_H, SIDEBAR_W, mulberry32,
} from './config.js';

const ASSET_IMG = {
  head: './assets/img/snake-head.png',
  body: './assets/img/snake-body.png',
  tail: './assets/img/snake-tail.png',
  cherry: './assets/img/food.png',
  tomato: './assets/img/tomato.png',
  header: './assets/img/header.png',
  forest: './assets/img/forest.png',
};

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load asset: ' + src));
    img.src = src;
  });
}

let spriteStore = null;
let bgStore = null;

// Load every reference asset shipped in public/assets/img.
export async function loadAssets() {
  const entries = await Promise.all(
    Object.entries(ASSET_IMG).map(async ([key, src]) => [key, await loadImage(src)]),
  );
  const im = Object.fromEntries(entries);
  spriteStore = {
    head: { right: im.head, down: im.head, left: im.head, up: im.head },
    body: im.body,
    tail: im.tail,
    cherry: [im.cherry],
    tomato: [im.tomato],
    header: im.header,
    forest: im.forest,
  };
  bgStore = null;
  return spriteStore;
}

export function getSprites() {
  if (!spriteStore) throw new Error('Assets not loaded yet');
  return spriteStore;
}

function tileImage(ctx, img, w, h) {
  for (let y = 0; y < h; y += img.height) {
    for (let x = 0; x < w; x += img.width) {
      ctx.drawImage(img, x, y);
    }
  }
}

function makeFieldBg() {
  const cv = document.createElement('canvas');
  cv.width = FIELD_W;
  cv.height = FIELD_H;
  const ctx = cv.getContext('2d');

  // forest.png texture, darkened into a deep underground green
  tileImage(ctx, spriteStore.forest, FIELD_W, FIELD_H);
  ctx.fillStyle = 'rgba(3, 16, 9, 0.86)';
  ctx.fillRect(0, 0, FIELD_W, FIELD_H);

  // subtle checkerboard
  ctx.fillStyle = 'rgba(5, 24, 12, 0.5)';
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if ((x + y) % 2 === 0) ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
    }
  }

  // faint tile grid
  ctx.fillStyle = 'rgba(6, 28, 14, 0.6)';
  for (let x = 0; x <= FIELD_W; x += TILE) ctx.fillRect(x, 0, 1, FIELD_H);
  for (let y = 0; y <= FIELD_H; y += TILE) ctx.fillRect(0, y, FIELD_W, 1);

  const rng = mulberry32(2024);
  const specks = ['#072312', '#031008', '#09301a', '#05200f', '#0a3a1f'];
  for (let i = 0; i < 420; i++) {
    const x = (rng() * FIELD_W) | 0;
    const y = (rng() * FIELD_H) | 0;
    ctx.fillStyle = specks[(rng() * specks.length) | 0];
    if (rng() > 0.75) ctx.fillRect(x, y, 2, 1);
    else ctx.fillRect(x, y, 1, 1);
  }

  // little grass tufts
  for (let i = 0; i < 70; i++) {
    const x = 2 + ((rng() * (FIELD_W - 6)) | 0);
    const y = 4 + ((rng() * (FIELD_H - 8)) | 0);
    ctx.fillStyle = rng() > 0.5 ? '#0b3a1f' : '#0d4726';
    ctx.fillRect(x, y, 1, 2);
    ctx.fillRect(x + 1, y + 1, 1, 1);
    if (rng() > 0.5) ctx.fillRect(x - 1, y + 1, 1, 1);
  }

  // inner border
  ctx.fillStyle = '#0b3a1e';
  ctx.fillRect(0, 0, FIELD_W, 2);
  ctx.fillRect(0, FIELD_H - 2, FIELD_W, 2);
  ctx.fillRect(0, 0, 2, FIELD_H);
  ctx.fillRect(FIELD_W - 2, 0, 2, FIELD_H);

  return cv;
}

function makeSidebarBg() {
  const cv = document.createElement('canvas');
  cv.width = SIDEBAR_W;
  cv.height = FIELD_H;
  const ctx = cv.getContext('2d');

  tileImage(ctx, spriteStore.forest, SIDEBAR_W, FIELD_H);
  ctx.fillStyle = 'rgba(2, 10, 5, 0.91)';
  ctx.fillRect(0, 0, SIDEBAR_W, FIELD_H);

  // CRT scanlines
  ctx.fillStyle = 'rgba(0,204,102,0.035)';
  for (let y = 0; y < FIELD_H; y += 4) ctx.fillRect(0, y, SIDEBAR_W, 1);

  const rng = mulberry32(777);
  const specks = ['#062012', '#04160c', '#072716', '#031008'];
  for (let i = 0; i < 200; i++) {
    const x = (rng() * SIDEBAR_W) | 0;
    const y = (rng() * FIELD_H) | 0;
    ctx.fillStyle = specks[(rng() * specks.length) | 0];
    ctx.fillRect(x, y, rng() > 0.7 ? 2 : 1, 1);
  }

  // divider from the playfield
  ctx.fillStyle = '#00cc66';
  ctx.fillRect(0, 0, 1, FIELD_H);
  ctx.fillStyle = '#0b3a1e';
  ctx.fillRect(1, 0, 2, FIELD_H);
  ctx.fillStyle = '#000000';
  ctx.fillRect(3, 0, 2, FIELD_H);

  return cv;
}

export function getBackgrounds() {
  if (bgStore) return bgStore;
  if (!spriteStore) throw new Error('Assets not loaded yet');
  bgStore = {
    field: makeFieldBg(),
    side: makeSidebarBg(),
  };
  return bgStore;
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
