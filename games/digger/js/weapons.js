// Player projectiles: one-tile shots that hop from tile centre to tile centre
import {
  TILE, T, COLS, ROWS, BULLET_STEP_TIME, BULLET_RANGE, C,
} from './config.js';
import { getSprites, drawSprite } from './sprites.js';

const HALF = TILE / 2;

export class Bullet {
  constructor(tx, ty, dx, dy) {
    this.tx = tx;
    this.ty = ty;
    this.fromX = tx;
    this.fromY = ty;
    this.toX = tx;
    this.toY = ty;
    this.dx = dx;
    this.dy = dy;
    this.steps = 0;
    this.stepT = 0;
    this.progress = 0;
    this.moving = false;
    this.dead = false;
    this.anim = 0;
    this.x = tx * TILE + HALF;
    this.y = ty * TILE + HALF;
  }

  update(dt, game) {
    this.anim += dt;
    if (this.dead) return;
    if (!this.moving) {
      this.beginStep(game);
      if (this.dead) return;
    }
    this.stepT += dt;
    while (!this.dead && this.moving && this.stepT >= BULLET_STEP_TIME) {
      this.stepT -= BULLET_STEP_TIME;
      this.tx = this.toX;
      this.ty = this.toY;
      this.x = this.tx * TILE + HALF;
      this.y = this.ty * TILE + HALF;
      this.moving = false;
      this.steps++;
      if (this.steps >= BULLET_RANGE) {
        this.dead = true;
        game.spark(this.x, this.y, C.green);
        return;
      }
      this.beginStep(game);
    }
    if (!this.dead && this.moving) {
      this.progress = Math.min(1, this.stepT / BULLET_STEP_TIME);
      this.x = this.fromX * TILE + HALF + (this.toX - this.fromX) * TILE * this.progress;
      this.y = this.fromY * TILE + HALF + (this.toY - this.fromY) * TILE * this.progress;
    }
  }

  beginStep(game) {
    const nx = this.tx + this.dx;
    const ny = this.ty + this.dy;
    if (nx < 1 || ny < 1 || nx > COLS - 2 || ny > ROWS - 2) {
      this.dead = true;
      game.spark(this.x + this.dx * HALF, this.y + this.dy * HALF, C.green);
      return;
    }
    const cx = nx * TILE + HALF;
    const cy = ny * TILE + HALF;
    if (game.level.get(nx, ny) !== T.EMPTY) {
      this.dead = true;
      game.spark(this.x + this.dx * HALF, this.y + this.dy * HALF, C.orange);
      return;
    }
    for (const e of game.enemies) {
      if (e.dead) continue;
      if (e.occupiesTile(nx, ny)) {
        const result = e.hit();
        game.bulletHit(e, result, cx, cy);
        this.dead = true;
        return;
      }
    }
    this.fromX = this.tx;
    this.fromY = this.ty;
    this.toX = nx;
    this.toY = ny;
    this.moving = true;
    this.stepT = 0;
    this.progress = 0;
  }

  draw(ctx) {
    const img = getSprites().bullet;
    drawSprite(ctx, img, this.x - HALF, this.y - HALF);
  }
}
