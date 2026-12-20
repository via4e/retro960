// Central game state machine, loop logic, collisions and scoring
import {
  HUD_H, COLS, ROWS, TILE, FIELD_X, FIELD_Y, FIELD_W, FIELD_H, SIDEBAR_X,
  C, DIR_VEC, OPPOSITE, SCORE_FOOD_PER_LEVEL, GROW_PER_FOOD,
  LEVEL_BONUS_PER_LEVEL, levelConfig, clamp,
} from './config.js';
import { Snake, drawSnake } from './snake.js';
import { getSprites, getBackgrounds, drawSprite } from './sprites.js';
import { drawText } from './font.js';
import {
  drawHUD, drawMenu, drawInstructions, drawSound, drawScores, drawSidebar,
  drawPause, drawLevelComplete, drawGameOver, hitHotspot,
} from './ui.js';

const MENU_ACTIONS = ['start', 'instructions', 'sound', 'scores'];
const PAUSE_ACTIONS = ['resume', 'restart', 'menu'];
const DIRS_LIST = ['up', 'down', 'left', 'right'];

export class Game {
  constructor(input, audio, store) {
    this.input = input;
    this.audio = audio;
    this.store = store;

    this.settings = store.loadSettings();
    this.audio.setMusic(this.settings.music);
    this.audio.setSfx(this.settings.sfx);

    this.scores = store.loadScores();
    this.highScore = this.scores.length ? this.scores[0].score : 0;

    this.state = 'menu';
    this.time = 0;
    this.hotspots = [];
    this.menuSel = 0;
    this.soundSel = 0;
    this.pauseSel = 0;
    this.overSel = 0;

    this.levelNum = 1;
    this.score = 0;
    this.recorded = false;
    this.lastBonus = 0;
    this.foodsLeft = 0;
    this.foodsTotal = 0;
    this.stepMs = 400;

    this.snake = null;
    this.food = null;
    this.consumeFx = [];
    this.particles = [];
    this.floaters = [];
    this.turnQueue = [];
    this.accumulator = 0;
    this.deathTimer = 0;
    this.clearTimer = 0;

    this.startLevel();
    this.state = 'menu';
  }

  // ---------- lifecycle ----------

  startGame() {
    this.score = 0;
    this.levelNum = 1;
    this.recorded = false;
    this.startLevel();
    this.state = 'playing';
    this.audio.sfx('select');
  }

  startLevel() {
    const cfg = levelConfig(this.levelNum);
    this.stepMs = cfg.speedMs;
    this.foodsTotal = cfg.foods;
    this.foodsLeft = cfg.foods;
    this.snake = new Snake(15, 19, 10, 'right');
    this.food = null;
    this.spawnFood();
    this.consumeFx = [];
    this.particles = [];
    this.floaters = [];
    this.turnQueue = [];
    this.accumulator = 0;
    this.deathTimer = 0;
    this.clearTimer = 0;
    this.lastBonus = 0;
  }

  spawnFood() {
    let x = 0;
    let y = 0;
    let tries = 0;
    do {
      x = (Math.random() * COLS) | 0;
      y = (Math.random() * ROWS) | 0;
      tries++;
    } while (this.snake.occupies(x, y) && tries < 5000);
    const kind = Math.random() < 0.5 ? 'cherry' : 'tomato';
    this.food = { x, y, kind };
  }

  restartLevel() {
    this.startLevel();
    this.state = 'playing';
    this.audio.sfx('select');
  }

  advanceLevel() {
    this.levelNum++;
    this.startLevel();
    this.state = 'playing';
  }

  gameOver() {
    this.state = 'gameover';
    this.overSel = 0;
    this.recordScore();
    this.audio.sfx('gameover');
  }

  recordScore() {
    if (this.recorded) return;
    this.recorded = true;
    this.scores = this.store.saveScore(this.score, this.levelNum);
    if (this.scores.length) this.highScore = this.scores[0].score;
  }

  toMenu() {
    if ((this.state === 'paused' || this.state === 'playing') && this.score > 0) {
      this.recordScore();
    }
    this.scores = this.store.loadScores();
    if (this.scores.length) this.highScore = Math.max(this.highScore, this.scores[0].score);
    this.state = 'menu';
    this.menuSel = 0;
  }

  toggleSetting(key) {
    this.settings[key] = !this.settings[key];
    this.store.saveSettings(this.settings);
    if (key === 'music') this.audio.setMusic(this.settings.music);
    else this.audio.setSfx(this.settings.sfx);
    this.audio.sfx('select');
  }

  activate(action) {
    switch (action) {
      case 'start': this.startGame(); break;
      case 'instructions': this.state = 'instructions'; break;
      case 'sound': this.state = 'sound'; this.soundSel = 0; break;
      case 'scores': this.state = 'scores'; break;
      case 'back': this.toMenu(); break;
      case 'music': this.toggleSetting('music'); break;
      case 'sfx': this.toggleSetting('sfx'); break;
      case 'resume': this.state = 'playing'; break;
      case 'restart': this.restartLevel(); break;
      case 'menu': this.toMenu(); break;
      case 'next': this.advanceLevel(); break;
      default: break;
    }
  }

  handlePointer(x, y) {
    const h = hitHotspot(this, x, y);
    if (!h) return;
    this.audio.init();
    if (h.index >= 0) {
      if (this.state === 'menu') this.menuSel = h.index;
      else if (this.state === 'sound') this.soundSel = h.index;
      else if (this.state === 'paused') this.pauseSel = h.index;
      else if (this.state === 'gameover') this.overSel = h.index;
      else if (this.state === 'playing') this.audio.sfx('move');
    }
    this.audio.sfx('select');
    this.activate(h.action);
  }

  // ---------- update ----------

  update(dt) {
    this.time += dt;
    this.updateParticles(dt);
    const inp = this.input;

    if (this.state === 'menu') {
      if (inp.justPressed('up')) {
        this.menuSel = (this.menuSel + MENU_ACTIONS.length - 1) % MENU_ACTIONS.length;
        this.audio.sfx('move');
      }
      if (inp.justPressed('down')) {
        this.menuSel = (this.menuSel + 1) % MENU_ACTIONS.length;
        this.audio.sfx('move');
      }
      if (inp.justPressed('confirm')) this.activate(MENU_ACTIONS[this.menuSel]);
    } else if (this.state === 'instructions') {
      if (inp.justPressed('confirm') || inp.justPressed('pause')) this.toMenu();
    } else if (this.state === 'sound') {
      if (inp.justPressed('up') || inp.justPressed('down')) {
        this.soundSel = this.soundSel === 0 ? 1 : 0;
        this.audio.sfx('move');
      }
      if (inp.justPressed('left') || inp.justPressed('right') || inp.justPressed('confirm')) {
        this.toggleSetting(this.soundSel === 0 ? 'music' : 'sfx');
      }
      if (inp.justPressed('pause')) this.toMenu();
    } else if (this.state === 'scores') {
      if (inp.justPressed('confirm') || inp.justPressed('pause')) this.toMenu();
    } else if (this.state === 'playing') {
      this.updatePlaying(dt, inp);
    } else if (this.state === 'paused') {
      if (inp.justPressed('pause')) {
        this.state = 'playing';
        this.audio.sfx('pause');
        return;
      }
      if (inp.justPressed('up')) {
        this.pauseSel = (this.pauseSel + 2) % 3;
        this.audio.sfx('move');
      }
      if (inp.justPressed('down')) {
        this.pauseSel = (this.pauseSel + 1) % 3;
        this.audio.sfx('move');
      }
      if (inp.justPressed('confirm')) this.activate(PAUSE_ACTIONS[this.pauseSel]);
    } else if (this.state === 'levelcomplete') {
      this.clearTimer -= dt;
      if (inp.justPressed('confirm') || this.clearTimer <= 0) this.advanceLevel();
    } else if (this.state === 'gameover') {
      if (inp.justPressed('up') || inp.justPressed('down')) {
        this.overSel = this.overSel === 0 ? 1 : 0;
        this.audio.sfx('move');
      }
      if (inp.justPressed('confirm')) {
        this.activate(this.overSel === 0 ? 'start' : 'menu');
      }
      if (inp.justPressed('pause')) this.toMenu();
    }
  }

  updatePlaying(dt, inp) {
    if (inp.justPressed('pause') && this.deathTimer <= 0) {
      this.state = 'paused';
      this.pauseSel = 0;
      this.audio.sfx('pause');
      return;
    }

    for (const dir of DIRS_LIST) {
      if (inp.justPressed(dir)) this.queueTurn(dir);
    }

    // eaten-food visual effect timer
    for (const fx of this.consumeFx) fx.t += dt;
    this.consumeFx = this.consumeFx.filter((fx) => fx.t < fx.max);

    if (this.deathTimer > 0) {
      this.deathTimer -= dt;
      if (this.deathTimer <= 0) this.gameOver();
      return;
    }
    if (this.snake.dead) return;

    this.accumulator += dt * 1000;
    let guard = 0;
    while (
      this.accumulator >= this.stepMs &&
      this.state === 'playing' &&
      !this.snake.dead &&
      this.deathTimer <= 0
    ) {
      this.accumulator -= this.stepMs;
      this.tickSnake();
      guard++;
      if (guard > 8) {
        this.accumulator = 0;
        break;
      }
    }
  }

  queueTurn(dir) {
    if (this.snake.dead || this.deathTimer > 0) return;
    const last = this.turnQueue.length
      ? this.turnQueue[this.turnQueue.length - 1]
      : this.snake.dir;
    if (dir === last || OPPOSITE[last] === dir) return;
    if (this.turnQueue.length >= 2) return;
    this.turnQueue.push(dir);
    this.audio.sfx('turn');
  }

  tickSnake() {
    const snake = this.snake;
    if (this.turnQueue.length) {
      const nextDir = this.turnQueue.shift();
      if (nextDir !== snake.dir && nextDir !== OPPOSITE[snake.dir]) {
        snake.dir = nextDir;
      }
    }

    const h = snake.head();
    const v = DIR_VEC[snake.dir];
    const nx = (h.x + v.x + COLS) % COLS;
    const ny = (h.y + v.y + ROWS) % ROWS;

    // The original game checks the body before the tail is released.
    if (snake.occupies(nx, ny)) {
      this.killSnake();
      return;
    }

    const f = this.food;
    const eaten = !!f && f.x === nx && f.y === ny;
    if (eaten) {
      const pts = SCORE_FOOD_PER_LEVEL * this.levelNum;
      this.addScore(pts);
      snake.pendingGrowth += GROW_PER_FOOD;
      this.foodsLeft = Math.max(0, this.foodsLeft - 1);
      this.consumeFx.push({
        x: f.x, y: f.y, kind: f.kind, t: 0,
        max: Math.max(0.18, this.stepMs / 1000),
      });
      this.food = null;
      this.audio.sfx('eat');
      const fx = f.x * TILE + TILE / 2;
      const fy = f.y * TILE + TILE / 2;
      this.addFloater(fx, fy - 4, `+${pts}`, C.goldLight);
      this.burst(fx, fy, C.gold, 10, 70);
      this.burst(fx, fy, C.red, 6, 50);
      if (this.foodsLeft > 0) this.spawnFood();
    }

    snake.step(nx, ny);

    if (eaten && this.foodsLeft <= 0) this.levelComplete();
  }

  levelComplete() {
    this.state = 'levelcomplete';
    this.clearTimer = 3.4;
    this.lastBonus = LEVEL_BONUS_PER_LEVEL * this.levelNum;
    this.addScore(this.lastBonus);
    this.audio.sfx('levelup');
    // show the snake fully arrived at its final cell under the overlay
    this.accumulator = this.stepMs;
    const h = this.snake.head();
    this.burst(h.x * TILE + TILE / 2, h.y * TILE + TILE / 2, C.gold, 26, 130);
    this.burst(h.x * TILE + TILE / 2, h.y * TILE + TILE / 2, C.greenLight, 12, 100);
  }

  killSnake() {
    this.snake.dead = true;
    this.snake.resetPrev();
    this.deathTimer = 1.3;
    this.audio.sfx('die');
    const h = this.snake.head();
    const x = h.x * TILE + TILE / 2;
    const y = h.y * TILE + TILE / 2;
    this.burst(x, y, C.red, 24, 110);
    this.burst(x, y, C.greenLight, 12, 80);
    this.addFloater(x, y - 8, 'OUCH!', C.redLight, 1.0);
  }

  addScore(n) {
    this.score += n;
    if (this.score > this.highScore) this.highScore = this.score;
  }

  // ---------- effects ----------

  burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.35 + Math.random() * 0.8);
      this.particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        g: 60,
        life: 0.3 + Math.random() * 0.45,
        max: 0.75,
        color,
        size: 1 + ((Math.random() * 2) | 0),
      });
    }
  }

  addFloater(x, y, text, color, life = 0.8) {
    this.floaters.push({ x, y, text, color, life, max: life });
  }

  updateParticles(dt) {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.g * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const f of this.floaters) {
      f.life -= dt;
      f.y -= 22 * dt;
    }
    this.floaters = this.floaters.filter((f) => f.life > 0);
  }

  // ---------- rendering ----------

  foodFrame(kind) {
    const spr = getSprites();
    const frames = spr[kind] || spr.cherry;
    return frames[Math.floor(this.time * 3) % frames.length];
  }

  draw(ctx) {
    this.hotspots = [];
    ctx.imageSmoothingEnabled = false;

    if (this.state === 'menu') {
      drawMenu(ctx, this);
      return;
    }
    if (this.state === 'instructions') {
      drawInstructions(ctx, this);
      return;
    }
    if (this.state === 'sound') {
      drawSound(ctx, this);
      return;
    }
    if (this.state === 'scores') {
      drawScores(ctx, this);
      return;
    }

    this.drawWorld(ctx);
    drawHUD(ctx, this);

    if (this.state === 'paused') drawPause(ctx, this);
    else if (this.state === 'levelcomplete') drawLevelComplete(ctx, this);
    else if (this.state === 'gameover') drawGameOver(ctx, this);
  }

  drawWorld(ctx) {
    const spr = getSprites();
    const bgs = getBackgrounds();

    ctx.drawImage(bgs.field, FIELD_X, FIELD_Y);
    ctx.drawImage(bgs.side, SIDEBAR_X, HUD_H);
    drawSidebar(ctx, this);

    ctx.save();
    ctx.beginPath();
    ctx.rect(FIELD_X, FIELD_Y, FIELD_W, FIELD_H);
    ctx.clip();

    // eaten food sprites linger for the slide-in animation
    for (const fx of this.consumeFx) {
      const p = fx.t / fx.max;
      if (p > 0.85 && Math.floor(this.time * 30) % 2 === 0) continue;
      const img = this.foodFrame(fx.kind);
      const off = Math.floor((TILE - img.width) / 2);
      drawSprite(ctx, img,
        FIELD_X + fx.x * TILE + off,
        FIELD_Y + fx.y * TILE + off);
    }

    // current food
    if (this.food) {
      const img = this.foodFrame(this.food.kind);
      const off = Math.floor((TILE - img.width) / 2);
      const bob = Math.round(Math.sin(this.time * 5 + this.food.x * 0.7) * 1);
      drawSprite(ctx, img,
        FIELD_X + this.food.x * TILE + off,
        FIELD_Y + this.food.y * TILE + off + bob);
    }

    // snake
    if (this.snake) {
      const alpha = this.snake.dead ? 1 : clamp(this.accumulator / this.stepMs, 0, 1);
      const flicker = !this.snake.dead || Math.floor(this.time * 12) % 2 === 0;
      if (flicker) drawSnake(ctx, this.snake, alpha, spr, this.time);
    }

    // particles
    for (const p of this.particles) {
      const a = clamp(p.life / p.max, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.fillRect(
        FIELD_X + Math.round(p.x),
        FIELD_Y + Math.round(p.y),
        p.size, p.size,
      );
    }
    ctx.globalAlpha = 1;

    // floating score text
    for (const f of this.floaters) {
      const a = clamp(f.life / f.max, 0, 1);
      ctx.globalAlpha = a;
      drawText(ctx, f.text, FIELD_X + f.x, FIELD_Y + f.y, 1, f.color, 'center');
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }
}
