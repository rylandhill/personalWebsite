import type { CloudNode } from "@/content/types";

// Pure graph helpers for the cloud workflow: edge resolution, layout and navigation.

export type PlacedNode = {
  node: CloudNode;
  /** Workflow step (longest path from the first cloud). Higher layers sit further UP the sky. */
  layer: number;
  /** Index among the clouds sharing this layer, 0-based. */
  lane: number;
  /** Layout position in abstract units: 1 unit = one cloud spacing. y grows downward. */
  ux: number;
  uy: number;
};

export type SkyGraph = {
  nodes: CloudNode[];
  byId: Map<string, PlacedNode>;
  placed: PlacedNode[];
  /** Outgoing edges (only ids that exist). */
  out: Map<string, string[]>;
  /** Incoming edges. */
  inbound: Map<string, string[]>;
  /** BFS parent, used for the breadcrumb trail. */
  parent: Map<string, string | null>;
  /** Reading order: layer, then lane. */
  order: string[];
  edges: [string, string][];
  layers: number;
};

/** Lateral spacing between clouds that share a layer, in units. */
const LANE = 1.15;

/*
 * Layout: the sky is seen from directly above and the wind (like the city footage) runs
 * from the top of the screen to the bottom. The workflow therefore climbs: each step forward
 * sits one unit ABOVE the last, so travelling to the next cloud moves the camera up and the
 * whole scene streams downward, the same way as the wind and the footage.
 *
 * Layers are longest-path depths over the edge graph (back edges ignored), so every forward
 * edge points upward and a linear workflow becomes a single column with a gentle sway.
 */
export function buildGraph(nodes: CloudNode[]): SkyGraph {
  const ids = new Set(nodes.map((n) => n.id));
  const out = new Map<string, string[]>();
  const inbound = new Map<string, string[]>();
  nodes.forEach((n, i) => {
    const targets =
      n.next !== undefined
        ? n.next.filter((t) => ids.has(t) && t !== n.id)
        : i + 1 < nodes.length
          ? [nodes[i + 1].id]
          : [];
    out.set(n.id, targets);
    if (!inbound.has(n.id)) inbound.set(n.id, []);
    for (const t of targets) {
      const list = inbound.get(t) ?? [];
      list.push(n.id);
      inbound.set(t, list);
    }
  });

  // BFS parents (breadcrumb trail) from the first cloud; unreachable clouds start new trees.
  const parent = new Map<string, string | null>();
  for (const n of nodes) {
    if (parent.has(n.id)) continue;
    parent.set(n.id, null);
    const queue = [n.id];
    while (queue.length) {
      const id = queue.shift()!;
      for (const t of out.get(id) ?? []) {
        if (parent.has(t)) continue;
        parent.set(t, id);
        queue.push(t);
      }
    }
  }

  // Back edges (to an ancestor on the DFS stack) would make cycles; ignore them for layering.
  const back = new Set<string>();
  const state = new Map<string, 1 | 2>();
  const dfs = (id: string) => {
    state.set(id, 1);
    for (const t of out.get(id) ?? []) {
      const st = state.get(t);
      if (st === 1) back.add(`${id}>${t}`);
      else if (!st) dfs(t);
    }
    state.set(id, 2);
  };
  const groupOf = new Map<string, number>();
  let group = 0;
  for (const n of nodes) {
    if (state.has(n.id)) continue;
    const before = new Set(state.keys());
    dfs(n.id);
    for (const k of state.keys()) if (!before.has(k)) groupOf.set(k, group);
    group++;
  }

  // Longest-path layering (relaxation; the graph is tiny), then stack groups upward.
  const layerOf = new Map<string, number>(nodes.map((n) => [n.id, 0]));
  for (let pass = 0; pass < nodes.length; pass++) {
    let changed = false;
    for (const [from, targets] of out) {
      for (const t of targets) {
        if (back.has(`${from}>${t}`) || groupOf.get(from) !== groupOf.get(t)) continue;
        const want = layerOf.get(from)! + 1;
        if (want > layerOf.get(t)!) {
          layerOf.set(t, want);
          changed = true;
        }
      }
    }
    if (!changed) break;
  }
  let offset = 0;
  for (let g = 0; g < group; g++) {
    const members = nodes.filter((n) => groupOf.get(n.id) === g);
    for (const m of members) layerOf.set(m.id, layerOf.get(m.id)! + offset);
    offset = Math.max(...members.map((m) => layerOf.get(m.id)!)) + 1;
  }

  const layerLists = new Map<number, CloudNode[]>();
  for (const n of nodes) {
    const l = layerOf.get(n.id)!;
    const list = layerLists.get(l) ?? [];
    list.push(n);
    layerLists.set(l, list);
  }

  const byId = new Map<string, PlacedNode>();
  const placed: PlacedNode[] = [];
  const order: string[] = [];
  [...layerLists.keys()]
    .sort((a, b) => a - b)
    .forEach((l) => {
      const list = layerLists.get(l)!;
      list.forEach((node, lane) => {
        // The path leans right as it climbs, so the cloud below (the way back) always sits to
        // the lower left, clear of the route caption in the bottom-right corner; a small sway
        // keeps it from looking like a ruler line.
        const sway = l * 0.24 + Math.sin(l * 1.7 + 0.4) * 0.06;
        const p: PlacedNode = {
          node,
          layer: l,
          lane,
          ux: (lane - (list.length - 1) / 2) * LANE + sway,
          uy: -l,
        };
        byId.set(node.id, p);
        placed.push(p);
        order.push(node.id);
      });
    });

  // The breadcrumb follows the climb: prefer a parent exactly one layer below.
  for (const p of placed) {
    const below = (inbound.get(p.node.id) ?? []).find((q) => layerOf.get(q) === p.layer - 1);
    if (below) parent.set(p.node.id, below);
  }

  const edges: [string, string][] = [];
  for (const [from, targets] of out) for (const t of targets) edges.push([from, t]);

  return { nodes, byId, placed, out, inbound, parent, order, edges, layers: offset };
}

export function nextOf(g: SkyGraph, id: string): string | null {
  return g.out.get(id)?.[0] ?? null;
}

/** Previous cloud: where we came from if that is a parent, else the first parent, else reading order. */
export function prevOf(g: SkyGraph, id: string, cameFrom: string | null): string | null {
  const parents = g.inbound.get(id) ?? [];
  if (cameFrom && parents.includes(cameFrom)) return cameFrom;
  // Prefer the parent one step below (the cloud you would have come from by "next").
  const layer = g.byId.get(id)?.layer ?? 0;
  const below = parents.filter((p) => g.byId.get(p)!.layer === layer - 1);
  if (below.length) return below[0];
  const bfsParent = g.parent.get(id);
  if (bfsParent) return bfsParent;
  if (parents.length) return parents[0];
  const i = g.order.indexOf(id);
  return i > 0 ? g.order[i - 1] : null;
}

/** Root-to-node trail for the breadcrumb. */
export function trailTo(g: SkyGraph, id: string): string[] {
  const trail: string[] = [];
  let cur: string | null | undefined = id;
  const seen = new Set<string>();
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    trail.unshift(cur);
    cur = g.parent.get(cur);
  }
  return trail;
}
