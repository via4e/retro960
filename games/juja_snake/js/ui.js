// HUD, sidebar, menus and overlay screens for Juja Snake 960
import {
  W, H, C, HUD_H, SIDEBAR_X, SIDEBAR_W, FIELD_H, fmtScore,
} from './config.js';
import { drawText, textWidth } from './font.js';
import { getSprites, drawSprite } from './sprites.js';

const MENU_ITEMS = [
  { label: 'START GAME', action: 'start' },
  { label: 'INSTRUCTIONS', action: 'instructions' },
  { label: 'SOUND', action: 'sound' },
  { label: 'HIGH SCORES', action: 'scores' },
];

let menuBg = null;

function getMenuBg() {
  if (menuBg) return menuBg;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');

  ctx.fillStyle = C.black;
  ctx.fillRect(0, 0, W, H);

  let seed = 7654321;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const cols = [C.greenDark, C.greenDeep, C.redDark, C.orangeDark, '#0a3a1c'];
  for (let i = 0; i < 420; i++) {
    const x = (rnd() * W) | 0;
    const y = (rnd() * H) | 0;
    ctx.globalAlpha = 0.16 + rnd() * 0.3;
    ctx.fillStyle = cols[(rnd() * cols.length) | 0];
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  // faint CRT scanlines
  ctx.fillStyle = 'rgba(0,204,102,0.035)';
  for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);

  // vignette
  const vg = ctx.createRadialGradient(W / 2, H / 2, 180, W / 2, H / 2, 640);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  menuBg = cv;
  return cv;
}

function shadowText(ctx, text, x, y, scale, color, shadow = '#000000', off = 3, align = 'center') {
  if (shadow) drawText(ctx, text, x + off, y + off, scale, shadow, align);
  drawText(ctx, text, x, y, scale, color, align);
}

function hotspot(game, x, y, w, h, action, index = -1) {
  game.hotspots.push({ x, y, w, h, action, index });
}

function drawScaled(ctx, img, x, y, scale = 2, flip = false) {
  ctx.save();
  if (flip) {
    ctx.translate(Math.round(x + img.width * scale), Math.round(y));
    ctx.scale(-scale, scale);
  } else {
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale, scale);
  }
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

// Draw a big multi-line animated title. Each line is bobbed letter by letter.
function drawTitle(ctx, lines, t) {
  let ci = 0;
  for (const line of lines) {
    const scale = line.scale;
    const total = textWidth(line.text, scale);
    let x = Math.round(line.cx - total / 2);
    for (let i = 0; i < line.text.length; i++) {
      const ch = line.text[i];
      const off = Math.round(Math.sin(t * 2.4 + ci * 0.55) * line.bob);
      const color = line.colors[i % line.colors.length];
      drawText(ctx, ch, x + 4, line.y + off + 4, scale, line.shadow, 'left');
      drawText(ctx, ch, x, line.y + off, scale, color, 'left');
      x += textWidth(ch, scale) + 2 * scale;
      ci++;
    }
  }
}

const LEGEND = [
  { label: 'SNAKE', key: 'head' },
  { label: 'CHERRY', key: 'cherry' },
  { label: 'TOMATO', key: 'tomato' },
  { label: 'LONGER', key: 'body' },
];

function legendFrame(spr, key, t, idx) {
  if (key === 'head') return spr.head.right;
  if (key === 'body') return spr.body;
  const frames = spr[key];
  return frames[Math.floor(t * 3 + idx) % frames.length];
}

export function drawMenu(ctx, game) {
  ctx.drawImage(getMenuBg(), 0, 0);
  const t = game.time;
  const spr = getSprites();

  // Reference header artwork stretched across the full width.
  const hdr = spr.header;
  const hh = Math.round(hdr.height * (W / hdr.width));
  ctx.drawImage(hdr, 0, 0, hdr.width, hdr.height, 0, 0, W, hh);

  drawText(ctx, 'RETRO ARCADE REMAKE', W / 2, hh + 8, 1, C.green, 'center');
  drawText(ctx, 'HI ' + fmtScore(game.highScore), W - 40, 168, 1, C.gold, 'right');

  for (let i = 0; i < MENU_ITEMS.length; i++) {
    const item = MENU_ITEMS[i];
    const y = 196 + i * 44;
    const selected = game.menuSel === i;
    if (selected) {
      ctx.fillStyle = 'rgba(0,204,102,0.16)';
      ctx.fillRect(W / 2 - 220, y - 7, 440, 38);
      ctx.fillStyle = C.green;
      ctx.fillRect(W / 2 - 220, y - 7, 4, 38);
      if (Math.floor(t * 4) % 2 === 0) {
        drawText(ctx, '>', W / 2 - 190, y, 2, C.gold, 'right');
      }
    }
    shadowText(ctx, item.label, W / 2, y, 2, selected ? C.greenPale : C.gold, C.greenDeep, 2, 'center');
    hotspot(game, W / 2 - 220, y - 8, 440, 40, item.action, i);
  }

  if (Math.floor(t * 2) % 2 === 0) {
    drawText(ctx, 'PRESS ENTER OR TAP TO START', W / 2, 388, 1, C.green, 'center');
  }

  // legend strip
  ctx.fillStyle = C.greenDark;
  ctx.fillRect(46, 410, W - 92, 2);
  ctx.fillStyle = C.gold;
  ctx.fillRect(46, 410, 40, 2);
  ctx.fillRect(W - 86, 410, 40, 2);

  const xs = [195, 385, 575, 765];
  for (let i = 0; i < LEGEND.length; i++) {
    const item = LEGEND[i];
    const img = legendFrame(spr, item.key, t, i);
    const bob = Math.round(Math.sin(t * 2 + i * 0.9) * 2);
    drawScaled(ctx, img, xs[i] - 24, 424 + bob, 3);
    drawText(ctx, item.label, xs[i], 484, 1, C.orangeLight, 'center');
  }

  drawText(ctx, 'A TRIBUTE TO THE CLASSIC NOKIA SNAKE', W / 2, 514, 1, C.grey, 'center');
}

export function drawInstructions(ctx, game) {
  ctx.drawImage(getMenuBg(), 0, 0);
  const spr = getSprites();
  const t = game.time;
  shadowText(ctx, 'HOW TO PLAY', W / 2, 28, 4, C.gold, C.orangeDeep, 3, 'center');
  const lines = [
    ['ARROWS / WASD - MOVE THE SNAKE', C.greenPale],
    ['SPACE / ESC / P - PAUSE', C.greenPale],
    ['ENTER - CONFIRM MENU SELECTION', C.greenPale],
    ['', C.greenPale],
    ['EAT ALL FOOD TO CLEAR THE LEVEL', C.goldLight],
    ['EACH FOOD MAKES THE SNAKE 5 SEGMENTS LONGER', C.goldLight],
    ['THE SNAKE WRAPS AROUND THE FIELD EDGES', C.greenPale],
    ['DO NOT BITE YOURSELF', C.redLight],
    ['LEVELS GET FASTER AND ASK FOR MORE FOOD', C.greenPale],
    ['', C.greenPale],
    ['PRESS ENTER OR ESC TO RETURN', C.green],
  ];
  lines.forEach(([line, col], i) => {
    if (!line) return;
    if (i === lines.length - 1 && Math.floor(t * 2) % 2) return;
    drawText(ctx, line, W / 2, 100 + i * 26, 1, col, 'center');
  });

  // little marching line-up of the cast along the bottom
  const cast = [
    spr.head.right,
    spr.body,
    spr.tail,
    spr.cherry[0],
    spr.tomato[0],
    spr.head.right,
  ];
  for (let i = 0; i < cast.length; i++) {
    const img = cast[i];
    const cx = W / 2 + (i - 2.5) * 104;
    const y = 428 + Math.round(Math.sin(t * 2.2 + i * 0.8) * 2);
    drawScaled(ctx, img, cx - 24, y, 3);
  }
  hotspot(game, 0, 0, W, H, 'back');
}

export function drawSound(ctx, game) {
  ctx.drawImage(getMenuBg(), 0, 0);
  shadowText(ctx, 'SOUND SETTINGS', W / 2, 52, 4, C.gold, C.orangeDeep, 3, 'center');
  // full-screen back target first, so row hotspots take precedence
  hotspot(game, 0, 0, W, H, 'back');
  const rows = [
    { label: 'MUSIC', value: game.settings.music, action: 'music' },
    { label: 'SFX', value: game.settings.sfx, action: 'sfx' },
  ];
  rows.forEach((row, i) => {
    const y = 204 + i * 86;
    const selected = game.soundSel === i;
    if (selected) {
      ctx.fillStyle = 'rgba(0,204,102,0.16)';
      ctx.fillRect(W / 2 - 250, y - 14, 500, 60);
      ctx.fillStyle = C.green;
      ctx.fillRect(W / 2 - 250, y - 14, 4, 60);
      drawText(ctx, '>', W / 2 - 216, y, 3, C.gold, 'right');
    }
    drawText(ctx, row.label, W / 2 - 176, y, 3, selected ? C.greenPale : C.gold, 'left');
    drawText(ctx, row.value ? 'ON' : 'OFF', W / 2 + 176, y, 3,
      row.value ? C.green : C.red, 'right');
    hotspot(game, W / 2 - 250, y - 16, 500, 64, row.action, i);
  });
  drawText(ctx, 'LEFT / RIGHT / ENTER TO TOGGLE', W / 2, 432, 1, C.grey, 'center');
  drawText(ctx, 'PRESS ESC OR TAP TO RETURN', W / 2, 462, 1, C.green, 'center');
}

export function drawScores(ctx, game) {
  ctx.drawImage(getMenuBg(), 0, 0);
  shadowText(ctx, 'HIGH SCORES', W / 2, 46, 4, C.gold, C.orangeDeep, 3, 'center');
  if (!game.scores.length) {
    drawText(ctx, 'NO SCORES YET - GO EAT!', W / 2, 250, 2, C.gold, 'center');
  } else {
    game.scores.forEach((s, i) => {
      const y = 150 + i * 54;
      drawText(ctx, `${i + 1}`, W / 2 - 220, y, 2, C.gold, 'right');
      drawText(ctx, fmtScore(s.score), W / 2 - 170, y, 2, i === 0 ? C.green : C.greenPale, 'left');
      drawText(ctx, `LV ${String(s.level).padStart(2, '0')}`, W / 2 + 110, y, 2, C.orangeLight, 'left');
    });
  }
  if (Math.floor(game.time * 2) % 2 === 0) {
    drawText(ctx, 'PRESS ENTER OR ESC TO RETURN', W / 2, 488, 1, C.green, 'center');
  }
  hotspot(game, 0, 0, W, H, 'back');
}

export function drawHUD(ctx, game) {
  const spr = getSprites();
  ctx.fillStyle = C.hud;
  ctx.fillRect(0, 0, W, HUD_H);
  ctx.fillStyle = C.hudLine;
  ctx.fillRect(0, 0, W, 2);
  ctx.fillStyle = C.greenDeep;
  ctx.fillRect(0, 58, W, 1);
  ctx.fillStyle = C.hudLine;
  ctx.fillRect(0, 59, W, 1);

  // Reference header artwork stretched across the full width of the top bar.
  const hdr = spr.header;
  ctx.drawImage(hdr, 0, 0, hdr.width, hdr.height, 0, 0, W, HUD_H);
}

// Dynamic content on the right-hand sidebar (playfield-adjacent panel).
export function drawSidebar(ctx, game) {
  const spr = getSprites();
  const cx = SIDEBAR_X + SIDEBAR_W / 2;
  const px = SIDEBAR_X + 20;
  const pw = SIDEBAR_W - 40;

  // Scores live on the right-hand side.
  drawText(ctx, 'SCORE', px, 68, 1, C.gold, 'left');
  drawText(ctx, fmtScore(game.score), px, 82, 3, C.greenLight, 'left', C.greenDeep);
  drawText(ctx, 'HIGH', px, 128, 1, C.gold, 'left');
  drawText(ctx, fmtScore(game.highScore), px + pw, 124, 2, C.greenPale, 'right', C.greenDeep);

  // Status panel.
  const py = 160;
  const ph = 310;
  ctx.fillStyle = '#03140a';
  ctx.fillRect(px, py, pw, ph);
  ctx.fillStyle = C.green;
  ctx.fillRect(px, py, pw, 2);
  ctx.fillRect(px, py + ph - 2, pw, 2);
  ctx.fillRect(px, py, 2, ph);
  ctx.fillRect(px + pw - 2, py, 2, ph);
  ctx.fillStyle = C.greenDeep;
  ctx.fillRect(px + 4, py + 4, pw - 8, 1);
  ctx.fillRect(px + 4, py + ph - 5, pw - 8, 1);

  const len = game.snake ? game.snake.cells.length : 0;
  const stats = [
    ['LEVEL', String(game.levelNum).padStart(2, '0'), C.greenPale],
    ['FOOD', String(Math.max(0, game.foodsLeft)).padStart(2, '0'), C.orangeLight],
    ['LENGTH', String(len).padStart(3, '0'), C.greenPale],
  ];
  stats.forEach(([label, value, color], i) => {
    const x = px + 48 + i * 92;
    drawText(ctx, label, x, py + 24, 1, C.gold, 'center');
    drawText(ctx, value, x, py + 40, 2, color, 'center', C.greenDeep);
  });

  ctx.fillStyle = C.greenDeep;
  ctx.fillRect(px + 12, py + 78, pw - 24, 1);

  // Cast line-up using the reference snake and food sprites.
  const t = game.time;
  const bob = (i) => Math.round(Math.sin(t * 2.4 + i * 0.9) * 2);
  const cast = [
    spr.head.right, spr.body, spr.tail, spr.cherry[0], spr.tomato[0],
  ];
  for (let i = 0; i < cast.length; i++) {
    const img = cast[i];
    drawScaled(ctx, img, px + 20 + i * 48, py + 120 + bob(i), 2.4);
  }

  drawScaled(ctx, spr.cherry[0], px + 58, py + 196 + bob(1), 3);
  drawScaled(ctx, spr.tomato[0], px + 162, py + 196 + bob(4), 3);
  drawText(ctx, 'EAT IT ALL', cx, py + 268, 2, C.gold, 'center', C.greenDeep);

  // Controls reminder
  drawText(ctx, 'ARROWS / WASD - MOVE', cx, 486, 1, C.greenLight, 'center');
  drawText(ctx, 'SPACE / ESC - PAUSE', cx, 504, 1, C.grey, 'center');
}

function dim(ctx, alpha = 0.68, color = '0,0,0') {
  ctx.fillStyle = `rgba(${color},${alpha})`;
  ctx.fillRect(0, 0, W, H);
}

function overlayMenu(ctx, game, items, sel, y = 250) {
  items.forEach((item, i) => {
    const iy = y + i * 52;
    const selected = sel === i;
    if (selected) {
      ctx.fillStyle = 'rgba(0,204,102,0.16)';
      ctx.fillRect(W / 2 - 220, iy - 8, 440, 40);
      ctx.fillStyle = C.green;
      ctx.fillRect(W / 2 - 220, iy - 8, 4, 40);
      if (Math.floor(game.time * 4) % 2 === 0) {
        drawText(ctx, '>', W / 2 - 192, iy, 2, C.gold, 'right');
      }
    }
    shadowText(ctx, item.label, W / 2, iy, 2, selected ? C.greenPale : C.gold, C.greenDeep, 2, 'center');
    hotspot(game, W / 2 - 220, iy - 10, 440, 44, item.action, i);
  });
}

export function drawPause(ctx, game) {
  dim(ctx, 0.74);
  shadowText(ctx, 'PAUSED', W / 2, 96, 7, C.gold, C.orangeDeep, 4, 'center');
  overlayMenu(ctx, game, [
    { label: 'RESUME', action: 'resume' },
    { label: 'RESTART LEVEL', action: 'restart' },
    { label: 'MAIN MENU', action: 'menu' },
  ], game.pauseSel, 264);
  drawText(ctx, 'ESC TO RESUME', W / 2, 462, 1, C.grey, 'center');
}

export function drawLevelComplete(ctx, game) {
  dim(ctx, 0.72);
  shadowText(ctx, `LEVEL ${game.levelNum} CLEARED`, W / 2, 104, 4, C.gold, C.orangeDeep, 3, 'center');
  drawText(ctx, `BONUS +${game.lastBonus}`, W / 2, 222, 3, C.greenLight, 'center');
  drawText(ctx, `SCORE ${fmtScore(game.score)}`, W / 2, 288, 2, C.greenPale, 'center');
  if (Math.floor(game.time * 3) % 2 === 0) {
    drawText(ctx, 'GET READY...', W / 2, 354, 2, C.gold, 'center');
  }
  drawText(ctx, 'PRESS ENTER TO CONTINUE', W / 2, 446, 1, C.grey, 'center');
  hotspot(game, 0, 0, W, H, 'next');
}

export function drawGameOver(ctx, game) {
  dim(ctx, 0.76, '30,0,0');
  shadowText(ctx, 'GAME OVER', W / 2, 76, 7, C.red, C.redDark, 5, 'center');
  drawText(ctx, `FINAL SCORE ${fmtScore(game.score)}`, W / 2, 208, 2, C.greenLight, 'center');
  drawText(ctx, `HIGH SCORE ${fmtScore(game.highScore)}`, W / 2, 246, 2, C.goldLight, 'center');
  overlayMenu(ctx, game, [
    { label: 'PLAY AGAIN', action: 'start' },
    { label: 'MAIN MENU', action: 'menu' },
  ], game.overSel, 324);
  drawText(ctx, 'THANKS FOR PLAYING!', W / 2, 478, 1, C.grey, 'center');
}

// convenience for pointer hit-testing
export function hitHotspot(game, x, y) {
  for (let i = game.hotspots.length - 1; i >= 0; i--) {
    const h = game.hotspots[i];
    if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h;
  }
  return null;
}
