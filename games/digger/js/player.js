// The Digger: tile-to-tile grid movement, auto-digging, shooting.
// The player always stands on a whole tile; a step commits to the next tile
// and cannot be stopped halfway.
import {
  TILE, T, PLAYER_STEP_TIME, FIRE_CD, C, COLS, ROWS,
} from './config.js';
import { getSprites, drawSprite } from './sprites.js';

const DIRS = ['up', 'down', 'left', 'right'];
const DELTA = {
  up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0],
};
const HEIGHT = TILE / 2;

export class Player {
  constructor(tx, ty) {
    this.tx = tx;
    this.ty = ty;
    this.fromX = tx;
    this.fromY = ty;
    this.toX = tx;
    this.toY = ty;
    this.x = tx * TILE + HEIGHT;
    this.y = ty * TILE + HEIGHT;
    this.moving = false;
    this.stepT = 0;
    this.progress = 0;
    this.wantDir = null;
    this.tapDir = null;
    this.dir = 'right';
    this.anim = 0;
    this.fireCd = 0;
    this.muzzle = 0;
    this.invuln = 0;
  }

  snapTo(tx, ty) {
    this.tx = tx;
    this.ty = ty;
    this.fromX = tx;
    this.fromY = ty;
    this.toX = tx;
    this.toY = ty;
    this.x = tx * TILE + HEIGHT;
    this.y = ty * TILE + HEIGHT;
    this.moving = false;
    this.stepT = 0;
    this.progress = 0;
  }

  reset(tx, ty) {
    this.snapTo(tx, ty);
    this.wantDir = null;
    this.tapDir = null;
    this.dir = 'right';
    this.anim = 0;
    this.fireCd = 0;
    this.muzzle = 0;
    this.invuln = 2;
  }

  // Logical tile: the tile the player occupies (the destination while stepping)
  logicalTile() {
    return { x: this.moving ? this.toX : this.tx, y: this.moving ? this.toY : this.ty };
  }

  // Tiles the player touches during the current step (used for pickups)
  occupied() {
    return this.moving
      ? [[this.fromX, this.fromY], [this.toX, this.toY]]
      : [[this.tx, this.ty]];
  }

  // Directions to try at the next tile centre: the most recent press first
  // (so a tap is honoured even if released before the step ends), then any
  // other direction that is still held down.
  candidates(inp) {
    const list = [];
    if (this.wantDir && (inp.isDown(this.wantDir) || this.tapDir === this.wantDir)) {
      list.push(this.wantDir);
    }
    for (const d of DIRS) {
      if (d !== this.wantDir && inp.isDown(d)) list.push(d);
    }
    return list;
  }

  update(dt, game) {
    this.fireCd = Math.max(0, this.fireCd - dt);
    this.muzzle = Math.max(0, this.muzzle - dt);

    const inp = game.input;
    for (const d of DIRS) {
      if (inp.justPressed(d)) {
        this.wantDir = d;
        this.tapDir = d;
      }
    }

    if (this.moving) {
      this.anim += dt * 9;
      this.stepT += dt;
      while (this.moving && this.stepT >= PLAYER_STEP_TIME) {
        this.stepT -= PLAYER_STEP_TIME;
        this.snapTo(this.toX, this.toY);
        this.tryStartStep(game);
      }
      if (this.moving) {
        this.progress = Math.min(1, this.stepT / PLAYER_STEP_TIME);
        this.x = this.fromX * TILE + HEIGHT + (this.toX - this.fromX) * TILE * this.progress;
        this.y = this.fromY * TILE + HEIGHT + (this.toY - this.fromY) * TILE * this.progress;
      }
    } else {
      this.tryStartStep(game);
    }

    if (inp.justPressed('fire') && this.fireCd <= 0) {
      game.fire(this);
      this.fireCd = FIRE_CD;
      this.muzzle = 0.1;
    }
  }

  tryStartStep(game) {
    if (this.moving) return false;
    const candidates = this.candidates(game.input);
    this.tapDir = null;
    if (!candidates.length) return false;
    const level = game.level;
    for (const d of candidates) {
      const [dx, dy] = DELTA[d];
      const nx = this.tx + dx;
      const ny = this.ty + dy;
      if (nx < 1 || ny < 1 || nx > COLS - 2 || ny > ROWS - 2) continue;
      if (level.get(nx, ny) === T.ROCK) continue;
      // dig the destination tile if it is still dirt, then step into it
      if (level.dig(nx, ny)) {
        game.dirtBurst([{ x: nx, y: ny }]);
        game.audio.sfx('dig');
      }
      this.dir = d;
      this.fromX = this.tx;
      this.fromY = this.ty;
      this.toX = nx;
      this.toY = ny;
      this.moving = true;
      this.stepT = 0;
      this.progress = 0;
      return true;
    }
    // blocked by rock everywhere: just turn to face the requested direction
    this.dir = candidates[0];
    return false;
  }

  draw(ctx, game) {
    const spr = getSprites();
    const dying = game.deathTimer > 0;
    if (!dying && this.invuln > 0 && Math.floor(game.time * 20) % 2 === 0) return;

    const frames = this.dir === 'up' ? spr.playerUp : this.dir === 'down' ? spr.playerDown : spr.player;
    const img = this.moving ? frames[Math.floor(this.anim) % frames.length] : frames[0];
    const px = this.x - HEIGHT;
    const py = this.y - HEIGHT;

    if (dying) {
      const p = 1 - Math.max(0, game.deathTimer) / 1.4;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(p * Math.PI * 4);
      const sc = Math.max(0.1, 1 - p * 0.7);
      ctx.scale(sc, sc);
      ctx.globalAlpha = Math.max(0, 1 - p * 0.7);
      ctx.drawImage(spr.playerDead, -HEIGHT, -HEIGHT);
      ctx.restore();
      return;
    }

    drawSprite(ctx, img, px, py, this.dir === 'left');

    if (this.muzzle > 0) {
      const off = {
        right: [11, 0], left: [-11, 0], up: [0, -11], down: [0, 11],
      }[this.dir];
      ctx.fillStyle = C.orangeLight;
      ctx.fillRect(Math.round(this.x + off[0] - 3), Math.round(this.y + off[1] - 3), 6, 6);
      ctx.fillStyle = C.orangePale;
      ctx.fillRect(Math.round(this.x + off[0] - 2), Math.round(this.y + off[1] - 2), 4, 4);
    }
  }

  dirVector() {
    switch (this.dir) {
      case 'left': return [-1, 0];
      case 'right': return [1, 0];
      case 'up': return [0, -1];
      default: return [0, 1];
    }
  }
}
