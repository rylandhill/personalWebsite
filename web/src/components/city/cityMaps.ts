import type { CityId } from "@/content/types";

// Top-down, map-like fallback ground for cities that don't have footage yet. Each city gets a
// deterministic (seeded) pixel-art tile that repeats vertically: a main avenue down the
// centre (like the street the footage camera follows), a street grid, roofs, parks, fields
// and water. The tile is an SVG string built once per city and used as a background image.

export const MAP_TILE_W = 1600;
export const MAP_TILE_H = 512;

type Kind = "urban" | "suburban" | "rural";

export type CityMap = {
  id: CityId;
  label: string;
  /** Where the footage flies, shown in the bottom-right corner (omit to show nothing). */
  route?: string;
  kind: Kind;
  land: string;
  road: string;
  avenue: string;
  roofs: string[];
  greens: string[];
  water?: { side: "left" | "right"; width: number; color: string; shore: string };
};

const CITIES: Record<CityId, CityMap> = {
  toronto: {
    id: "toronto",
    label: "Toronto, ON",
    route: "Toronto, Ontario, from Bathurst & Queen to Broadview & Queen",
    kind: "urban",
    land: "#7d8078",
    road: "#5b5d5f",
    avenue: "#4b4d50",
    roofs: ["#9a9a96", "#b4aea2", "#857f78", "#6f8a92", "#a59484", "#c2c0b8", "#5f6f7a"],
    greens: ["#5f8f45", "#6c9b4f"],
    water: { side: "left", width: 230, color: "#3e6fae", shore: "#c9b98a" },
  },
  "west-vancouver": {
    id: "west-vancouver",
    label: "West Vancouver, BC",
    route: "West Vancouver, British Columbia, from Lions Gate Bridge to 26th & Marine",
    kind: "urban",
    land: "#6f8a5a",
    road: "#5f6264",
    avenue: "#4e5154",
    roofs: ["#9fa3a6", "#7c8c94", "#b7b2a6", "#8a7c70", "#6e8796", "#c4c6c2"],
    greens: ["#4f8a43", "#3f7a3a", "#5c9850"],
    water: { side: "left", width: 260, color: "#3a7aa0", shore: "#b9ad86" },
  },
  waterloo: {
    id: "waterloo",
    label: "Waterloo, ON",
    route: "Waterloo, Ontario, from Westmount & Columbia to King & University",
    kind: "suburban",
    land: "#78a453",
    road: "#6c6c6a",
    avenue: "#58595a",
    roofs: ["#8d6b52", "#a4a09a", "#7b5b48", "#b28a68", "#6f7378", "#9c4f3f"],
    greens: ["#6a9a48", "#5a8a3e", "#4b7a34"],
  },
  carmel: {
    id: "carmel",
    label: "Carmel, IN",
    route: "Carmel, Indiana, from Main & Keystone to 131st & Shelborne",
    kind: "suburban",
    land: "#83ad5a",
    road: "#727270",
    avenue: "#5c5d5d",
    roofs: ["#a08870", "#8a8a86", "#b49a78", "#6d5a4c", "#c0b6a4", "#7e8a92"],
    greens: ["#72a24c", "#5f9142", "#4c7d36"],
  },
  collingwood: {
    id: "collingwood",
    label: "Collingwood, ON",
    route: "Collingwood, Ontario, from Lockhart & Hurontario to Georgian Bay",
    kind: "rural",
    land: "#6f9e4c",
    road: "#7a7468",
    avenue: "#66615a",
    roofs: ["#8b5a44", "#a3a09a", "#6e4c3a"],
    greens: ["#7fae55", "#93b85e", "#c2b86a", "#5f8f40", "#a7a659", "#4f7f36"],
    water: { side: "left", width: 300, color: "#3a86ad", shore: "#d6c88e" },
  },
};

export function getCity(id: CityId): CityMap {
  return CITIES[id];
}

function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const tileCache = new Map<CityId, string>();

/** The city's tile as a CSS url() value (data URI). Cached. */
export function mapTileUrl(id: CityId): string {
  const hit = tileCache.get(id);
  if (hit) return hit;
  const svg = buildTile(CITIES[id]);
  const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  tileCache.set(id, url);
  return url;
}

function buildTile(c: CityMap): string {
  const W = MAP_TILE_W;
  const H = MAP_TILE_H;
  const rand = rng([...c.id].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7));
  const pick = <T,>(a: T[]) => a[Math.floor(rand() * a.length)];
  const out: string[] = [];
  const rect = (x: number, y: number, w: number, h: number, fill: string) => {
    if (w > 0 && h > 0) out.push(`<rect x="${Math.round(x)}" y="${Math.round(y)}" width="${Math.round(w)}" height="${Math.round(h)}" fill="${fill}"/>`);
  };

  rect(0, 0, W, H, c.land);

  const block = c.kind === "urban" ? 64 : c.kind === "suburban" ? 128 : 256;
  const street = c.kind === "urban" ? 8 : c.kind === "suburban" ? 8 : 6;
  const avenueW = c.kind === "rural" ? 14 : 22;
  const cx = W / 2;

  // Blocks, laid out outward from the avenue on both sides so it stays centred.
  const perSide = Math.ceil(W / 2 / block) + 1;
  for (let k = 0; k < perSide; k++) {
    for (const bx of [cx + avenueW / 2 + k * block, cx - avenueW / 2 - (k + 1) * block]) {
      for (let by = 0; by < H; by += block) {
        fillBlock(c, bx + street / 2, by + street / 2, block - street, block - street, rand, pick, rect);
      }
    }
  }

  // Street grid (rural: a single country road).
  if (c.kind !== "rural") {
    for (let y = 0; y <= H; y += block) rect(0, y - street / 2, W, street, c.road);
    for (let k = 1; k <= perSide; k++) {
      rect(cx + avenueW / 2 + k * block - street / 2, 0, street, H, c.road);
      rect(cx - avenueW / 2 - k * block - street / 2, 0, street, H, c.road);
    }
  } else {
    rect(0, H * 0.5 - 3, W, 6, c.road);
  }

  // The central avenue with a dashed centre line.
  rect(cx - avenueW / 2, 0, avenueW, H, c.avenue);
  for (let y = 0; y < H; y += 32) rect(cx - 1, y + 4, 2, 14, "#d8d2b0");

  // Water along one side, with a sandy shore.
  if (c.water) {
    const w = c.water;
    const x0 = w.side === "left" ? 0 : W - w.width;
    rect(x0, 0, w.width, H, w.color);
    const shoreX = w.side === "left" ? w.width : W - w.width - 10;
    rect(shoreX, 0, 10, H, w.shore);
    for (let i = 0; i < 18; i++) {
      rect(x0 + rand() * (w.width - 40), rand() * H, 24 + rand() * 30, 2, "rgba(255,255,255,0.22)");
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges">${out.join("")}</svg>`;
}

function fillBlock(
  c: CityMap,
  x: number,
  y: number,
  w: number,
  h: number,
  rand: () => number,
  pick: <T>(a: T[]) => T,
  rect: (x: number, y: number, w: number, h: number, fill: string) => void,
) {
  const r = rand();
  if (c.kind === "rural") {
    // Patchwork fields, the odd farmstead.
    const split = rand() < 0.5;
    const k = 0.3 + rand() * 0.4;
    if (split) {
      rect(x, y, w * k, h, pick(c.greens));
      rect(x + w * k, y, w * (1 - k), h, pick(c.greens));
    } else {
      rect(x, y, w, h * k, pick(c.greens));
      rect(x, y + h * k, w, h * (1 - k), pick(c.greens));
    }
    for (let i = 0; i < 6; i++) rect(x + rand() * w, y + rand() * h, 1, h * 0.3, "rgba(0,0,0,0.06)");
    if (rand() < 0.35) rect(x + rand() * (w - 20), y + rand() * (h - 16), 18, 14, pick(c.roofs));
    return;
  }
  if (r < (c.kind === "urban" ? 0.12 : 0.18)) {
    // Park with tree clumps.
    rect(x, y, w, h, c.greens[0]);
    for (let i = 0; i < w / 6; i++) rect(x + rand() * (w - 6), y + rand() * (h - 6), 6, 6, pick(c.greens.slice(1).concat(c.greens[0])));
    return;
  }
  if (c.kind === "urban") {
    // Dense roofs: split the block into 2-4 buildings.
    rect(x, y, w, h, "#8f8f8b");
    const n = 2 + Math.floor(rand() * 3);
    const vertical = rand() < 0.5;
    let acc = 0;
    for (let i = 0; i < n; i++) {
      const part = i === n - 1 ? 1 - acc : (1 - acc) * (0.3 + rand() * 0.4);
      const fill = pick(c.roofs);
      if (vertical) rect(x + w * acc + 1, y + 1, w * part - 2, h - 2, fill);
      else rect(x + 1, y + h * acc + 1, w - 2, h * part - 2, fill);
      acc += part;
    }
    if (rand() < 0.4) rect(x + w * 0.3, y + h * 0.3, 8, 8, "rgba(255,255,255,0.18)");
    return;
  }
  // Suburban: lawns, houses along the block edges, trees.
  rect(x, y, w, h, pick(c.greens));
  const houses = 3 + Math.floor(rand() * 3);
  for (let i = 0; i < houses; i++) {
    const hx = x + 6 + (i / houses) * (w - 12);
    rect(hx, y + 6, 16, 12, pick(c.roofs));
    rect(hx + 4, y + h - 20, 16, 12, pick(c.roofs));
  }
  for (let i = 0; i < 6; i++) rect(x + rand() * (w - 8), y + 24 + rand() * (h - 52), 8, 8, c.greens[c.greens.length - 1]);
}
