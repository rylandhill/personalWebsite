// Blocky, top-down cloud shapes, generated procedurally (no game assets).
//
// A cloud is a coarse grid of square cells. Each cell's "density" is two octaves of seeded
// value noise plus an elliptical falloff; cells above a threshold are filled. Content clouds
// also get a solid core (room for the label), keep only the blob connected to the centre and
// have their holes filled, so they read as one clickable shape.
//
// Output is SVG path data in cell units (1 cell = 1 user unit), cached per seed, so a shape
// is computed once per page load and never per frame. Deterministic: server and client agree.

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

/** Lattice value noise in 0..1 with smoothstep interpolation. */
function valueNoise(seed: number, scale: number) {
  const cache = new Map<number, number>();
  const at = (ix: number, iy: number) => {
    const k = ix * 7919 + iy * 104729;
    let v = cache.get(k);
    if (v === undefined) {
      v = seededRandom(seed ^ Math.imul(ix + 1013, 0x27d4eb2d) ^ Math.imul(iy + 7, 0x165667b1))();
      cache.set(k, v);
    }
    return v;
  };
  const s = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const fx = x / scale;
    const fy = y / scale;
    const ix = Math.floor(fx);
    const iy = Math.floor(fy);
    const tx = s(fx - ix);
    const ty = s(fy - iy);
    const a = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * tx;
    const b = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * tx;
    return a + (b - a) * ty;
  };
}

export type CloudShape = {
  cols: number;
  rows: number;
  /** Every filled cell (one path of row runs). */
  body: string;
  /** Filled cells whose four neighbours are filled too: the lighter top face. */
  inner: string;
};

export type ShapeOptions = {
  cols: number;
  rows: number;
  /** Solid centre, single connected blob, holes filled (for labelled content clouds). */
  solid?: boolean;
  /** Higher = more cells. Default 0.5. */
  fill?: number;
};

const shapeCache = new Map<string, CloudShape>();

export function cloudShape(seed: string, o: ShapeOptions): CloudShape {
  const key = `${seed}|${o.cols}|${o.rows}|${o.solid ? 1 : 0}|${o.fill ?? 0.5}`;
  const hit = shapeCache.get(key);
  if (hit) return hit;

  const { cols, rows } = o;
  const h = hashString(seed);
  const n1 = valueNoise(h, Math.max(3, Math.min(cols, rows) / 2.6));
  const n2 = valueNoise(h ^ 0x9e3779b9, 2.2);
  const threshold = 1 - (o.fill ?? 0.5);
  const grid: boolean[] = new Array(cols * rows).fill(false);
  const cx = (cols - 1) / 2;
  const cy = (rows - 1) / 2;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const ex = (x - cx) / (cols / 2);
      const ey = (y - cy) / (rows / 2);
      const r = Math.sqrt(ex * ex + ey * ey);
      const falloff = 1 - r;
      const d = falloff + (n1(x, y) - 0.5) * 0.9 + (n2(x, y) - 0.5) * 0.4;
      let on = d > threshold * 0.7;
      if (o.solid && r < 0.5) on = true;
      grid[y * cols + x] = on;
    }
  }

  if (o.solid) {
    keepCentreBlob(grid, cols, rows);
    fillHoles(grid, cols, rows);
  }

  const filled = (x: number, y: number) => x >= 0 && y >= 0 && x < cols && y < rows && grid[y * cols + x];
  const shape: CloudShape = {
    cols,
    rows,
    body: runs(cols, rows, (x, y) => filled(x, y)),
    inner: runs(
      cols,
      rows,
      (x, y) => filled(x, y) && filled(x - 1, y) && filled(x + 1, y) && filled(x, y - 1) && filled(x, y + 1),
    ),
  };
  shapeCache.set(key, shape);
  return shape;
}

function runs(cols: number, rows: number, on: (x: number, y: number) => boolean): string {
  let d = "";
  for (let y = 0; y < rows; y++) {
    let x = 0;
    while (x < cols) {
      if (!on(x, y)) {
        x++;
        continue;
      }
      const start = x;
      while (x < cols && on(x, y)) x++;
      d += `M${start} ${y}h${x - start}v1h${start - x}z`;
    }
  }
  return d;
}

function flood(grid: boolean[], cols: number, rows: number, starts: number[], match: boolean): Uint8Array {
  const seen = new Uint8Array(cols * rows);
  const stack = starts.filter((i) => grid[i] === match);
  stack.forEach((i) => (seen[i] = 1));
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % cols;
    const y = (i - x) / cols;
    const nb = [x > 0 ? i - 1 : -1, x < cols - 1 ? i + 1 : -1, y > 0 ? i - cols : -1, y < rows - 1 ? i + cols : -1];
    for (const j of nb) {
      if (j < 0 || seen[j] || grid[j] !== match) continue;
      seen[j] = 1;
      stack.push(j);
    }
  }
  return seen;
}

function keepCentreBlob(grid: boolean[], cols: number, rows: number) {
  const centre = Math.floor(rows / 2) * cols + Math.floor(cols / 2);
  const seen = flood(grid, cols, rows, [centre], true);
  for (let i = 0; i < grid.length; i++) if (!seen[i]) grid[i] = false;
}

function fillHoles(grid: boolean[], cols: number, rows: number) {
  const border: number[] = [];
  for (let x = 0; x < cols; x++) border.push(x, (rows - 1) * cols + x);
  for (let y = 0; y < rows; y++) border.push(y * cols, y * cols + cols - 1);
  const outside = flood(grid, cols, rows, border, false);
  for (let i = 0; i < grid.length; i++) if (!grid[i] && !outside[i]) grid[i] = true;
}
