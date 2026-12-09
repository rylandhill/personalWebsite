"use client";

import {
  type ReactNode,
  type RefObject,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { CloudNode } from "@/content/types";
import { CityBackdrop, FootageCredit } from "@/components/city/CityBackdrop";
import { getCity } from "@/components/city/cityMaps";
import { buildGraph, nextOf, prevOf, type SkyGraph } from "./graph";
import { getHash, pushHash, useHash, useReducedMotion } from "./hashStore";
import { createFrameStore, type FrameStore } from "./frameStore";
import { BlockCloud } from "./BlockCloud";
import { seededRandom } from "./blockyCloud";
import { SkyIcon } from "./icons";
import { SkyPanel } from "./SkyPanel";
import { SkyNav } from "./SkyNav";
import { EdgeClouds } from "./EdgeClouds";
import { HideToggle } from "./HideToggle";
import { SocialLinks } from "./SocialLinks";
import { RouteCaption } from "./RouteCaption";
import { SAT_ART, SAT_COVER, satCore, satCoverCore, sectionCore, topicSeed } from "./topicLook";

/*
 * How the sky works
 * -----------------
 * Everything is seen from directly above: the city (footage or map) is the ground, and
 * blocky clouds float between it and the viewer. The wind, like the footage, runs from the
 * top of the screen to the bottom.
 *
 * Clouds live in an abstract layout space (1 unit = one cloud spacing; see graph.ts). The
 * workflow climbs: the next cloud sits ABOVE the current one, so a hop moves the camera up
 * and the whole scene streams downward with the wind. Every animation frame one loop:
 *   - eases the camera toward the focused cloud, rising a little mid-hop (everything
 *     shrinks slightly toward the centre, then settles back),
 *   - converts each cloud's (unit - camera) offset into screen px and writes a transform
 *     (translate + scale: the focused cloud grows to frame the panel),
 *   - moves the ambient cloud layers: low clouds small and slow, high clouds big and fast
 *     (both with the wind and with camera parallax),
 *   - publishes { city, drift, progress } to the city backdrop.
 * All per-frame work is direct style writes of transform/opacity on refs: React only
 * re-renders when the focused cloud changes or the panel opens (plus the backdrop, which
 * subscribes to the frame store). Cloud shapes are generated once (BlockCloud is memoised).
 */

// Content cloud footprint: COLS x ROWS cells of CELL px at scale 1.
const COLS = 24;
const ROWS = 16;
const CELL = 12.5;
const CLOUD_W = COLS * CELL;
const CLOUD_H = ROWS * CELL;

// Wind speeds (px/s, toward the bottom of the screen) and camera parallax per layer.
const GROUND = { wind: 9, parallax: 0.3 };
const LOW = { wind: 20, parallax: 0.6 };
const HIGH = { wind: 52, parallax: 1.7 };
// Diving into a topic cloud: the camera drops below the section's cloud. The ground zooms to
// TOPIC_DEPTH; everything at or above the section's height (section clouds, the high ambient
// layer, the edge clouds) spreads out from the screen centre by up to PASS_SPREAD and fades,
// so it flies past the viewer and off the screen.
const TOPIC_DEPTH = 1.3;
const PASS_SPREAD = 3;
// A focused section with topics draws its cloud art this much bigger than its box (and its
// label), so the title, city and tagline sit well inside the cloud.
const TOPIC_ART = 1.4;
// ...and never smaller than this, even far away: its filled middle is sized for this scale,
// so it stays a modest block at 1.4x while the shrunk label still sits on white.
const TOPIC_ART_FAR = 1.2;


type Vec = { x: number; y: number };

type Metrics = {
  vw: number;
  vh: number;
  sx: number; // px per unit, x
  sy: number; // px per unit, y
  ax: number; // camera anchor on screen
  ay: number;
  focusScale: number;
  farScale: number;
  /** Scale of a focused section cloud that has topics (it shows just its title). */
  secScale: number;
  /** Scale of an unfocused topic cloud. */
  satScale: number;
  mobile: boolean;
};

function measure(): Metrics {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const mobile = vw < 640;
  if (mobile) {
    return {
      vw, vh, mobile,
      sx: vw * 0.42,
      sy: Math.max(170, vh * 0.27),
      ax: vw / 2,
      ay: vh * 0.155,
      focusScale: Math.min(1.15, (vw - 24) / CLOUD_W),
      farScale: 0.62,
      secScale: Math.min(1.05, (vw - 24) / (CLOUD_W * TOPIC_ART)),
      satScale: Math.min(0.56, (vw / 2 - 20) / (CLOUD_W * SAT_ART)),
    };
  }
  // The focused cloud frames the panel (see .sky-panel in globals.css for its size).
  const panelW = Math.min(680, vw * 0.92);
  const panelH = Math.min(vh * 0.64, 720);
  return {
    vw, vh, mobile,
    sx: clamp(vw * 0.32, 260, 460),
    sy: Math.max(240, vh * 0.47),
    ax: vw / 2,
    ay: vh / 2,
    focusScale: Math.max((panelW / CLOUD_W) * 1.3, (panelH / CLOUD_H) * 1.14),
    farScale: 0.66,
    secScale: clamp((vw * 0.3) / CLOUD_W, 0.8, 1.45),
    satScale: 0.62,
  };
}

/*
 * Topic clouds ring their section's cloud. Offsets are worked out in px from the current
 * metrics (so they never overlap the section cloud) and returned in layout units.
 *   Desktop: alternating left / right of the section, stacked in columns.
 *   Mobile: a two-column grid under the section (which sits near the top of the screen).
 */
/** Box scale of the topic clouds of a section with n topics: shrinks so they all fit. */
function satScaleFor(n: number, m: Metrics): number {
  const sec = m.secScale * TOPIC_ART;
  const rows = Math.ceil(n / 2); // two columns either way
  const gap = m.mobile ? 18 : 30;
  const avail = m.mobile
    ? m.vh - m.ay - (CLOUD_H * sec) / 2 - 22 - 56 // below the section, above the credits row
    : m.vh - 80;
  const byHeight = (avail - (rows - 1) * gap) / rows / (CLOUD_H * SAT_ART);
  // Desktop: the outer edge of a side column stays on screen.
  const byWidth = m.mobile ? Infinity : (m.vw / 2 - 60 - (CLOUD_W / 2) * sec) / (CLOUD_W * SAT_ART);
  return Math.max(0.3, Math.min(m.satScale, byHeight, byWidth));
}

function satOffset(i: number, n: number, m: Metrics): Vec {
  const sec = m.secScale * TOPIC_ART; // drawn size of the focused section cloud
  const secH = CLOUD_H * sec;
  const sat = satScaleFor(n, m) * SAT_ART; // drawn size of a topic cloud
  const satW = CLOUD_W * sat;
  const satH = CLOUD_H * sat;
  if (m.mobile) {
    const row = Math.floor(i / 2);
    const alone = n % 2 === 1 && i === n - 1;
    const dx = alone ? 0 : (i % 2 === 0 ? -1 : 1) * (satW / 2 + 10);
    const dy = secH / 2 + 22 + satH / 2 + row * (satH + 22);
    return { x: dx / m.sx, y: dy / m.sy };
  }
  const side = i % 2 === 0 ? -1 : 1;
  const perSide = side < 0 ? Math.ceil(n / 2) : Math.floor(n / 2);
  const row = Math.floor(i / 2);
  const dx = side * ((CLOUD_W / 2) * (sec + sat) + 48);
  const dy = (row - (perSide - 1) / 2) * (satH + 30);
  return { x: dx / m.sx, y: dy / m.sy };
}

/** A hash ("about" or "about/bio") as a valid key, or null. */
function parseKey(g: SkyGraph, hash: string): string | null {
  const [sec, topic] = hash.split("/");
  const p = g.byId.get(sec);
  if (!p) return null;
  if (topic && p.node.topics?.some((t) => t.id === topic)) return `${sec}/${topic}`;
  return sec;
}

/** Layout position of a key: a section, or one of its topics. */
function keyPos(g: SkyGraph, key: string, m: Metrics): Vec | null {
  const [sec, topic] = key.split("/");
  const p = g.byId.get(sec);
  if (!p) return null;
  if (!topic) return { x: p.ux, y: p.uy };
  const topics = p.node.topics ?? [];
  const i = topics.findIndex((t) => t.id === topic);
  if (i < 0) return { x: p.ux, y: p.uy };
  const o = satOffset(i, topics.length, m);
  return { x: p.ux + o.x, y: p.uy + o.y };
}

/** Ref callback that files an element under `key` in a ref'd Map (removed on unmount). */
function setRef(map: RefObject<Map<string, HTMLElement>>, key: string) {
  return (el: HTMLElement | null) => {
    if (el) map.current.set(key, el);
    else map.current.delete(key);
  };
}

const hasTopics = (n: CloudNode) => (n.topics?.length ?? 0) > 0;
// Drawn as a titled cloud (title, city, tagline, link; no section panel): has topics or a link.
const titled = (n: CloudNode) => hasTopics(n) || !!n.link;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const mod = (n: number, m: number) => ((n % m) + m) % m;

type Engine = {
  init: boolean;
  cam: Vec;
  from: Vec;
  /** Target key: a section id, or "section/topic". Its position is re-read every frame. */
  toKey: string;
  /** The cloud the current hop left from (nearest to the camera when it started). */
  fromKey: string;
  t0: number;
  dur: number;
  travelling: boolean;
  arrivedFired: boolean;
  progress: number;
  /** 1 at rest, dips below 1 mid-hop (the camera rises). */
  zoom: number;
  /** How far the camera rises on this hop (less for a hop within one section). */
  dip: number;
  /** Ground zoom now, and where the current hop started it from. */
  depth: number;
  depthFrom: number;
  /** Topic-cloud visibility per section, eased 0..1. */
  satVis: Map<string, number>;
  wind: number; // seconds of wind accumulated
  dirty: boolean;
  m: Metrics | null;
  last: number;
};

type Ambient = { x: number; y: number; cols: number; rows: number; cell: number; o: number; seed: string };

function makeAmbient(
  count: number,
  seed: number,
  size: { cols: [number, number]; cell: [number, number]; o: [number, number] },
): Ambient[] {
  const rand = seededRandom(seed);
  const lerp = ([a, b]: [number, number]) => a + rand() * (b - a);
  return Array.from({ length: count }, (_, i) => {
    const cols = Math.round(lerp(size.cols));
    return {
      x: (i + rand() * 0.8) / count,
      y: rand(),
      cols,
      rows: Math.max(5, Math.round(cols * (0.5 + rand() * 0.2))),
      cell: Math.round(lerp(size.cell)),
      o: Math.round(lerp(size.o) * 100) / 100,
      seed: `amb-${seed}-${i}`,
    };
  });
}

const lowClouds = makeAmbient(12, 11, { cols: [12, 20], cell: [8, 10], o: [0.8, 0.94] });
const highClouds = makeAmbient(6, 29, { cols: [18, 30], cell: [18, 26], o: [0.5, 0.66] });
const extent = (list: Ambient[]) => ({
  w: Math.max(...list.map((c) => c.cols * c.cell)),
  h: Math.max(...list.map((c) => c.rows * c.cell)),
});
const LOW_EXT = extent(lowClouds);
const HIGH_EXT = extent(highClouds);


export function SkyScene({
  clouds,
  contents,
}: {
  clouds: CloudNode[];
  /** Rendered panel content per key: section id, or "section/topic" (server-rendered). */
  contents: Record<string, ReactNode>;
}) {
  const graph = useMemo(() => buildGraph(clouds), [clouds]);
  const hash = useHash();
  const reduced = useReducedMotion();
  // The hash is "section" or "section/topic".
  const focusKey = parseKey(graph, hash) ?? graph.order[0];
  const focusedId = focusKey.split("/")[0];
  const focused = graph.byId.get(focusedId)!;
  const topic = focusKey.includes("/")
    ? focused.node.topics!.find((t) => t.id === focusKey.split("/")[1])!
    : null;

  const [arrivedKey, setArrivedKey] = useState<string | null>(null);
  // The key whose content the panel shows: the last one landed on. Unlike arrivedKey it is
  // not cleared when a new hop starts, so the closing panel fades out with its own content.
  const [shownKey, setShownKey] = useState<string | null>(null);
  // A new target (click, keys, or browser Back/Forward mid-flight) cancels any earlier arrival:
  // otherwise going back to the cloud you just left re-opens its panel at once while the
  // camera is still flying there, and the cloud shows twice until the two meet.
  const [targetKey, setTargetKey] = useState(focusKey);
  if (targetKey !== focusKey) {
    setTargetKey(focusKey);
    setArrivedKey(null);
  }
  const [store] = useState<FrameStore>(() =>
    createFrameStore({ city: focused.node.city, drift: { x: 0, y: 0 }, progress: 1, depth: 1 }),
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const cloudEls = useRef(new Map<string, HTMLElement>());
  const labelEls = useRef(new Map<string, HTMLElement>());
  const extraEls = useRef(new Map<string, HTMLElement>());
  const artEls = useRef(new Map<string, HTMLElement>());
  const satEls = useRef(new Map<string, HTMLElement>());
  const satLabelEls = useRef(new Map<string, HTMLElement>());
  const satArtEls = useRef(new Map<string, HTMLElement>());
  const lowEls = useRef<(HTMLElement | null)[]>([]);
  const highWrap = useRef<HTMLDivElement>(null);
  const edgeWrap = useRef<HTMLDivElement>(null);
  const highEls = useRef<(HTMLElement | null)[]>([]);
  const [cameFrom, setCameFrom] = useState<string | null>(null);
  // "Bare" mode: everything but the city, the hide toggle and the credits fades away.
  const [bare, setBare] = useState(false);
  const engine = useRef<Engine>({
    init: false,
    cam: { x: 0, y: 0 },
    from: { x: 0, y: 0 },
    toKey: focusKey,
    fromKey: focusKey,
    t0: 0,
    dur: 0,
    travelling: false,
    arrivedFired: false,
    progress: 1,
    zoom: 1,
    dip: 0.14,
    depth: 1,
    depthFrom: 1,
    satVis: new Map(),
    wind: 0,
    dirty: true,
    m: null,
    last: 0,
  });
  const graphRef = useRef<SkyGraph>(graph);
  const reducedRef = useRef(reduced);
  useLayoutEffect(() => {
    graphRef.current = graph;
    reducedRef.current = reduced;
    engine.current.dirty = true;
  }, [graph, reduced]);

  // Start a travel (or a cut) whenever the focused cloud changes.
  useLayoutEffect(() => {
    const e = engine.current;
    const g = graphRef.current;
    const m = (e.m ??= measure());
    let key = focusKey;
    if (!e.init) {
      // First mount: honour a deep link immediately (the hash store reports "" during hydration).
      key = parseKey(g, getHash()) ?? key;
    }
    const target = keyPos(g, key, m)!;
    const dist = Math.hypot(target.x - e.cam.x, target.y - e.cam.y);
    const sameSection = key.split("/")[0] === e.toKey.split("/")[0];
    e.toKey = key;
    e.dirty = true;
    if (!e.init || reducedRef.current || (dist < 1e-3 && !e.travelling)) {
      e.init = true;
      e.cam = { ...target };
      e.fromKey = key;
      e.depth = e.depthFrom = key.includes("/") ? TOPIC_DEPTH : 1;
      e.travelling = false;
      e.arrivedFired = false; // the loop fires arrival on the next frame
      e.progress = 1;
      e.zoom = 1;
    } else {
      e.from = { ...e.cam };
      // The hop leaves from whichever cloud (section or topic) is nearest the camera.
      let nearest = key;
      let best = Infinity;
      for (const q of g.placed) {
        const keys = [q.node.id, ...(q.node.topics ?? []).map((t) => `${q.node.id}/${t.id}`)];
        for (const k of keys) {
          const pos = keyPos(g, k, m)!;
          const d = Math.hypot(pos.x - e.cam.x, pos.y - e.cam.y);
          if (d < best) {
            best = d;
            nearest = k;
          }
        }
      }
      e.fromKey = nearest;
      e.depthFrom = e.depth;
      e.t0 = performance.now();
      e.dur = sameSection ? 1300 : clamp(1500 + dist * 420, 1500, 2600);
      e.dip = sameSection ? 0.05 : 0.14;
      e.travelling = true;
      e.arrivedFired = false;
      e.progress = 0;
    }
    const sec = g.byId.get(key.split("/")[0])!;
    store.set({ city: sec.node.city, drift: store.get().drift, progress: e.progress, depth: e.depth });
  }, [focusKey, store]);

  const onArrive = useEffectEvent((key: string) => {
    setArrivedKey(key);
    setShownKey(key);
  });

  // The animation loop.
  useEffect(() => {
    const e = engine.current;
    e.m = measure();
    const onResize = () => {
      e.m = measure();
      e.dirty = true;
    };
    window.addEventListener("resize", onResize);
    let raf = 0;

    const frame = (ts: number) => {
      raf = requestAnimationFrame(frame);
      const dt = e.last ? Math.min(0.05, (ts - e.last) / 1000) : 0;
      e.last = ts;
      const m = e.m!;
      const g = graphRef.current;
      // Re-read each frame so a resize moves the target (topic offsets depend on metrics).
      const to = keyPos(g, e.toKey, m) ?? e.cam;
      const depthTo = e.toKey.includes("/") ? TOPIC_DEPTH : 1;

      if (e.travelling) {
        const t = clamp((ts - e.t0) / e.dur, 0, 1);
        const k = easeInOutCubic(t);
        e.cam = {
          x: e.from.x + (to.x - e.from.x) * k,
          y: e.from.y + (to.y - e.from.y) * k,
        };
        e.zoom = 1 - e.dip * Math.sin(Math.PI * t);
        e.depth = e.depthFrom + (depthTo - e.depthFrom) * k;
        e.progress = k;
        if (t >= 0.86 && !e.arrivedFired) {
          e.arrivedFired = true;
          onArrive(e.toKey);
        }
        if (t >= 1) {
          e.travelling = false;
          e.progress = 1;
          e.zoom = 1;
        }
      } else if (!e.arrivedFired) {
        e.arrivedFired = true;
        onArrive(e.toKey);
      }
      if (!e.travelling) {
        e.cam = { ...to };
        e.depth = depthTo;
      }

      const moving = !reducedRef.current;
      if (!e.dirty && !e.travelling && !moving) return;
      e.dirty = false;
      if (moving) e.wind += dt;

      const z = e.zoom;
      const camPx = { x: e.cam.x * m.sx, y: e.cam.y * m.sy };
      const toSec = e.toKey.split("/")[0];
      const toSecNode = g.byId.get(toSec)?.node;
      // Phones: once a section with topics is reached, its neighbours fade so the topic grid
      // below it has the screen to itself.
      const hideOthers = m.mobile && toSecNode && hasTopics(toSecNode) ? e.progress : 0;
      const ends = (key: string) => !e.travelling || key === e.toKey || key === e.fromKey;
      // Dive: 0 at section level, 1 inside a topic. What the camera passes spreads by `pass`
      // and fades with `passFade`.
      const diveT = clamp((e.depth - 1) / (TOPIC_DEPTH - 1), 0, 1);
      const dive = diveT * diveT * (3 - 2 * diveT);
      const pass = 1 + dive * PASS_SPREAD;
      // Hold, then fade over the second half, so it visibly rushes past before it goes.
      const passT = clamp((dive - 0.35) / 0.6, 0, 1);
      const passFade = 1 - passT * passT * (3 - 2 * passT);

      // Section clouds.
      for (const p of g.placed) {
        const id = p.node.id;
        const el = cloudEls.current.get(id);
        if (!el) continue;
        const dx = p.ux - e.cam.x;
        const dy = p.uy - e.cam.y;
        const d = Math.hypot(dx, dy);
        // During a hop only the clouds at either end grow and shrink; the ones flown past
        // keep their far size instead of zooming in and back out.
        const near = ends(id) ? clamp(1 - d / 0.85, 0, 1) : 0;
        const topical = titled(p.node);
        // The section being dived under keeps its focused size while it flies past.
        const nearE = Math.max(near * near * (3 - 2 * near), id === toSec && topical ? dive : 0);
        const focusS = topical ? m.secScale : m.focusScale;
        const s = (m.farScale + (focusS - m.farScale) * nearE) * z * pass;
        const x = m.ax + dx * m.sx * z * pass - CLOUD_W / 2;
        const y = m.ay + dy * m.sy * z * pass - CLOUD_H / 2;
        const fadeOut = clamp(2.6 - d, 0, 1) * (id === toSec ? 1 : 1 - hideOthers) * passFade;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
        el.style.opacity = fadeOut.toFixed(3);
        el.style.visibility = fadeOut <= 0 ? "hidden" : "visible";
        // While the camera dives past, section clouds are nearer than the topic clouds.
        el.style.zIndex = String(dive > 0.001 ? 13 : Math.round(nearE * 10));
        // A section with topics keeps its title (it has no panel) and gains its city and
        // tagline as it comes into focus; one without hides its title under the panel.
        const label = labelEls.current.get(id);
        if (label) label.style.opacity = topical ? "1" : clamp(1 - nearE * 1.6, 0, 1).toFixed(3);
        const extra = extraEls.current.get(id);
        if (extra) {
          extra.style.opacity = nearE.toFixed(3);
          // A link on the cloud only works (and only takes focus) once the cloud is in focus.
          const live = nearE > 0.6;
          extra.style.pointerEvents = live ? "auto" : "none";
          extra.style.visibility = nearE > 0.01 ? "visible" : "hidden";
          if (extra.inert === live) extra.inert = !live;
        }
        const art = artEls.current.get(id);
        if (art && topical)
          art.style.transform = `scale(${(TOPIC_ART_FAR + (TOPIC_ART - TOPIC_ART_FAR) * nearE).toFixed(3)})`;
      }

      // Topic clouds: shown around the section being visited, faded in as the camera arrives.
      const ease = reducedRef.current ? 1 : 1 - Math.exp(-dt * 7);
      for (const p of g.placed) {
        const topics = p.node.topics ?? [];
        if (!topics.length) continue;
        const id = p.node.id;
        const want = id === toSec && (!e.travelling || e.progress > 0.55 || e.fromKey.startsWith(`${id}/`) || e.fromKey === id) ? 1 : 0;
        const prev = e.satVis.get(id) ?? 0;
        const vis = Math.abs(want - prev) < 0.002 ? want : prev + (want - prev) * ease;
        e.satVis.set(id, vis);
        // While a topic is open its siblings are hidden: they fade out as the camera flies
        // in, and back in (with the same easing) as it returns to the section.
        const opening = e.toKey.startsWith(`${id}/`);
        const closing = !opening && e.travelling && e.fromKey.startsWith(`${id}/`);
        topics.forEach((t, i) => {
          const key = `${id}/${t.id}`;
          const op = opening
            ? key === e.toKey ? vis : vis * (1 - e.progress)
            : closing
              ? key === e.fromKey ? vis : vis * e.progress
              : vis;
          const el = satEls.current.get(key);
          if (!el) return;
          const o = satOffset(i, topics.length, m);
          const sat = satScaleFor(topics.length, m);
          const dx = p.ux + o.x - e.cam.x;
          const dy = p.uy + o.y - e.cam.y;
          const d = Math.hypot(dx, dy);
          const near = ends(key) ? clamp(1 - d / 0.6, 0, 1) : 0;
          const nearE = near * near * (3 - 2 * near);
          const s = (sat + (m.focusScale - sat) * nearE) * z;
          const art = satArtEls.current.get(key);
          if (art) art.style.transform = `scale(${(SAT_ART + (1 - SAT_ART) * nearE).toFixed(3)})`;
          const x = m.ax + dx * m.sx * z - CLOUD_W / 2;
          const y = m.ay + dy * m.sy * z - CLOUD_H / 2;
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
          el.style.opacity = op.toFixed(3);
          el.style.visibility = op <= 0.01 ? "hidden" : "visible";
          el.style.zIndex = String(nearE > 0.5 ? 12 : 11);
          const tab = op > 0.5 ? 0 : -1;
          if (el.tabIndex !== tab) el.tabIndex = tab;
          const label = satLabelEls.current.get(key);
          if (label) label.style.opacity = clamp(1 - nearE * 1.6, 0, 1).toFixed(3);
        });
      }

      // Ambient layers: wind pushes them down; the camera rising pushes them down too.
      const place = (list: Ambient[], els: (HTMLElement | null)[], ext: { w: number; h: number }, L: typeof LOW, scale: number) => {
        const spanX = m.vw + ext.w;
        const spanY = m.vh + ext.h * 2;
        list.forEach((c, i) => {
          const el = els[i];
          if (!el) return;
          const bx = mod(c.x * spanX - camPx.x * L.parallax, spanX) - ext.w / 2;
          const by = mod(c.y * spanY + e.wind * L.wind - camPx.y * L.parallax, spanY) - ext.h;
          const x = m.ax + (bx - m.ax) * scale - (c.cols * c.cell) / 2;
          const y = m.ay + (by - m.ay) * scale;
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        });
      };
      place(lowClouds, lowEls.current, LOW_EXT, LOW, (1 - (1 - z) * 0.6) * (1 + dive * 0.35));
      place(highClouds, highEls.current, HIGH_EXT, HIGH, (1 - (1 - z) * 1.6) * pass);
      if (highWrap.current) highWrap.current.style.opacity = passFade.toFixed(3);
      if (edgeWrap.current) {
        edgeWrap.current.style.transform = dive > 0.001 ? `scale(${pass.toFixed(3)})` : "";
        edgeWrap.current.style.opacity = passFade.toFixed(3);
      }

      store.set({
        city: store.get().city,
        drift: {
          x: -camPx.x * GROUND.parallax,
          y: e.wind * GROUND.wind - camPx.y * GROUND.parallax,
        },
        progress: e.progress,
        depth: e.depth,
      });

      if (rootRef.current && !rootRef.current.dataset.ready) rootRef.current.dataset.ready = "true";
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [store]);

  // Navigation. Next = up the sky (ArrowUp / ArrowRight), previous = down (ArrowDown / ArrowLeft).
  // `key` is a section id or "section/topic".
  const go = (key: string | null) => {
    if (!key || key === focusKey) return;
    if (key.split("/")[0] !== focusedId) setCameFrom(focusedId);
    pushHash(key);
  };
  const nextId = nextOf(graph, focusedId);
  const prevId = prevOf(graph, focusedId, cameFrom);

  const onKey = useEffectEvent((ev: KeyboardEvent) => {
    if (bare) {
      if (ev.key === "Escape") setBare(false);
      return;
    }
    if (ev.key === "Escape" && topic) {
      ev.preventDefault();
      go(focusedId);
      return;
    }
    if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    const t = ev.target as HTMLElement | null;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|VIDEO)$/.test(t.tagName))) return;
    // Up/Down scroll the panel when focus is inside it.
    const inPanel = !!t?.closest?.(".sky-panel");
    if (ev.key === "ArrowRight" || (ev.key === "ArrowUp" && !inPanel)) {
      ev.preventDefault();
      go(nextId);
    } else if (ev.key === "ArrowLeft" || (ev.key === "ArrowDown" && !inPanel)) {
      ev.preventDefault();
      go(prevId);
    }
  });
  const onSwipe = useEffectEvent((dir: 1 | -1, vertical = false) => {
    // Inside a topic, vertical gestures only scroll its content; they never change cloud.
    if (!bare && !(vertical && topic)) go(dir === 1 ? nextId : prevId);
  });

  // Wheel / trackpad scrolling moves between the top-level clouds, the same way as the arrow
  // keys and vertical swipes: scrolling up climbs to the next cloud, down goes back. Inside a
  // topic it only scrolls the content. Over a panel that can still scroll that way, the panel
  // scrolls instead. One gesture = one hop: a trackpad's inertia tail can't skip clouds.
  const wheel = useRef({ acc: 0, last: 0, lockUntil: 0 });
  const onWheel = useEffectEvent((ev: WheelEvent) => {
    if (bare || topic || ev.ctrlKey) return; // ctrl+wheel is pinch-zoom
    const w = wheel.current;
    const now = performance.now();
    const quiet = now - w.last;
    w.last = now;
    let dy = ev.deltaY * (ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? 400 : 1);
    if (Math.abs(ev.deltaX) > Math.abs(dy)) dy = 0;
    const scroller = (ev.target as HTMLElement | null)?.closest?.<HTMLElement>(".sky-scroll");
    if (scroller && dy !== 0) {
      const canScroll = dy < 0 ? scroller.scrollTop > 1 : scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 1;
      if (canScroll) return void (w.acc = 0);
    }
    // Locked for a beat after a hop, and for as long as the same gesture keeps streaming.
    if (now < w.lockUntil || (w.lockUntil > 0 && quiet < 180)) return;
    if (quiet > 250) w.acc = 0;
    w.acc += dy;
    if (Math.abs(w.acc) < 50) return;
    const dir = w.acc < 0 ? 1 : -1;
    w.acc = 0;
    w.lockUntil = now + 700;
    go(dir === 1 ? nextId : prevId);
  });

  useEffect(() => {
    const kd = (ev: KeyboardEvent) => onKey(ev);
    let start: { x: number; y: number; t: number; inPanel: boolean } | null = null;
    const ts = (ev: TouchEvent) => {
      if (ev.touches.length !== 1) return void (start = null);
      const t = ev.touches[0];
      const inPanel = !!(ev.target as HTMLElement | null)?.closest?.(".sky-panel");
      start = { x: t.clientX, y: t.clientY, t: performance.now(), inPanel };
    };
    const te = (ev: TouchEvent) => {
      if (!start) return;
      const t = ev.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      const quick = performance.now() - start.t < 800;
      const inPanel = start.inPanel;
      start = null;
      if (!quick) return;
      // Horizontal anywhere: left = next. Vertical outside the panel: drag the sky down to
      // pull the next cloud (above) into view, like the wind.
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) onSwipe(dx < 0 ? 1 : -1);
      else if (!inPanel && Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.5) onSwipe(dy > 0 ? 1 : -1, true);
    };
    const wh = (ev: WheelEvent) => onWheel(ev);
    window.addEventListener("keydown", kd);
    window.addEventListener("wheel", wh, { passive: true });
    window.addEventListener("touchstart", ts, { passive: true });
    window.addEventListener("touchend", te, { passive: true });
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("wheel", wh);
      window.removeEventListener("touchstart", ts);
      window.removeEventListener("touchend", te);
    };
  }, []);

  // The panel opens on a topic, or on a section that has no topics.
  const open = arrivedKey === focusKey && (!!topic || !titled(focused.node));
  const panelKey = shownKey && parseKey(graph, shownKey) === shownKey ? shownKey : focusKey;
  const [panelSecId, panelTopicId] = panelKey.split("/");
  const panelSec = graph.byId.get(panelSecId)!.node;
  const panelTopic = panelTopicId ? panelSec.topics!.find((t) => t.id === panelTopicId)! : null;

  const ambient = (list: Ambient[], els: RefObject<(HTMLElement | null)[]>, shadow: number) =>
    list.map((c, i) => (
      <div
        key={c.seed}
        ref={(el) => {
          els.current[i] = el;
        }}
        className="absolute left-0 top-0 will-change-transform"
        style={{ width: c.cols * c.cell, height: c.rows * c.cell, opacity: c.o, transformOrigin: "50% 0" }}
      >
        <BlockCloud seed={c.seed} cols={c.cols} rows={c.rows} cell={c.cell} fill={0.58} shadow={shadow} />
      </div>
    ));

  return (
    <div ref={rootRef} className="sky-root fixed inset-0 overflow-hidden select-none">
      <div className="absolute inset-0 z-0">
        <BackdropDriver store={store} />
      </div>

      {/* Everything above the city. Hidden (and inert) in bare mode; see HideToggle. */}
      {/* The hide is styled inline (not only via .sky-ui[data-hidden] in globals.css) so it
          can't be lost to a stale stylesheet. */}
      <div
        className="sky-ui"
        data-hidden={bare ? "true" : undefined}
        inert={bare}
        style={{
          opacity: bare ? 0 : 1,
          visibility: bare ? "hidden" : "visible",
          transition: bare ? "opacity 0.4s ease, visibility 0s 0.4s" : "opacity 0.4s ease, visibility 0s 0s",
        }}
      >
        <div className="sky-stage absolute inset-0 z-10 pointer-events-none" aria-hidden>
          {ambient(lowClouds, lowEls, 0.6)}
        </div>

        <div className="sky-stage absolute inset-0 z-20">
          {graph.placed.map((p, i) => (
            // A div, not a button: it may hold a real link (Resume's PDF). Clicking it flies
            // there; keyboard users get the same through the nav and arrow keys.
            <div
              key={p.node.id}
              aria-hidden={p.node.link ? undefined : true}
              data-cloud={p.node.id}
              ref={setRef(cloudEls, p.node.id)}
              onClick={() => go(p.node.id)}
              className="sky-cloud group absolute left-0 top-0 cursor-pointer will-change-transform"
              style={{ width: CLOUD_W, height: CLOUD_H, transformOrigin: "50% 50%" }}
            >
              <div
                className="sky-bob absolute inset-0"
                style={{ animationDuration: `${7 + (i % 4) * 1.3}s`, animationDelay: `${-i * 1.7}s` }}
              >
                <div className="sky-cloud-art absolute inset-0">
                  <div ref={setRef(artEls, p.node.id)} className="absolute inset-0">
                    <BlockCloud
                      seed={p.node.id}
                      cols={COLS}
                      rows={ROWS}
                      cell={CELL}
                      solid
                      fill={0.68}
                      shadow={1.3}
                      core={sectionCore(
                        p.node.title,
                        titled(p.node),
                        titled(p.node) ? TOPIC_ART_FAR : 1,
                        (p.node.tagline ? 30 : 0) + (p.node.link ? 40 : 0),
                      )}
                    />
                  </div>
                </div>
                <div
                  ref={setRef(labelEls, p.node.id)}
                  className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 flex-col items-center text-center"
                >
                  <span className="flex items-center gap-2 text-[20px] font-bold text-slate-800">
                    <span className="flex h-8 w-8 items-center justify-center bg-sky-600 text-white shadow-[2px_2px_0_rgba(15,40,80,0.35)]">
                      <SkyIcon name={p.node.icon} className="h-[18px] w-[18px]" />
                    </span>
                    {p.node.title}
                  </span>
                  {titled(p.node) ? (
                    <span
                      ref={setRef(extraEls, p.node.id)}
                      className="mt-1.5 flex flex-col items-center gap-1.5"
                      style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
                    >
                      <span className="bg-[#eef0f3] px-1.5 py-0.5 text-[8px] uppercase tracking-wider text-slate-500">
                        {getCity(p.node.city).label}
                      </span>
                      {p.node.tagline ? (
                        <span className="bg-white px-1.5 py-0.5 text-[12px] text-slate-700 shadow-[1px_1px_0_rgba(15,40,80,0.2)]">
                          {p.node.tagline}
                        </span>
                      ) : null}
                      {p.node.link ? (
                        <a
                          href={p.node.link.href}
                          {...(p.node.link.download
                            ? { download: p.node.link.download }
                            : { target: "_blank", rel: "noopener noreferrer" })}
                          onClick={(ev) => ev.stopPropagation()}
                          className="mt-1 flex items-center gap-1.5 bg-sky-600 px-3 py-1.5 text-[13px] font-bold text-white shadow-[3px_3px_0_rgba(15,40,80,0.35)] transition hover:-translate-y-0.5 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                        >
                          <SkyIcon name={p.node.link.icon ?? "download"} className="h-[15px] w-[15px]" />
                          {p.node.link.label}
                        </a>
                      ) : null}
                    </span>
                  ) : p.node.summary ? (
                    <span className="mt-1 max-w-[230px] text-[13px] leading-snug text-slate-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      {p.node.summary}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          ))}

          {/* Topic clouds. Real buttons (focusable while shown): they lead to the content. */}
          {graph.placed.flatMap((p) =>
            (p.node.topics ?? []).map((t, i) => {
              const key = `${p.node.id}/${t.id}`;
              return (
                <button
                  key={key}
                  type="button"
                  tabIndex={-1}
                  aria-label={`${t.title}${t.subtitle ? `, ${t.subtitle}` : ""} (${p.node.nav ?? p.node.title})`}
                  ref={setRef(satEls, key)}
                  onClick={(ev) => {
                    // A mouse/touch click (detail > 0) shouldn't leave focus here: pressing
                    // Esc later would light up the keyboard focus ring. Keyboard opens keep it.
                    if (ev.detail > 0) ev.currentTarget.blur();
                    go(key);
                  }}
                  className="sky-cloud sky-sat group absolute left-0 top-0 cursor-pointer will-change-transform"
                  style={{ width: CLOUD_W, height: CLOUD_H, transformOrigin: "50% 50%", opacity: 0, visibility: "hidden" }}
                >
                  <div
                    className="sky-bob absolute inset-0"
                    style={{ animationDuration: `${6 + (i % 3) * 1.1}s`, animationDelay: `${-i * 2.3}s` }}
                  >
                    <div className="sky-cloud-art absolute inset-0">
                      <div ref={setRef(satArtEls, key)} className="absolute inset-0" style={{ transform: `scale(${SAT_ART})` }}>
                        <BlockCloud
                          seed={topicSeed(key, t.shape)}
                          cols={COLS}
                          rows={ROWS}
                          cell={CELL}
                          solid
                          fill={0.68}
                          shadow={1.1}
                          core={t.cover ? satCoverCore() : satCore(t.title)}
                        />
                      </div>
                    </div>
                    <div
                      ref={setRef(satLabelEls, key)}
                      className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 items-center justify-center gap-3 text-center text-[30px] leading-tight font-bold text-balance text-slate-800"
                    >
                      {t.cover ? (
                        // eslint-disable-next-line @next/next/no-img-element -- small square art, any size
                        <img
                          src={t.cover}
                          alt=""
                          width={SAT_COVER}
                          height={SAT_COVER}
                          decoding="async"
                          draggable={false}
                          className="block shadow-[4px_4px_0_rgba(15,40,80,0.3)] transition-transform duration-200 group-hover:-translate-y-1"
                          style={{ width: SAT_COVER, height: SAT_COVER }}
                        />
                      ) : (
                        <>
                          {t.icon ? (
                            <span className="flex h-11 w-11 items-center justify-center bg-sky-600 text-white shadow-[3px_3px_0_rgba(15,40,80,0.35)]">
                              <SkyIcon name={t.icon} className="h-6 w-6" />
                            </span>
                          ) : null}
                          {t.title}
                        </>
                      )}
                    </div>
                  </div>
                </button>
              );
            }),
          )}
        </div>

        <div className="sky-stage absolute inset-0 z-30 pointer-events-none" aria-hidden>
          <div ref={highWrap} className="absolute inset-0">
            {ambient(highClouds, highEls, 2.4)}
          </div>
        </div>

        {/* Scaled from the screen centre (and faded) as the camera dives into a topic. */}
        <div ref={edgeWrap} className="pointer-events-none absolute inset-0 z-[35]" style={{ transformOrigin: "50% 50%" }}>
          <EdgeClouds city={focused.node.city} />
        </div>

        <SkyPanel
          title={panelTopic?.title ?? panelSec.title}
          icon={panelTopic ? panelTopic.icon : panelSec.icon}
          summary={panelTopic ? panelTopic.subtitle : panelSec.summary}
          cityLabel={panelTopic ? undefined : getCity(panelSec.city).label}
          content={contents[panelKey]}
          open={open}
          back={panelTopic ? { label: panelSec.nav ?? panelSec.title, onClick: () => go(panelSecId) } : undefined}
        />

        <SkyNav graph={graph} focusedId={focusedId} onGo={go} />

        <p className="sr-only" aria-live="polite">
          {open ? (panelTopic?.title ?? panelSec.title) : arrivedKey === focusKey ? `${focused.node.title}${focused.node.tagline ? `: ${focused.node.tagline}` : ""}` : ""}
        </p>
      </div>

      <FootageCredit />

      <HideToggle hidden={bare} onToggle={() => setBare((b) => !b)} />

      <SocialLinks hidden={bare} />

      <RouteCaption city={focused.node.city} />
    </div>
  );
}

function BackdropDriver({ store }: { store: FrameStore }) {
  const f = useSyncExternalStore(store.subscribe, store.get, store.get);
  return <CityBackdrop city={f.city} drift={f.drift} progress={f.progress} depth={f.depth} />;
}
