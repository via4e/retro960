// Gold bags, emerald gems and bonus cherries: one tile each, grid aligned.
// Bags fall one whole tile at a time and flatten whatever occupies the tile.
import { TILE, T, ROWS, C } from './config.js';
import { getSprites, drawSprite } from './sprites.js';

export class GoldBag {
  constructor(tx, ty) {
    this.tx = tx;
    this.ty = ty;
    this.x = tx * TILE;
    this.y = ty * TILE;
    this.w = TILE;
    this.h = TILE;
    this.fromX = tx;
    this.fromY = ty;
    this.toX = tx;
    this.toY = ty;
    this.falling = false;
    this.collected = false;
    this.chain = 0;
    this.fallSteps = 0;
    this.stepT = 0;
    this.stepDur = 0.14;
    this.wobble = Math.random() *10;
  }

  // Does this bag occupy (x, y) right now? Used to block monster paths.
  blocksTile(x, y) {
    if (this.collected) return false;
    if (this.falling) {
      return (x === this.fromX && y === this.fromY) || (x === this.toX && y === this.toY);
    }
    return x === this.tx && y === this.ty;
  }

  beginStep(game) {
    this.fromX = this.tx;
    this.fromY = this.ty;
    this.toX = this.tx;
    this.toY = this.ty + 1;
    this.stepT = 0;
    this.stepDur = Math.max(0.06, 0.14 - 0.015 * this.fallSteps);
    // The tile below is flattened only when the bag actually arrives there.
  }

  update(dt, game) {
    this.wobble += dt;
    if (this.collected) return;
    const level = game.level;

    if (!this.falling) {
      // supported while the tile below is solid (dirt or rock)
      if (level.get(this.tx, this.ty + 1) !== T.EMPTY) return;
      this.falling = true;
      this.fallSteps = 0;
      this.chain = 0;
      this.beginStep(game);
      game.audio.sfx('drop');
      return;
    }

    this.stepT += dt;
    while (this.falling && this.stepT >= this.stepDur) {
      this.stepT -= this.stepDur;
      this.tx = this.toX;
      this.ty = this.toY;
      this.x = this.tx * TILE;
      this.y = this.ty * TILE;
      this.fallSteps++;
      // anything standing in the landing tile now gets flattened
      game.bagEnterTile(this, this.tx, this.ty);
      const landed = this.ty + 1 >= ROWS || level.get(this.tx, this.ty + 1) !== T.EMPTY;
      if (landed) {
        this.land(game);
        return;
      }
      this.beginStep(game);
    }
  }

  land(game) {
    if (this.fallSteps > 0) game.audio.sfx('land');
    this.falling = false;
    this.fallSteps = 0;
    this.chain = 0;
    this.fromX = this.toX = this.tx;
    this.fromY = this.toY = this.ty;
    this.stepT = 0;
    game.bagShake(this.x + TILE / 2, this.y + TILE);
  }

  draw(ctx) {
    const img = getSprites().bag;
    let px = this.x;
    let py = this.y;
    if (this.falling) {
      const p = Math.min(1, this.stepT / this.stepDur);
      px = this.fromX * TILE;
      py = Math.round((this.fromY + (this.toY - this.fromY) * p) * TILE);
    } else {
      py += Math.round(Math.sin(this.wobble * 2) * 1);
    }
    drawSprite(ctx, img, px, py);
    if (!this.falling && Math.floor(this.wobble * 3) % 6 === 0) {
      ctx.fillStyle = C.orangePale;
      ctx.fillRect(Math.round(px + 3), Math.round(py + 2), 1, 1);
      ctx.fillRect(Math.round(px + 12), Math.round(py + 9), 1, 1);
    }
  }
}

// Emerald gems sit embedded in the earth; dig them out for a big payout.
export class Gem {
  constructor(tx, ty) {
    this.tx = tx;
    this.ty = ty;
    this.x = tx * TILE;
    this.y = ty * TILE;
    this.w = TILE;
    this.h = TILE;
    this.collected = false;
    this.t = Math.random() * 10;
  }

  update(dt) {
    this.t += dt;
  }

  draw(ctx) {
    const img = getSprites().gem;
    const bob = Math.round(Math.sin(this.t * 2.6) * 1);
    drawSprite(ctx, img, this.x, this.y + bob);
    // quick glint across the gem
    const phase = (this.t * 1.3) % 3;
    if (phase < 0.22) {
      ctx.fillStyle = C.orangePale;
      const sx = Math.round(this.x + 7);
      const sy = Math.round(this.y + 6 + bob);
      ctx.fillRect(sx, sy - 1, 1, 3);
      ctx.fillRect(sx - 1, sy, 3, 1);
    }
  }
}

// Bonus cherries appear in an open tunnel tile once per level.
export class Bonus {
  constructor(tx, ty) {
    this.tx = tx;
    this.ty = ty;
    this.x = tx * TILE;
    this.y = ty * TILE;
    this.w = TILE;
    this.h = TILE;
    this.collected = false;
    this.t = Math.random() * 10;
  }

  update(dt) {
    this.t += dt;
  }

  draw(ctx) {
    const img = getSprites().bonus;
    const bob = Math.round(Math.sin(this.t * 3.2) * 1);
    drawSprite(ctx, img, this.x, this.y + bob);
  }
}
