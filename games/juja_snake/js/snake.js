// Snake model: grid cells, growth and smooth sub-cell rendering
import {
  COLS, ROWS, TILE, FIELD_X, FIELD_Y, FIELD_W, FIELD_H,
} from './config.js';
import { drawSprite } from './sprites.js';

export class Snake {
  constructor(startX, startY, length, dir) {
    this.dir = dir;
    this.cells = [];
    for (let i = 0; i < length; i++) {
      this.cells.push({
        x: ((startX - i) % COLS + COLS) % COLS,
        y: ((startY) % ROWS + ROWS) % ROWS,
      });
    }
    this.prev = this.cells.map((c) => ({ ...c }));
    this.pendingGrowth = 0;
    this.dead = false;
  }

  head() {
    return this.cells[0];
  }

  occupies(x, y) {
    for (const c of this.cells) {
      if (c.x === x && c.y === y) return true;
    }
    return false;
  }

  // Move one cell. `nx, ny` is the wrapped destination of the head.
  step(nx, ny) {
    const old = this.cells;
    this.prev = old.map((c) => ({ ...c }));
    const next = [{ x: nx, y: ny }, ...old];
    if (this.pendingGrowth > 0) {
      this.pendingGrowth -= 1;
    } else {
      next.pop();
    }
    this.cells = next;
  }

  resetPrev() {
    this.prev = this.cells.map((c) => ({ ...c }));
  }
}

function wrapDelta(d, size) {
  if (d > size / 2) return d - size;
  if (d < -size / 2) return d + size;
  return d;
}

// Draw a 20x20 sprite centred on a 16x16 cell, wrapping across the field edges.
function drawWrapped(ctx, img, cellLx, cellLy) {
  const off = Math.floor((TILE - img.width) / 2);
  const lx = cellLx + off;
  const ly = cellLy + off;
  for (let ox = -FIELD_W; ox <= FIELD_W; ox += FIELD_W) {
    for (let oy = -FIELD_H; oy <= FIELD_H; oy += FIELD_H) {
      const x = lx + ox;
      const y = ly + oy;
      if (x + img.width <= 0 || x >= FIELD_W || y + img.height <= 0 || y >= FIELD_H) continue;
      drawSprite(ctx, img, FIELD_X + x, FIELD_Y + y);
    }
  }
}

// `alpha` in [0,1] is the interpolation factor between snake.prev and
// snake.cells. Caller should clip drawing to the playfield rectangle.
export function drawSnake(ctx, snake, alpha, sprites, time) {
  const cells = snake.cells;
  const prev = snake.prev;
  const n = cells.length;
  const a = snake.dead ? 1 : alpha;

  // body from tail to neck, using the reference snake-body / snake-tail images
  for (let i = n - 1; i >= 1; i--) {
    const to = cells[i];
    const from = prev[Math.min(i, prev.length - 1)] || to;
    const fx = from.x + wrapDelta(to.x - from.x, COLS) * a;
    const fy = from.y + wrapDelta(to.y - from.y, ROWS) * a;
    const img = i === n - 1 ? sprites.tail : sprites.body;
    drawWrapped(ctx, img, fx * TILE, fy * TILE);
  }

  // head
  const hto = cells[0];
  const hfrom = prev[Math.min(0, prev.length - 1)] || hto;
  const hx = (hfrom.x + wrapDelta(hto.x - hfrom.x, COLS) * a) * TILE;
  const hy = (hfrom.y + wrapDelta(hto.y - hfrom.y, ROWS) * a) * TILE;
  drawWrapped(ctx, sprites.head[snake.dir] || sprites.head.right, hx, hy);
}
