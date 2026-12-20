// Nobbins and Hobbins: tunnel pathfinding chasers that move tile to tile.
// A monster always stands on a whole tile and commits to its next tile.
import { COLS, ROWS, TILE, T } from './config.js';
import { getSprites, drawSprite } from './sprites.js';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const HALF = TILE / 2;

export function findPath(sx, sy, tx, ty, passable) {
  const start = sy * COLS + sx;
  const target = ty * COLS + tx;
  if (start === target) return [];
  const dist = new Int16Array(COLS * ROWS).fill(-1);
  const prev = new Int32Array(COLS * ROWS).fill(-1);
  const q = new Int32Array(COLS * ROWS);
  let qh = 0;
  let qt = 0;
  dist[start] = 0;
  q[qt++] = start;
  let best = start;
  let bestD = Infinity;
  while (qh < qt) {
    const cur = q[qh++];
    const cx = cur % COLS;
    const cy = (cur / COLS) | 0;
    const d = Math.abs(cx - tx) + Math.abs(cy - ty);
    if (d < bestD) {
      bestD = d;
      best = cur;
    }
    if (cur === target) {
      best = cur;
      break;
    }
    for (const [dx, dy] of DIRS) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx <= 0 || ny <= 0 || nx >= COLS - 1 || ny >= ROWS - 1) continue;
      const ni = ny * COLS + nx;
      if (dist[ni] !== -1) continue;
      if (!passable(nx, ny)) continue;
      dist[ni] = dist[cur] + 1;
      prev[ni] = cur;
      q[qt++] = ni;
    }
  }
  if (best === start) return [];
  const out = [];
  let cur = best;
  while (cur !== start && cur !== -1) {
    out.push({ tx: cur % COLS, ty: (cur / COLS) | 0 });
    cur = prev[cur];
  }
  out.reverse();
  return out;
}

export class Enemy {
  constructor(tx, ty, type, levelNum) {
    this.spawnTx = tx;
    this.spawnTy = ty;
    this.tx = tx;
    this.ty = ty;
    this.fromX = tx;
    this.fromY = ty;
    this.toX = tx;
    this.toY = ty;
    this.x = tx * TILE + HALF;
    this.y = ty * TILE + HALF;
    this.type = type;
    this.levelNum = levelNum;
    this.anim = Math.random() * 4;
    this.path = [];
    this.repath = 0;
    this.stun = 0;
    this.dead = false;
    this.moving = false;
    this.stepT = 0;
    this.progress = 0;
    this.dir = 'down';
    this.flip = false;
  }

  get speed() {
    const base = Math.min(86, 44 + this.levelNum * 5);
    return this.type === 'hobbin' ? Math.min(140, base * 1.6) : base;
  }

  // seconds needed for one whole-tile step
  get stepTime() {
    return TILE / this.speed;
  }

  logicalTile() {
    return { x: this.moving ? this.toX : this.tx, y: this.moving ? this.toY : this.ty };
  }

  occupied() {
    return this.moving
      ? [[this.fromX, this.fromY], [this.toX, this.toY]]
      : [[this.tx, this.ty]];
  }

  occupiesTile(x, y) {
    if (this.moving) {
      return (this.fromX === x && this.fromY === y) || (this.toX === x && this.toY === y);
    }
    return this.tx === x && this.ty === y;
  }

  warp(tx, ty) {
    this.tx = tx;
    this.ty = ty;
    this.fromX = tx;
    this.fromY = ty;
    this.toX = tx;
    this.toY = ty;
    this.x = tx * TILE + HALF;
    this.y = ty * TILE + HALF;
    this.moving = false;
    this.stepT = 0;
    this.progress = 0;
    this.path = [];
    this.repath = 0;
  }

  canPass(level, x, y) {
    const t = level.get(x, y);
    return this.type === 'hobbin' ? t !== T.ROCK : t === T.EMPTY;
  }

  bagAt(game, x, y) {
    for (const b of game.bags) {
      if (!b.collected && b.blocksTile(x, y)) return true;
    }
    return false;
  }

  update(dt, game) {
    this.anim += dt;
    if (this.stun > 0) this.stun -= dt;
    const level = game.level;
    const pass = (x, y) => this.canPass(level, x, y) && !this.bagAt(game, x, y);
    this.repath -= dt;

    if (this.moving) {
      this.stepT += dt;
      const st = this.stepTime;
      while (this.moving && this.stepT >= st) {
        this.stepT -= st;
        this.tx = this.toX;
        this.ty = this.toY;
        this.moving = false;
        this.progress = 0;
        this.x = this.tx * TILE + HALF;
        this.y = this.ty * TILE + HALF;
        if (this.path.length && this.path[0].tx === this.tx && this.path[0].ty === this.ty) {
          this.path.shift();
        }
        // A stunned monster still finishes its current tile, then waits.
        if (this.stun <= 0) this.pickStep(game, pass);
      }
      if (this.moving) {
        this.progress = Math.min(1, this.stepT / this.stepTime);
        this.x = this.fromX * TILE + HALF + (this.toX - this.fromX) * TILE * this.progress;
        this.y = this.fromY * TILE + HALF + (this.toY - this.fromY) * TILE * this.progress;
      }
    } else if (this.stun <= 0) {
      this.pickStep(game, pass);
    }
  }

  pickStep(game, pass) {
    if (this.moving) return;
    const target = game.player.logicalTile();
    const needPath = this.repath <= 0 || !this.path.length ||
      !pass(this.path[0].tx, this.path[0].ty);
    if (needPath) {
      this.path = findPath(this.tx, this.ty, target.x, target.y, pass);
      this.repath = Math.max(0.14, 0.36 - this.levelNum * 0.02) + Math.random() * 0.08;
      if (!this.path.length) this.wander(pass);
    }
    const node = this.path[0];
    if (!node) return;
    if (!pass(node.tx, node.ty)) {
      this.path = [];
      this.repath = 0;
      return;
    }
    const t = game.level.get(node.tx, node.ty);
    if (t === T.DIRT) {
      if (this.type !== 'hobbin') {
        this.path = [];
        this.repath = 0;
        return;
      }
      // Hobbins chew through the earth as they step into a dirt tile
      if (game.level.dig(node.tx, node.ty)) {
        game.dirtBurst([{ x: node.tx, y: node.ty }], 0.6);
      }
    }
    const dx = node.tx - this.tx;
    const dy = node.ty - this.ty;
    this.fromX = this.tx;
    this.fromY = this.ty;
    this.toX = node.tx;
    this.toY = node.ty;
    this.moving = true;
    this.stepT = 0;
    this.progress = 0;
    if (dx > 0) {
      this.dir = 'right';
      this.flip = false;
    } else if (dx < 0) {
      this.dir = 'left';
      this.flip = true;
    } else if (dy > 0) {
      this.dir = 'down';
    } else {
      this.dir = 'up';
    }
  }

  wander(pass) {
    const dirs = DIRS.slice();
    for (let i = dirs.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const t = dirs[i];
      dirs[i] = dirs[j];
      dirs[j] = t;
    }
    for (const [dx, dy] of dirs) {
      const nx = this.tx + dx;
      const ny = this.ty + dy;
      if (nx <= 0 || ny <= 0 || nx >= COLS - 1 || ny >= ROWS - 1) continue;
      if (pass(nx, ny)) {
        this.path = [{ tx: nx, ty: ny }];
        return;
      }
    }
  }

  hit() {
    if (this.type === 'nobbin') {
      this.type = 'hobbin';
      this.stun = 0.3;
      this.path = [];
      return 'transform';
    }
    this.dead = true;
    return 'kill';
  }

  draw(ctx, game) {
    if (this.stun > 0 && Math.floor(this.anim * 30) % 2 === 0) return;
    const spr = getSprites();
    const frames = this.type === 'hobbin' ? spr.hobbin : spr.nobbin;
    const rate = this.moving ? 9 : 4;
    const img = frames[Math.floor(this.anim * rate) % frames.length];
    drawSprite(ctx, img, this.x - HALF, this.y - HALF, this.flip);
  }
}
