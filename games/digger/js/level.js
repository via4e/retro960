// Level generation: a chess-like board of square tiles carved into tunnels
import {
  COLS, ROWS, TILE, T, FIELD_W, FIELD_H, mulberry32, clamp,
} from './config.js';
import { getTiles } from './sprites.js';

// Horizontal tunnel rows on the 60x30 tile board (one tile tall each)
const CORRIDOR_ROWS = [2, 8, 14, 20, 26];
// Block columns for horizontal runs: block c covers tiles 1+4c .. 4+4c
const BLOCK_COUNT = 15;
// Vertical shafts sit inside blocks at columns 2 + 4c
const SHAFT_COLS = 14;

const tileKey = (x, y) => y * COLS + x;
const tileDist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

export function generateLevelData(num) {
  const rng = mulberry32(960 + num * 7919);
  const tiles = new Uint8Array(COLS * ROWS).fill(T.DIRT);
  const at = (x, y) => y * COLS + x;
  const inField = (x, y) => x > 0 && y > 0 && x < COLS - 1 && y < ROWS - 1;
  const carve = (x, y) => {
    if (inField(x, y)) tiles[at(x, y)] = T.EMPTY;
  };
  const blockStart = (c) => 1 + c * 4;
  const blockWidth = (c) => (c === BLOCK_COUNT - 1 ? 2 : 4);

  // solid rock border
  for (let x = 0; x < COLS; x++) {
    tiles[at(x, 0)] = T.ROCK;
    tiles[at(x, ROWS - 1)] = T.ROCK;
  }
  for (let y = 0; y < ROWS; y++) {
    tiles[at(0, y)] = T.ROCK;
    tiles[at(COLS - 1, y)] = T.ROCK;
  }

  // --- horizontal tunnels: runs of 4 tiles carved with occasional gaps ---
  for (let ri = 0; ri < CORRIDOR_ROWS.length; ri++) {
    const y = CORRIDOR_ROWS[ri];
    const guaranteed = new Set([0]);
    if (ri === CORRIDOR_ROWS.length - 1) {
      // bottom row always joins the start area to the first shaft
      guaranteed.add(1);
      guaranteed.add(2);
    }
    // one extra guaranteed run per row so every corridor reaches a shaft
    guaranteed.add(1 + Math.floor(rng() * (BLOCK_COUNT - 1)));
    for (let c = 0; c < BLOCK_COUNT; c++) {
      if (guaranteed.has(c) || rng() < 0.84) {
        const x0 = blockStart(c);
        const w = blockWidth(c);
        for (let dx = 0; dx < w; dx++) carve(x0 + dx, y);
      }
    }
  }

  // --- vertical shafts link neighbouring tunnel rows ---
  for (let gi = 0; gi < CORRIDOR_ROWS.length - 1; gi++) {
    const topY = CORRIDOR_ROWS[gi];
    const bottomY = CORRIDOR_ROWS[gi + 1];
    const guaranteed = new Set([0, 1 + Math.floor(rng() * (SHAFT_COLS - 1))]);
    for (let c = 0; c < SHAFT_COLS; c++) {
      if (guaranteed.has(c) || rng() < 0.32) {
        const x = 2 + c * 4;
        for (let y = topY; y <= bottomY; y++) carve(x, y);
      }
    }
  }

  // --- small open pockets for variety and bonus pickups ---
  for (let i = 0; i < 7; i++) {
    const rx = 2 + Math.floor(rng() * (COLS - 6));
    const ry = 2 + Math.floor(rng() * (ROWS - 6));
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) carve(rx + x, ry + y);
  }

  // --- largest connected empty component (walkable tunnel network) ---
  const comp = new Int16Array(COLS * ROWS).fill(-1);
  const largest = [];
  let compId = 0;
  const queue = new Int32Array(COLS * ROWS);
  for (let y = 1; y < ROWS - 1; y++) {
    for (let x = 1; x < COLS - 1; x++) {
      const s = at(x, y);
      if (tiles[s] !== T.EMPTY || comp[s] !== -1) continue;
      let qh = 0;
      let qt = 0;
      queue[qt++] = s;
      comp[s] = compId;
      const list = [];
      while (qh < qt) {
        const cur = queue[qh++];
        list.push(cur);
        const cx = cur % COLS;
        const cy = (cur / COLS) | 0;
        const nb = [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]];
        for (const [nx, ny] of nb) {
          if (nx <= 0 || ny <= 0 || nx >= COLS - 1 || ny >= ROWS - 1) continue;
          const ni = at(nx, ny);
          if (tiles[ni] === T.EMPTY && comp[ni] === -1) {
            comp[ni] = compId;
            queue[qt++] = ni;
          }
        }
      }
      if (list.length > largest.length) {
        largest.length = 0;
        largest.push(...list);
      }
      compId++;
    }
  }

  // --- player start: bottom-left corridor tile of the main network ---
  const targetTx = 10;
  const targetTy = CORRIDOR_ROWS[CORRIDOR_ROWS.length - 1];
  let startTile = largest[0] ?? at(2, CORRIDOR_ROWS[CORRIDOR_ROWS.length - 1]);
  let bestDist = Infinity;
  for (const s of largest) {
    const tx = s % COLS;
    const ty = (s / COLS) | 0;
    const d = (tx - targetTx) ** 2 + (ty - targetTy) ** 2;
    if (d < bestDist) {
      bestDist = d;
      startTile = s;
    }
  }
  const startTx = startTile % COLS;
  const startTy = (startTile / COLS) | 0;
  const start = {
    tx: startTx,
    ty: startTy,
    x: startTx * TILE + TILE / 2,
    y: startTy * TILE + TILE / 2,
  };

  // --- enemies spawn far away from the start, spread apart ---
  const enemyCount = Math.min(6, 2 + Math.floor(num / 2));
  const farPool = largest.filter((s) => {
    const tx = s % COLS;
    const ty = (s / COLS) | 0;
    return tileDist(tx, ty, start.tx, start.ty) >= 12;
  });
  for (let i = farPool.length - 1; i > 0; i--) {
    const j = (rng() * (i + 1)) | 0;
    const t = farPool[i];
    farPool[i] = farPool[j];
    farPool[j] = t;
  }
  const enemySpawns = [];
  const pool = farPool.length ? farPool : largest;
  for (const s of pool) {
    if (enemySpawns.length >= enemyCount) break;
    const tx = s % COLS;
    const ty = (s / COLS) | 0;
    let ok = true;
    for (const e of enemySpawns) {
      if (tileDist(e.tx, e.ty, tx, ty) < 5) { ok = false; break; }
    }
    if (!ok) continue;
    enemySpawns.push({ tx, ty, x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 });
  }

  // --- gold bags embedded in dirt tiles, resting on solid ground ---
  const bagTarget = Math.min(20, 10 + num);
  const bags = [];
  const bagOk = (bx, by) => {
    if (bx < 2 || by < 2 || bx > COLS - 3 || by > ROWS - 4) return false;
    if (tiles[at(bx, by)] !== T.DIRT) return false;
    if (tiles[at(bx, by + 1)] === T.EMPTY) return false;
    if (tileDist(bx, by, start.tx, start.ty) < 4) return false;
    for (const b of bags) {
      if (Math.max(Math.abs(b.tx - bx), Math.abs(b.ty - by)) < 3) return false;
    }
    return true;
  };
  for (let attempt = 0; attempt < 3000 && bags.length < bagTarget; attempt++) {
    const bx = 2 + Math.floor(rng() * (COLS - 5));
    const by = 2 + Math.floor(rng() * (ROWS - 6));
    if (bagOk(bx, by)) bags.push({ tx: bx, ty: by });
  }
  // guarantee at least one bag if the random placement was unlucky
  if (!bags.length) {
    outer: for (let y = 2; y < ROWS - 3; y++) {
      for (let x = 2; x < COLS - 2; x++) {
        if (bagOk(x, y)) { bags.push({ tx: x, ty: y }); break outer; }
      }
    }
  }

  // --- emerald gems hidden in dirt tiles ---
  const gemTarget = Math.min(6, 2 + Math.floor((num - 1) / 2));
  const gems = [];
  const gemOk = (gx, gy) => {
    if (tiles[at(gx, gy)] !== T.DIRT) return false;
    if (tileDist(gx, gy, start.tx, start.ty) < 5) return false;
    for (const b of bags) {
      if (Math.max(Math.abs(b.tx - gx), Math.abs(b.ty - gy)) < 3) return false;
    }
    for (const g of gems) {
      if (Math.max(Math.abs(g.tx - gx), Math.abs(g.ty - gy)) < 4) return false;
    }
    return true;
  };
  for (let attempt = 0; attempt < 4000 && gems.length < gemTarget; attempt++) {
    const gx = 2 + Math.floor(rng() * (COLS - 4));
    const gy = 2 + Math.floor(rng() * (ROWS - 4));
    if (gemOk(gx, gy)) gems.push({ tx: gx, ty: gy });
  }
  if (!gems.length) {
    outer: for (let y = 2; y < ROWS - 2; y++) {
      for (let x = 2; x < COLS - 2; x++) {
        if (gemOk(x, y)) { gems.push({ tx: x, ty: y }); break outer; }
      }
    }
  }

  // --- one bonus cherry cluster in an open tunnel tile ---
  const bonus = [];
  const occupied = new Set();
  for (const e of enemySpawns) occupied.add(tileKey(e.tx, e.ty));
  const bonusCandidates = largest.filter((s) => {
    const tx = s % COLS;
    const ty = (s / COLS) | 0;
    if (occupied.has(s)) return false;
    if (tileDist(tx, ty, start.tx, start.ty) < 9) return false;
    // must be a real tunnel tile with at least one open neighbour
    return tiles[at(tx - 1, ty)] === T.EMPTY || tiles[at(tx + 1, ty)] === T.EMPTY ||
      tiles[at(tx, ty - 1)] === T.EMPTY || tiles[at(tx, ty + 1)] === T.EMPTY;
  });
  if (bonusCandidates.length) {
    const s = bonusCandidates[Math.floor(rng() * bonusCandidates.length)];
    bonus.push({ tx: s % COLS, ty: (s / COLS) | 0 });
  } else if (largest.length) {
    // fallback: the reachable tile farthest from the start
    let far = largest[0];
    let fd = -1;
    for (const s of largest) {
      const d = tileDist(s % COLS, (s / COLS) | 0, start.tx, start.ty);
      if (d > fd) { fd = d; far = s; }
    }
    bonus.push({ tx: far % COLS, ty: (far / COLS) | 0 });
  }

  return { num, tiles, start, enemySpawns, bags, gems, bonus, largest };
}

export class Level {
  constructor(num) {
    const d = generateLevelData(num);
    this.num = num;
    this.tiles = d.tiles;
    this.start = d.start;
    this.enemySpawns = d.enemySpawns;
    this.bagSpawns = d.bags;
    this.gemSpawns = d.gems;
    this.bonusSpawns = d.bonus;
    this.dirty = [];
    this.canvas = document.createElement('canvas');
    this.canvas.width = FIELD_W;
    this.canvas.height = FIELD_H;
    this.ctx = this.canvas.getContext('2d');
    this.renderAll();
  }

  get(x, y) {
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return T.ROCK;
    return this.tiles[y * COLS + x];
  }

  set(x, y, v) {
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return false;
    const i = y * COLS + x;
    if (this.tiles[i] === v) return false;
    this.tiles[i] = v;
    this.dirty.push(x, y);
    return true;
  }

  // Dig a single dirt tile; returns true when it was dirt and is now empty.
  dig(x, y) {
    if (x <= 0 || y <= 0 || x >= COLS - 1 || y >= ROWS - 1) return false;
    if (this.get(x, y) !== T.DIRT) return false;
    this.set(x, y, T.EMPTY);
    return true;
  }

  digRect(x, y, w, h) {
    const tx0 = clamp(Math.floor(x / TILE), 1, COLS - 2);
    const tx1 = clamp(Math.floor((x + w - 1) / TILE), 1, COLS - 2);
    const ty0 = clamp(Math.floor(y / TILE), 1, ROWS - 2);
    const ty1 = clamp(Math.floor((y + h - 1) / TILE), 1, ROWS - 2);
    const dug = [];
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        if (this.dig(tx, ty)) dug.push({ x: tx, y: ty });
      }
    }
    return dug;
  }

  renderAll() {
    const ctx = this.ctx;
    const tiles = getTiles();
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        this.drawTile(ctx, x, y, tiles);
      }
    }
  }

  drawTile(ctx, x, y, tiles = getTiles()) {
    const v = this.get(x, y);
    if (v === T.ROCK) {
      ctx.drawImage(tiles.rock, x * TILE, y * TILE);
    } else if (v === T.DIRT) {
      ctx.drawImage(tiles.dirt[(x * 7 + y * 13) % 4], x * TILE, y * TILE);
    } else {
      ctx.drawImage(tiles.empty, x * TILE, y * TILE);
    }
  }

  flush() {
    if (!this.dirty.length) return;
    const tiles = getTiles();
    for (let i = 0; i < this.dirty.length; i += 2) {
      this.drawTile(this.ctx, this.dirty[i], this.dirty[i + 1], tiles);
    }
    this.dirty.length = 0;
  }
}
