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
  /** Solid clouds: force a filled block in the middle, as fractions [w, h] of the requested
   *  box (cols x rows), so a label there always sits on white. Clamped to the shape's own
   *  bounds; the rest of the outline is the texture's own. */
  core?: [number, number];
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
  const key = `${seed}|${o.cols}|${o.rows}|${o.solid ? 1 : 0}|${o.fill ?? 0.5}|${o.core?.join(",") ?? ""}`;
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
  if (o.core) {
    // The shape is scaled by k to fit the box (see BlockCloud), so box cells = shape cells * k.
    const k = Math.min(o.cols / c.w, o.rows / c.h);
    // A blocky superellipse (|x|^2.5 + |y|^2.5 <= 1) rather than a rectangle, so the sides
    // step in like a cloud's instead of running straight. Its half-axes are 2^(1/2.5) = 1.32x
    // the label box's, which puts the box's corners on the curve: the label stays covered.
    const hw = ((o.core[0] * o.cols) / k / 2) * 1.32;
    const hh = ((o.core[1] * o.rows) / k / 2) * 1.32;
    for (let y = 0; y < c.h; y++) {
      for (let x = 0; x < c.w; x++) {
        const u = (x + 0.5 - c.w / 2) / hw;
        const v = (y + 0.5 - c.h / 2) / hh;
        if (Math.abs(u) ** 2.5 + Math.abs(v) ** 2.5 <= 1) grid[y * c.w + x] = true;
      }
    }
  }
  fillOut(grid, c.w, c.h, 0);
  return { cols: c.w, rows: c.h, body: runs(c.w, c.h, (x, y) => grid[y * c.w + x]) };
}

/** A window of the map holding only the clouds that fit whole inside it. */
function windowCloud(seed: string, o: ShapeOptions): CloudShape {
  const { cols, rows } = o;
  const rand = seededRandom(hashString(seed));
  const target = 0.3 + 0.3 * (o.fill ?? 0.5);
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
  fillOut(g, cols, rows, 6);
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

/**
 * Make a cloud read as one full mass while keeping its blocky outline: close gaps up to ~2
 * cells (dilate then erode by one cell, 8-neighbour), fill enclosed holes, smooth one-cell
 * spurs and notches, and drop specks smaller than `minSpeck` cells (0 = keep all).
 */
function fillOut(grid: boolean[], cols: number, rows: number, minSpeck: number) {
  const at = (g: boolean[], x: number, y: number) => x >= 0 && y >= 0 && x < cols && y < rows && g[y * cols + x];
  const step = (g: boolean[], keep: (x: number, y: number) => boolean) => {
    const out = new Array<boolean>(cols * rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) out[y * cols + x] = keep(x, y);
    return out;
  };
  const any8 = (g: boolean[], x: number, y: number) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (at(g, x + dx, y + dy)) return true;
    return false;
  };
  const all8 = (g: boolean[], x: number, y: number) => {
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        // Off-grid counts as filled so erosion doesn't eat cells along the window edge.
        if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !g[ny * cols + nx]) return false;
      }
    return true;
  };
  const dilated = step(grid, (x, y) => any8(grid, x, y));
  let g = step(dilated, (x, y) => all8(dilated, x, y));
  for (let i = 0; i < g.length; i++) g[i] = g[i] || grid[i];
  fillHoles(g, cols, rows);
  for (let pass = 0; pass < 2; pass++) {
    const n4 = (x: number, y: number) =>
      +at(g, x - 1, y) + +at(g, x + 1, y) + +at(g, x, y - 1) + +at(g, x, y + 1);
    const cur = g;
    g = step(cur, (x, y) => (at(cur, x, y) ? n4(x, y) >= 2 : n4(x, y) >= 3));
  }
  if (minSpeck > 0) dropSpecks(g, cols, rows, minSpeck);
  for (let i = 0; i < grid.length; i++) grid[i] = g[i];
}

function dropSpecks(grid: boolean[], cols: number, rows: number, min: number) {
  const seen = new Uint8Array(cols * rows);
  for (let i = 0; i < grid.length; i++) {
    if (!grid[i] || seen[i]) continue;
    const comp: number[] = [];
    const stack = [i];
    seen[i] = 1;
    while (stack.length) {
      const j = stack.pop()!;
      comp.push(j);
      const x = j % cols;
      const y = (j - x) / cols;
      const nb = [x > 0 ? j - 1 : -1, x < cols - 1 ? j + 1 : -1, y > 0 ? j - cols : -1, y < rows - 1 ? j + cols : -1];
      for (const k of nb) {
        if (k < 0 || seen[k] || !grid[k]) continue;
        seen[k] = 1;
        stack.push(k);
      }
    }
    if (comp.length < min) for (const j of comp) grid[j] = false;
  }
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
