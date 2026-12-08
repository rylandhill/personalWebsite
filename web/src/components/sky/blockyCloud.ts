// Blocky, top-down cloud shapes cut from Minecraft's own cloud texture (clouds.png, a 256x256
// 1-bit map that wraps around like a torus; see mcCloudMap.ts and scripts/extract-mc-clouds.mjs).
//
//  - Ambient/edge clouds take a cols x rows window of the map at a seeded spot and keep only the
//    clouds that fit whole inside it, so every edge is a real Minecraft cloud edge.
//  - Content clouds (labelled, clickable) are one of the map's big clouds, holes filled.
//
// Output is SVG path data in cell units (1 cell = 1 user unit), cached per seed, so a shape is
// computed once per page load and never per frame. Deterministic: server and client agree.

import { MC_CLOUD_BITS, MC_CLOUD_H, MC_CLOUD_W } from "./mcCloudMap";

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededRandom(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export type CloudShape = {
  cols: number;
  rows: number;
  /** Every filled cell (one path of row runs). */
  body: string;
};

export type ShapeOptions = {
  cols: number;
  rows: number;
  /** One of the texture's big clouds, holes filled (for labelled content clouds). The shape's
   *  own cols/rows then differ from the requested box; callers fit it in. */
  solid?: boolean;
  /** Ambient windows: target share of filled cells. Default 0.5 (maps to ~30% coverage). */
  fill?: number;
};

// ---- The texture, decoded once -------------------------------------------------------------

const W = MC_CLOUD_W;
const H = MC_CLOUD_H;
let bits: Uint8Array | null = null;
function texture(): Uint8Array {
  if (!bits) {
    const bin = atob(MC_CLOUD_BITS);
    bits = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bits[i] = bin.charCodeAt(i);
  }
  return bits;
}
const wrap = (v: number, m: number) => ((v % m) + m) % m;
function on(x: number, y: number): boolean {
  const i = wrap(y, H) * W + wrap(x, W);
  return ((texture()[i >> 3] >> (7 - (i & 7))) & 1) === 1;
}

type Component = {
  /** Bounding-box origin on the texture (wrapped) and size. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Cells relative to the bbox origin. */
  cells: [number, number][];
};

let components: Component[] | null = null;
/** Connected clouds on the wrapping map (4-neighbour), biggest first. */
function allComponents(): Component[] {
  if (components) return components;
  const seen = new Uint8Array(W * H);
  const list: Component[] = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!on(x, y) || seen[y * W + x]) continue;
      seen[y * W + x] = 1;
      const cells: [number, number][] = [];
      const stack: [number, number][] = [[x, y]];
      while (stack.length) {
        const [cx, cy] = stack.pop()!;
        cells.push([cx, cy]);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx;
          const ny = cy + dy;
          const k = wrap(ny, H) * W + wrap(nx, W);
          if (seen[k] || !on(nx, ny)) continue;
          seen[k] = 1;
          stack.push([nx, ny]);
        }
      }
      const minX = Math.min(...cells.map((c) => c[0]));
      const minY = Math.min(...cells.map((c) => c[1]));
      const maxX = Math.max(...cells.map((c) => c[0]));
      const maxY = Math.max(...cells.map((c) => c[1]));
      list.push({
        x: wrap(minX, W),
        y: wrap(minY, H),
        w: maxX - minX + 1,
        h: maxY - minY + 1,
        cells: cells.map(([cx, cy]) => [cx - minX, cy - minY]),
      });
    }
  }
  list.sort((a, b) => b.cells.length - a.cells.length);
  return (components = list);
}

// ---- Shapes --------------------------------------------------------------------------------

const shapeCache = new Map<string, CloudShape>();

export function cloudShape(seed: string, o: ShapeOptions): CloudShape {
  const key = `${seed}|${o.cols}|${o.rows}|${o.solid ? 1 : 0}|${o.fill ?? 0.5}`;
  const hit = shapeCache.get(key);
  if (hit) return hit;
  const shape = o.solid ? bigCloud(seed, o) : windowCloud(seed, o);
  shapeCache.set(key, shape);
  return shape;
}

/** One of the texture's big clouds whose proportions suit the requested box. */
function bigCloud(seed: string, o: ShapeOptions): CloudShape {
  const want = o.cols / o.rows;
  const big = allComponents()
    .slice(0, 24)
    .filter((c) => c.w / c.h > want * 0.6 && c.w / c.h < want * 1.9 && c.cells.length >= 150);
  const pool = big.length ? big : allComponents().slice(0, 8);
  const c = pool[hashString(seed) % pool.length];
  const grid = new Array<boolean>(c.w * c.h).fill(false);
  for (const [x, y] of c.cells) grid[y * c.w + x] = true;
  fillHoles(grid, c.w, c.h);
  return { cols: c.w, rows: c.h, body: runs(c.w, c.h, (x, y) => grid[y * c.w + x]) };
}

/** A window of the map holding only the clouds that fit whole inside it. */
function windowCloud(seed: string, o: ShapeOptions): CloudShape {
  const { cols, rows } = o;
  const rand = seededRandom(hashString(seed));
  const target = 0.18 + 0.24 * (o.fill ?? 0.5);
  let best: { grid: boolean[]; score: number } | null = null;
  for (let attempt = 0; attempt < 16; attempt++) {
    const ox = Math.floor(rand() * W);
    const oy = Math.floor(rand() * H);
    const grid = new Array<boolean>(cols * rows).fill(false);
    let filled = 0;
    let biggest = 0;
    for (const c of allComponents()) {
      const rx = wrap(c.x - ox, W);
      const ry = wrap(c.y - oy, H);
      if (rx + c.w > cols || ry + c.h > rows) continue;
      for (const [x, y] of c.cells) grid[(ry + y) * cols + rx + x] = true;
      filled += c.cells.length;
      biggest = Math.max(biggest, c.cells.length);
    }
    // Prefer windows near the target coverage that hold at least one sizeable cloud.
    const score = Math.abs(filled / (cols * rows) - target) + (biggest < (cols * rows) / 10 ? 0.5 : 0);
    if (!best || score < best.score) best = { grid, score };
  }
  const g = best!.grid;
  return { cols, rows, body: runs(cols, rows, (x, y) => g[y * cols + x]) };
}

function runs(cols: number, rows: number, isOn: (x: number, y: number) => boolean): string {
  let d = "";
  for (let y = 0; y < rows; y++) {
    let x = 0;
    while (x < cols) {
      if (!isOn(x, y)) {
        x++;
        continue;
      }
      const start = x;
      while (x < cols && isOn(x, y)) x++;
      d += `M${start} ${y}h${x - start}v1h${start - x}z`;
    }
  }
  return d;
}

function fillHoles(grid: boolean[], cols: number, rows: number) {
  const outside = new Uint8Array(cols * rows);
  const stack: number[] = [];
  const push = (i: number) => {
    if (!grid[i] && !outside[i]) {
      outside[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < cols; x++) {
    push(x);
    push((rows - 1) * cols + x);
  }
  for (let y = 0; y < rows; y++) {
    push(y * cols);
    push(y * cols + cols - 1);
  }
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % cols;
    const y = (i - x) / cols;
    if (x > 0) push(i - 1);
    if (x < cols - 1) push(i + 1);
    if (y > 0) push(i - cols);
    if (y < rows - 1) push(i + cols);
  }
  for (let i = 0; i < grid.length; i++) if (!grid[i] && !outside[i]) grid[i] = true;
}
