// Central game state machine, loop logic, collisions and scoring
import {
  HUD_H, C, SCORE, TILE, clamp,
} from './config.js';
import { Level } from './level.js';
import { Player } from './player.js';
import { Enemy } from './enemies.js';
import { GoldBag, Gem, Bonus } from './gold.js';
import { Bullet } from './weapons.js';
import { drawText } from './font.js';
import {
  drawHUD, drawMenu, drawInstructions, drawSound, drawScores,
  drawPause, drawLevelComplete, drawGameOver, hitHotspot,
} from './ui.js';

const MENU_ACTIONS = ['start', 'instructions', 'sound', 'scores'];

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
    this.lives = 3;
    this.recorded = false;
    this.lastBonus = 0;

    this.level = null;
    this.player = null;
    this.enemies = [];
    this.bags = [];
    this.gems = [];
    this.bonusItems = [];
    this.bullets = [];
    this.particles = [];
    this.floaters = [];
    this.goldLeft = 0;
    this.deathTimer = 0;
    this.clearTimer = 0;

    this.startLevel();
    this.state = 'menu';
  }

  // ---------- lifecycle ----------

  startGame() {
    this.score = 0;
    this.lives = 3;
    this.levelNum = 1;
    this.recorded = false;
    this.startLevel();
    this.state = 'playing';
    this.audio.sfx('select');
  }

  startLevel() {
    this.level = new Level(this.levelNum);
    const s = this.level.start;
    this.player = new Player(s.tx, s.ty);
    this.player.invuln = 1.6;
    this.enemies = this.level.enemySpawns.map(
      (e) => new Enemy(e.tx, e.ty, 'nobbin', this.levelNum),
    );
    this.bags = this.level.bagSpawns.map((b) => new GoldBag(b.tx, b.ty));
    this.gems = this.level.gemSpawns.map((g) => new Gem(g.tx, g.ty));
    this.bonusItems = this.level.bonusSpawns.map((b) => new Bonus(b.tx, b.ty));
    this.bullets = [];
    this.particles = [];
    this.floaters = [];
    this.goldLeft = this.bags.length;
    this.deathTimer = 0;
    this.clearTimer = 0;
    this.lastBonus = 0;
    this.enemySoundT = 0;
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
    this.highScore = this.scores.length ? this.scores[0].score : this.highScore;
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
    if (h.index >= 0) {
      if (this.state === 'menu') this.menuSel = h.index;
      else if (this.state === 'sound') this.soundSel = h.index;
      else if (this.state === 'paused') this.pauseSel = h.index;
      else if (this.state === 'gameover') this.overSel = h.index;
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
      if (inp.justPressed('confirm')) {
        const acts = ['resume', 'restart', 'menu'];
        this.activate(acts[this.pauseSel]);
      }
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
    if (inp.justPressed('pause')) {
      this.state = 'paused';
      this.pauseSel = 0;
      this.audio.sfx('pause');
      return;
    }

    if (this.deathTimer > 0) {
      this.deathTimer -= dt;
      if (this.deathTimer <= 0) this.afterDeath();
      return;
    }

    this.player.update(dt, this);
    if (this.player.invuln > 0) this.player.invuln = Math.max(0, this.player.invuln - dt);

    for (const e of this.enemies) {
      if (!e.dead) e.update(dt, this);
    }

    // distant monster footsteps
    this.enemySoundT = Math.max(0, this.enemySoundT - dt);
    if (this.enemySoundT <= 0 && this.enemies.some((e) => !e.dead &&
      Math.hypot(e.x - this.player.x, e.y - this.player.y) < 240)) {
      this.audio.sfx('enemy');
      this.enemySoundT = 0.85;
    }

    for (const b of this.bags) {
      if (!b.collected) b.update(dt, this);
    }
    for (const g of this.gems) {
      if (!g.collected) g.update(dt);
    }
    for (const b of this.bonusItems) {
      if (!b.collected) b.update(dt);
    }

    for (const b of this.bullets) {
      if (!b.dead) b.update(dt, this);
    }

    this.checkCollection();
    this.bullets = this.bullets.filter((b) => !b.dead);
    this.enemies = this.enemies.filter((e) => !e.dead);
    this.bags = this.bags.filter((b) => !b.collected);
    this.gems = this.gems.filter((g) => !g.collected);
    this.bonusItems = this.bonusItems.filter((b) => !b.collected);

    if (this.deathTimer <= 0) this.checkPlayerHit();
    this.level.flush();

    if (this.goldLeft <= 0 && this.state === 'playing' && this.deathTimer <= 0) {
      this.levelComplete();
    }
  }

  afterDeath() {
    this.deathTimer = 0;
    if (this.lives <= 0) {
      this.gameOver();
      return;
    }
    this.player.reset(this.level.start.tx, this.level.start.ty);
    this.bullets = [];
    // shove any campers back to their spawn so respawn is survivable
    const stx = this.level.start.tx;
    const sty = this.level.start.ty;
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (Math.abs(e.tx - stx) + Math.abs(e.ty - sty) < 6 ||
          Math.abs(e.toX - stx) + Math.abs(e.toY - sty) < 6) {
        e.warp(e.spawnTx, e.spawnTy);
        e.stun = 0.5;
      }
    }
  }

  levelComplete() {
    this.state = 'levelcomplete';
    this.clearTimer = 3.4;
    this.lastBonus = 500 + this.levelNum * 100;
    this.addScore(this.lastBonus);
    this.audio.sfx('level');
    this.burst(this.player.x, this.player.y, C.orange, 26, 130);
    this.burst(this.player.x, this.player.y, C.green, 10, 100);
  }

  checkCollection() {
    const occ = this.player.occupied();
    const onTile = (x, y) => {
      for (const t of occ) if (t[0] === x && t[1] === y) return true;
      return false;
    };
    for (const bag of this.bags) {
      if (bag.collected || bag.falling) continue;
      if (onTile(bag.tx, bag.ty)) {
        bag.collected = true;
        this.goldLeft = Math.max(0, this.goldLeft - 1);
        this.addScore(SCORE.GOLD);
        this.audio.sfx('coin');
        this.addFloater(bag.x + 8, bag.y, `+${SCORE.GOLD}`, C.orangeLight);
        this.burst(bag.x + 8, bag.y + 8, C.orange, 10, 80);
      }
    }
    for (const gem of this.gems) {
      if (gem.collected) continue;
      if (onTile(gem.tx, gem.ty)) {
        gem.collected = true;
        this.addScore(SCORE.GEM);
        this.audio.sfx('gem');
        this.addFloater(gem.x + 8, gem.y, `+${SCORE.GEM}`, C.greenLight, 1);
        this.burst(gem.x + 8, gem.y + 8, C.green, 16, 110);
        this.burst(gem.x + 8, gem.y + 8, C.orangePale, 6, 80);
      }
    }
    for (const bonus of this.bonusItems) {
      if (bonus.collected) continue;
      if (onTile(bonus.tx, bonus.ty)) {
        bonus.collected = true;
        this.addScore(SCORE.BONUS);
        this.audio.sfx('bonus');
        this.addFloater(bonus.x + 8, bonus.y, `+${SCORE.BONUS}`, C.orangePale, 1);
        this.burst(bonus.x + 8, bonus.y + 8, C.red, 10, 100);
        this.burst(bonus.x + 8, bonus.y + 8, C.green, 8, 80);
      }
    }
  }

  // Grid collision: a hit happens when the player and a monster commit to the
  // same destination tile, or when they swap tiles head-on in the same step.
  // Stepping out of a tile a monster is entering is a clean escape.
  checkPlayerHit() {
    if (this.player.invuln > 0) return;
    const p = this.player;
    const px = p.moving ? p.toX : p.tx;
    const py = p.moving ? p.toY : p.ty;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const ex = e.moving ? e.toX : e.tx;
      const ey = e.moving ? e.toY : e.ty;
      let hit = px === ex && py === ey;
      if (!hit && p.moving && e.moving) {
        hit = p.fromX === e.toX && p.fromY === e.toY &&
          p.toX === e.tx && p.toY === e.ty;
      }
      if (hit) {
        this.killPlayer();
        return;
      }
    }
  }

  // A falling bag enters tile (tx, ty): flatten any enemy under it, and the
  // player if that tile is where the player is heading / standing.
  bagEnterTile(bag, tx, ty) {
    for (const e of this.enemies) {
      if (e.dead) continue;
      const t = e.logicalTile();
      if (t.x === tx && t.y === ty) this.crushEnemy(e, bag);
    }
    if (this.deathTimer <= 0) {
      const pt = this.player.logicalTile();
      if (pt.x === tx && pt.y === ty) this.killPlayer();
    }
  }

  // ---------- combat / effects ----------

  fire(player) {
    const [dx, dy] = player.dirVector();
    const t = player.logicalTile();
    this.bullets.push(new Bullet(t.x, t.y, dx, dy));
    this.audio.sfx('shoot');
    this.burst(player.x + dx * 10, player.y + dy * 10, C.orangeLight, 4, 50);
  }

  bulletHit(enemy, result, x, y) {
    if (result === 'transform') {
      this.addScore(SCORE.NOBBIN);
      this.addFloater(x, y - 10, `+${SCORE.NOBBIN}`, C.orangePale);
      this.burst(x, y, C.orange, 9, 80);
      this.audio.sfx('hit');
    } else if (result === 'kill') {
      this.addScore(SCORE.HOBBIN);
      this.addFloater(x, y - 10, `+${SCORE.HOBBIN}`, C.orangeLight, 0.9);
      this.burst(x, y, C.red, 18, 120);
      this.burst(x, y, C.orange, 8, 90);
      this.audio.sfx('enemyDie');
    }
  }

  crushEnemy(enemy, bag) {
    if (enemy.dead) return;
    enemy.dead = true;
    bag.chain += 1;
    const pts = SCORE.CRUSH * bag.chain;
    this.addScore(pts);
    this.addFloater(enemy.x, enemy.y - 10, `+${pts}`, C.orangeLight);
    this.burst(enemy.x, enemy.y, C.orange, 18, 130);
    this.audio.sfx('crush');
  }

  killPlayer() {
    if (this.deathTimer > 0 || this.player.invuln > 0) return;
    this.lives -= 1;
    this.deathTimer = 1.5;
    this.audio.sfx('death');
    this.burst(this.player.x, this.player.y, C.red, 24, 130);
    this.addFloater(this.player.x, this.player.y - 14, 'OUCH!', C.redLight);
  }

  addScore(n) {
    this.score += n;
    if (this.score > this.highScore) this.highScore = this.score;
  }

  dirtBurst(dug, scale = 1) {
    for (const t of dug) {
      if (Math.random() > 0.65) continue;
      const x = t.x * TILE + TILE / 2;
      const y = t.y * TILE + TILE / 2;
      const colors = [C.orange, '#9a5600', '#7a4300', C.orangeDeep];
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 60 * scale,
        vy: -Math.random() * 50 * scale,
        g: 220,
        life: 0.25 + Math.random() * 0.25,
        max: 0.5,
        color: colors[(Math.random() * colors.length) | 0],
        size: 1 + ((Math.random() * 2) | 0),
      });
    }
  }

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

  spark(x, y, color) {
    this.burst(x, y, color, 3, 60);
  }

  bagShake(x, y) {
    this.burst(x, y, C.orangeDark, 6, 40);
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
    ctx.drawImage(this.level.canvas, 0, HUD_H);

    ctx.save();
    ctx.translate(0, HUD_H);

    for (const bag of this.bags) bag.draw(ctx);
    for (const gem of this.gems) gem.draw(ctx);
    for (const bonus of this.bonusItems) bonus.draw(ctx);
    for (const e of this.enemies) if (!e.dead) e.draw(ctx, this);
    for (const b of this.bullets) b.draw(ctx);
    this.player.draw(ctx, this);

    for (const p of this.particles) {
      const a = clamp(p.life / p.max, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    for (const f of this.floaters) {
      const a = clamp(f.life / f.max, 0, 1);
      ctx.globalAlpha = a;
      drawText(ctx, f.text, f.x, f.y, 1, f.color, 'center');
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }
}
