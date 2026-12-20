// All HUD, menus and overlay screens — classic black / red / orange / green
import {
  W, H, C, fmtScore,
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

  // Deep black like the original CGA title screen
  ctx.fillStyle = C.black;
  ctx.fillRect(0, 0, W, H);

  let seed = 1234567;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const cols = [C.orangeDark, C.orangeDeep, C.redDark, C.greenDark, '#5a3000'];
  for (let i = 0; i < 420; i++) {
    const x = (rnd() * W) | 0;
    const y = (rnd() * H) | 0;
    ctx.globalAlpha = 0.16 + rnd() * 0.3;
    ctx.fillStyle = cols[(rnd() * cols.length) | 0];
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  // faint CRT scanlines
  ctx.fillStyle = 'rgba(204,116,0,0.035)';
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
    ctx.scale(-1, 1);
  } else {
    ctx.translate(Math.round(x), Math.round(y));
  }
  ctx.scale(scale, scale);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

// The classic legend strip from description/classic.png:
// NOBBIN  HOBBIN  DIGGER  GOLD  EMERALD  BONUS
const LEGEND = [
  'NOBBIN', 'HOBBIN', 'DIGGER', 'GOLD', 'EMERALD', 'BONUS',
];

function drawLegend(ctx, game, y, iconScale = 3, withLabels = true) {
  const spr = getSprites();
  const t = game.time;
  const cols = [80, 240, 400, 560, 720, 880];
  const bob = (speed, phase) => Math.round(Math.sin(t * speed + phase) * 2);
  const icons = [
    spr.nobbin[Math.floor(t * 6) % spr.nobbin.length],
    spr.hobbin[Math.floor(t * 6 + 1) % spr.hobbin.length],
    spr.player[Math.floor(t * 8) % spr.player.length],
    spr.bag,
    spr.gem,
    spr.bonus,
  ];
  for (let i = 0; i < cols.length; i++) {
    const cx = cols[i];
    const img = icons[i];
    const oy = y + bob(2 + (i % 3) * 0.4, i * 0.9);
    drawScaled(ctx, img, cx - (img.width * iconScale) / 2, oy, iconScale, i === 1);
    if (withLabels) {
      drawText(ctx, LEGEND[i], cx, y + iconScale * 16 + 12, 1, C.red, 'center');
    }
  }
}

export function drawMenu(ctx, game) {
  ctx.drawImage(getMenuBg(), 0, 0);
  const t = game.time;

  drawText(ctx, 'HI ' + fmtScore(game.highScore), W - 16, 14, 1, C.green, 'right');

  // chunky classic title in the reference orange
  const scale = 8;
  const title = 'DIGGER';
  const total = textWidth(title, scale);
  let x = Math.round(W / 2 - total / 2);
  for (let i = 0; i < title.length; i++) {
    const off = Math.round(Math.sin(t * 2.4 + i * 0.55) * 3);
    drawText(ctx, title[i], x + 4, 18 + off + 4, scale, C.orangeDark, 'left');
    drawText(ctx, title[i], x, 18 + off, scale, C.orange, 'left');
    x += textWidth(title[i], scale) + 2 * scale;
  }
  drawText(ctx, 'RETRO ARCADE REMAKE', W / 2, 124, 1, C.green, 'center');

  for (let i = 0; i < MENU_ITEMS.length; i++) {
    const item = MENU_ITEMS[i];
    const y = 158 + i * 46;
    const selected = game.menuSel === i;
    if (selected) {
      ctx.fillStyle = 'rgba(204,116,0,0.18)';
      ctx.fillRect(W / 2 - 220, y - 7, 440, 38);
      ctx.fillStyle = C.orange;
      ctx.fillRect(W / 2 - 220, y - 7, 4, 38);
      if (Math.floor(t * 4) % 2 === 0) {
        drawText(ctx, '>', W / 2 - 190, y, 2, C.green, 'right');
      }
    }
    shadowText(ctx, item.label, W / 2, y, 2, selected ? C.orangeLight : C.red, C.orangeDeep, 2, 'center');
    hotspot(game, W / 2 - 220, y - 8, 440, 40, item.action, i);
  }

  if (Math.floor(t * 2) % 2 === 0) {
    drawText(ctx, 'PRESS ENTER OR TAP TO START', W / 2, 344, 1, C.green, 'center');
  }

  // legend strip
  ctx.fillStyle = C.orangeDark;
  ctx.fillRect(46, 370, W - 92, 2);
  ctx.fillStyle = C.red;
  ctx.fillRect(46, 370, 40, 2);
  ctx.fillRect(W - 86, 370, 40, 2);
  drawLegend(ctx, game, 382, 3, true);

  drawText(ctx, 'A TRIBUTE TO THE 1983 CLASSIC', W / 2, 492, 1, C.grey, 'center');
}

export function drawInstructions(ctx, game) {
  ctx.drawImage(getMenuBg(), 0, 0);
  shadowText(ctx, 'HOW TO PLAY', W / 2, 34, 5, C.orange, C.orangeDark, 3, 'center');
  const lines = [
    ['ARROWS / WASD - MOVE AND DIG', C.orangeLight],
    ['SPACE - SHOOT      ESC / P - PAUSE', C.orangeLight],
    ['', C.orangeLight],
    ['COLLECT EVERY GOLD BAG TO CLEAR THE LEVEL', C.orangeLight],
    ['GRAB EMERALDS (1000) AND BONUS CHERRIES (500)', C.green],
    ['SHOOT A NOBBIN TO TURN IT INTO A FAST HOBBIN', C.orangeLight],
    ['SHOOT A HOBBIN AGAIN TO DESTROY IT', C.orangeLight],
    ['DROP GOLD BAGS ON ENEMIES FOR CHAIN BONUS', C.orangeLight],
    ['', C.orangeLight],
    ['PRESS ENTER OR ESC TO RETURN', C.green],
  ];
  lines.forEach(([line, col], i) => {
    if (!line) return;
    if (i === lines.length - 1 && Math.floor(game.time * 2) % 2) return;
    drawText(ctx, line, W / 2, 126 + i * 28, 1, col, 'center');
  });

  // little marching line-up of the cast along the bottom
  const spr = getSprites();
  const t = game.time;
  const cast = [spr.nobbin, spr.hobbin, spr.player, [spr.bag], [spr.gem], [spr.bonus]];
  for (let i = 0; i < cast.length; i++) {
    const frames = cast[i];
    const img = frames[Math.floor(t * 6 + i) % frames.length];
    const cx = W / 2 + (i - 2.5) * 96;
    const y = 452 + Math.round(Math.sin(t * 2.2 + i * 0.8) * 2);
    drawScaled(ctx, img, cx - 16, y, 2, i === 1);
  }
  hotspot(game, 0, 0, W, H, 'back');
}

export function drawSound(ctx, game) {
  ctx.drawImage(getMenuBg(), 0, 0);
  shadowText(ctx, 'SOUND SETTINGS', W / 2, 52, 4, C.orange, C.orangeDark, 3, 'center');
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
      ctx.fillStyle = 'rgba(204,116,0,0.18)';
      ctx.fillRect(W / 2 - 250, y - 14, 500, 60);
      ctx.fillStyle = C.orange;
      ctx.fillRect(W / 2 - 250, y - 14, 4, 60);
      drawText(ctx, '>', W / 2 - 216, y, 3, C.green, 'right');
    }
    drawText(ctx, row.label, W / 2 - 176, y, 3, selected ? C.orangeLight : C.red, 'left');
    drawText(ctx, row.value ? 'ON' : 'OFF', W / 2 + 176, y, 3,
      row.value ? C.green : C.red, 'right');
    hotspot(game, W / 2 - 250, y - 16, 500, 64, row.action, i);
  });
  drawText(ctx, 'LEFT / RIGHT / ENTER TO TOGGLE', W / 2, 432, 1, C.grey, 'center');
  drawText(ctx, 'PRESS ESC OR TAP TO RETURN', W / 2, 462, 1, C.green, 'center');
}

export function drawScores(ctx, game) {
  ctx.drawImage(getMenuBg(), 0, 0);
  shadowText(ctx, 'HIGH SCORES', W / 2, 46, 4, C.orange, C.orangeDark, 3, 'center');
  if (!game.scores.length) {
    drawText(ctx, 'NO SCORES YET - GO DIG!', W / 2, 250, 2, C.red, 'center');
  } else {
    game.scores.forEach((s, i) => {
      const y = 150 + i * 54;
      drawText(ctx, `${i + 1}`, W / 2 - 220, y, 2, C.red, 'right');
      drawText(ctx, fmtScore(s.score), W / 2 - 170, y, 2, i === 0 ? C.green : C.orangeLight, 'left');
      drawText(ctx, `LV ${String(s.level).padStart(2, '0')}`, W / 2 + 110, y, 2, C.orange, 'left');
    });
  }
  if (Math.floor(game.time * 2) % 2 === 0) {
    drawText(ctx, 'PRESS ENTER OR ESC TO RETURN', W / 2, 488, 1, C.green, 'center');
  }
  hotspot(game, 0, 0, W, H, 'back');
}

export function drawHUD(ctx, game) {
  ctx.fillStyle = C.hud;
  ctx.fillRect(0, 0, W, 60);
  ctx.fillStyle = C.hudLine;
  ctx.fillRect(0, 0, W, 2);
  ctx.fillStyle = C.orangeDark;
  ctx.fillRect(0, 58, W, 1);
  ctx.fillStyle = C.hudLine;
  ctx.fillRect(0, 59, W, 1);

  const label = (text, x) => drawText(ctx, text, x, 5, 1, C.red, 'left');
  label('SCORE', 20);
  label('HIGH', 172);
  label('LEVEL', 330);
  label('LIVES', 430);
  label('GOLD', 600);
  label('GEMS', 724);

  drawText(ctx, fmtScore(game.score), 20, 23, 2, C.orangeLight, 'left');
  drawText(ctx, fmtScore(game.highScore), 172, 23, 2, C.green, 'left');
  drawText(ctx, String(game.levelNum).padStart(2, '0'), 330, 23, 2, C.orangeLight, 'left');

  const spr = getSprites();
  for (let i = 0; i < Math.min(game.lives, 5); i++) {
    drawScaled(ctx, spr.life, 430 + i * 20, 29, 2);
  }
  drawSprite(ctx, spr.bag, 600, 24);
  drawText(ctx, String(game.goldLeft).padStart(2, '0'), 622, 23, 2, C.orangeLight, 'left');
  drawSprite(ctx, spr.gem, 724, 24);
  drawText(ctx, String(game.gems.length).padStart(2, '0'), 746, 23, 2, C.green, 'left');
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
      ctx.fillStyle = 'rgba(204,116,0,0.18)';
      ctx.fillRect(W / 2 - 220, iy - 8, 440, 40);
      ctx.fillStyle = C.orange;
      ctx.fillRect(W / 2 - 220, iy - 8, 4, 40);
      if (Math.floor(game.time * 4) % 2 === 0) {
        drawText(ctx, '>', W / 2 - 192, iy, 2, C.green, 'right');
      }
    }
    shadowText(ctx, item.label, W / 2, iy, 2, selected ? C.orangeLight : C.red, C.orangeDeep, 2, 'center');
    hotspot(game, W / 2 - 220, iy - 10, 440, 44, item.action, i);
  });
}

export function drawPause(ctx, game) {
  dim(ctx, 0.74);
  shadowText(ctx, 'PAUSED', W / 2, 96, 7, C.orange, C.orangeDark, 4, 'center');
  overlayMenu(ctx, game, [
    { label: 'RESUME', action: 'resume' },
    { label: 'RESTART LEVEL', action: 'restart' },
    { label: 'MAIN MENU', action: 'menu' },
  ], game.pauseSel, 264);
  drawText(ctx, 'ESC TO RESUME', W / 2, 462, 1, C.grey, 'center');
}

export function drawLevelComplete(ctx, game) {
  dim(ctx, 0.72);
  shadowText(ctx, `LEVEL ${game.levelNum} CLEARED`, W / 2, 104, 4, C.orange, C.orangeDark, 3, 'center');
  drawText(ctx, `BONUS +${game.lastBonus}`, W / 2, 222, 3, C.orangeLight, 'center');
  drawText(ctx, `SCORE ${fmtScore(game.score)}`, W / 2, 288, 2, C.green, 'center');
  if (Math.floor(game.time * 3) % 2 === 0) {
    drawText(ctx, 'GET READY...', W / 2, 354, 2, C.red, 'center');
  }
  drawText(ctx, 'PRESS ENTER TO CONTINUE', W / 2, 446, 1, C.grey, 'center');
  hotspot(game, 0, 0, W, H, 'next');
}

export function drawGameOver(ctx, game) {
  dim(ctx, 0.76, '30,0,0');
  shadowText(ctx, 'GAME OVER', W / 2, 76, 7, C.red, C.redDark, 5, 'center');
  drawText(ctx, `FINAL SCORE ${fmtScore(game.score)}`, W / 2, 208, 2, C.orangeLight, 'center');
  drawText(ctx, `HIGH SCORE ${fmtScore(game.highScore)}`, W / 2, 246, 2, C.green, 'center');
  overlayMenu(ctx, game, [
    { label: 'PLAY AGAIN', action: 'start' },
    { label: 'MAIN MENU', action: 'menu' },
  ], game.overSel, 324);
  drawText(ctx, 'THANKS FOR DIGGING!', W / 2, 478, 1, C.grey, 'center');
}

// convenience for pointer hit-testing
export function hitHotspot(game, x, y) {
  for (let i = game.hotspots.length - 1; i >= 0; i--) {
    const h = game.hotspots[i];
    if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h;
  }
  return null;
}
