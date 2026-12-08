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
import type { CityId, CloudNode, Photo } from "@/content/types";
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
import { PhotosButton, PhotoSlideshow } from "./CityPhotos";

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
  };
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const mod = (n: number, m: number) => ((n % m) + m) % m;

type Engine = {
  init: boolean;
  cam: Vec;
  from: Vec;
  to: Vec;
  toId: string;
  /** The cloud the current hop left from (nearest to the camera when it started). */
  fromId: string;
  t0: number;
  dur: number;
  travelling: boolean;
  arrivedFired: boolean;
  progress: number;
  /** 1 at rest, dips below 1 mid-hop (the camera rises). */
  zoom: number;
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
  photos,
}: {
  clouds: CloudNode[];
  /** Rendered panel content per cloud id (server-rendered <CloudContent blocks/>). */
  contents: Record<string, ReactNode>;
  /** Slideshow photos per city (read from public/photos/<city>/ on the server). */
  photos: Record<CityId, Photo[]>;
}) {
  const graph = useMemo(() => buildGraph(clouds), [clouds]);
  const hash = useHash();
  const reduced = useReducedMotion();
  const focusedId = graph.byId.has(hash) ? hash : graph.order[0];
  const focused = graph.byId.get(focusedId)!;

  const [arrivedId, setArrivedId] = useState<string | null>(null);
  // The cloud whose content the panel shows: the last one landed on. Unlike arrivedId it is
  // not cleared when a new hop starts, so the closing panel fades out with its own content.
  const [shownId, setShownId] = useState<string | null>(null);
  // A new target (click, keys, or browser Back/Forward mid-flight) cancels any earlier arrival:
  // otherwise going back to the cloud you just left re-opens its panel at once while the
  // camera is still flying there, and the cloud shows twice until the two meet.
  const [targetId, setTargetId] = useState(focusedId);
  if (targetId !== focusedId) {
    setTargetId(focusedId);
    setArrivedId(null);
  }
  const [store] = useState<FrameStore>(() =>
    createFrameStore({ city: focused.node.city, drift: { x: 0, y: 0 }, progress: 1 }),
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const cloudEls = useRef(new Map<string, HTMLElement>());
  const labelEls = useRef(new Map<string, HTMLElement>());
  const lowEls = useRef<(HTMLElement | null)[]>([]);
  const highEls = useRef<(HTMLElement | null)[]>([]);
  const [cameFrom, setCameFrom] = useState<string | null>(null);
  // "Bare" mode: everything but the city, the hide toggle and the credits fades away.
  const [bare, setBare] = useState(false);
  // Photo slideshow for the current section's city.
  const [photosOpen, setPhotosOpen] = useState(false);
  const engine = useRef<Engine>({
    init: false,
    cam: { x: 0, y: 0 },
    from: { x: 0, y: 0 },
    to: { x: 0, y: 0 },
    toId: focusedId,
    fromId: focusedId,
    t0: 0,
    dur: 0,
    travelling: false,
    arrivedFired: false,
    progress: 1,
    zoom: 1,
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
    let id = focusedId;
    if (!e.init) {
      // First mount: honour a deep link immediately (the hash store reports "" during hydration).
      const h = getHash();
      if (g.byId.has(h)) id = h;
    }
    const p = g.byId.get(id)!;
    const target = { x: p.ux, y: p.uy };
    const dist = Math.hypot(target.x - e.cam.x, target.y - e.cam.y);
    e.toId = id;
    e.to = target;
    e.dirty = true;
    if (!e.init || reducedRef.current || (dist < 1e-3 && !e.travelling)) {
      e.init = true;
      e.cam = { ...target };
      e.travelling = false;
      e.arrivedFired = false; // the loop fires arrival on the next frame
      e.progress = 1;
      e.zoom = 1;
    } else {
      e.from = { ...e.cam };
      let nearest = e.toId;
      let best = Infinity;
      for (const q of g.placed) {
        const d = Math.hypot(q.ux - e.cam.x, q.uy - e.cam.y);
        if (d < best) {
          best = d;
          nearest = q.node.id;
        }
      }
      e.fromId = nearest;
      e.t0 = performance.now();
      e.dur = clamp(1500 + dist * 420, 1500, 2600);
      e.travelling = true;
      e.arrivedFired = false;
      e.progress = 0;
    }
    store.set({ city: p.node.city, drift: store.get().drift, progress: e.progress });
  }, [focusedId, store]);

  const onArrive = useEffectEvent((id: string) => {
    setArrivedId(id);
    setShownId(id);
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

      if (e.travelling) {
        const t = clamp((ts - e.t0) / e.dur, 0, 1);
        const k = easeInOutCubic(t);
        e.cam = {
          x: e.from.x + (e.to.x - e.from.x) * k,
          y: e.from.y + (e.to.y - e.from.y) * k,
        };
        e.zoom = 1 - 0.14 * Math.sin(Math.PI * t);
        e.progress = k;
        if (t >= 0.86 && !e.arrivedFired) {
          e.arrivedFired = true;
          onArrive(e.toId);
        }
        if (t >= 1) {
          e.travelling = false;
          e.cam = { ...e.to };
          e.progress = 1;
          e.zoom = 1;
        }
      } else if (!e.arrivedFired) {
        e.arrivedFired = true;
        onArrive(e.toId);
      }

      const moving = !reducedRef.current;
      if (!e.dirty && !e.travelling && !moving) return;
      e.dirty = false;
      if (moving) e.wind += dt;

      const z = e.zoom;
      const camPx = { x: e.cam.x * m.sx, y: e.cam.y * m.sy };

      // Content clouds.
      const g = graphRef.current;
      for (const p of g.placed) {
        const el = cloudEls.current.get(p.node.id);
        if (!el) continue;
        const dx = p.ux - e.cam.x;
        const dy = p.uy - e.cam.y;
        const d = Math.hypot(dx, dy);
        // During a hop only the clouds at either end grow and shrink; the ones flown past
        // keep their far size instead of zooming in and back out.
        const ends = !e.travelling || p.node.id === e.toId || p.node.id === e.fromId;
        const near = ends ? clamp(1 - d / 0.85, 0, 1) : 0;
        const nearE = near * near * (3 - 2 * near);
        const s = (m.farScale + (m.focusScale - m.farScale) * nearE) * z;
        const x = m.ax + dx * m.sx * z - CLOUD_W / 2;
        const y = m.ay + dy * m.sy * z - CLOUD_H / 2;
        const fadeOut = clamp(2.6 - d, 0, 1);
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
        el.style.opacity = fadeOut.toFixed(3);
        el.style.visibility = fadeOut <= 0 ? "hidden" : "visible";
        el.style.zIndex = String(Math.round(nearE * 10));
        const label = labelEls.current.get(p.node.id);
        if (label) label.style.opacity = clamp(1 - nearE * 1.6, 0, 1).toFixed(3);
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
      place(lowClouds, lowEls.current, LOW_EXT, LOW, 1 - (1 - z) * 0.6);
      place(highClouds, highEls.current, HIGH_EXT, HIGH, 1 - (1 - z) * 1.6);

      store.set({
        city: store.get().city,
        drift: {
          x: -camPx.x * GROUND.parallax,
          y: e.wind * GROUND.wind - camPx.y * GROUND.parallax,
        },
        progress: e.progress,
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
  const go = (id: string | null) => {
    if (!id || id === focusedId) return;
    setCameFrom(focusedId);
    pushHash(id);
  };
  const nextId = nextOf(graph, focusedId);
  const prevId = prevOf(graph, focusedId, cameFrom);

  const onKey = useEffectEvent((ev: KeyboardEvent) => {
    if (photosOpen) return; // the slideshow handles its own keys
    if (bare) {
      if (ev.key === "Escape") setBare(false);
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
  const onSwipe = useEffectEvent((dir: 1 | -1) => {
    if (!bare && !photosOpen) go(dir === 1 ? nextId : prevId);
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
      else if (!inPanel && Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.5) onSwipe(dy > 0 ? 1 : -1);
    };
    window.addEventListener("keydown", kd);
    window.addEventListener("touchstart", ts, { passive: true });
    window.addEventListener("touchend", te, { passive: true });
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("touchstart", ts);
      window.removeEventListener("touchend", te);
    };
  }, []);

  const open = arrivedId === focusedId;
  const panelNode = graph.byId.get(shownId ?? focusedId)?.node ?? focused.node;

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
            <button
              key={p.node.id}
              type="button"
              tabIndex={-1}
              aria-hidden
              data-cloud={p.node.id}
              ref={(el) => {
                if (el) cloudEls.current.set(p.node.id, el);
                else cloudEls.current.delete(p.node.id);
              }}
              onClick={() => go(p.node.id)}
              className="sky-cloud group absolute left-0 top-0 cursor-pointer will-change-transform"
              style={{ width: CLOUD_W, height: CLOUD_H, transformOrigin: "50% 50%" }}
            >
              <div
                className="sky-bob absolute inset-0"
                style={{ animationDuration: `${7 + (i % 4) * 1.3}s`, animationDelay: `${-i * 1.7}s` }}
              >
                <div className="sky-cloud-art absolute inset-0">
                  <BlockCloud seed={p.node.id} cols={COLS} rows={ROWS} cell={CELL} solid fill={0.68} shadow={1.3} />
                </div>
                <div
                  ref={(el) => {
                    if (el) labelEls.current.set(p.node.id, el);
                    else labelEls.current.delete(p.node.id);
                  }}
                  className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 flex-col items-center text-center"
                >
                  <span className="flex items-center gap-2 text-[20px] font-bold text-slate-800">
                    <span className="flex h-8 w-8 items-center justify-center bg-sky-600 text-white shadow-[2px_2px_0_rgba(15,40,80,0.35)]">
                      <SkyIcon name={p.node.icon} className="h-[18px] w-[18px]" />
                    </span>
                    {p.node.title}
                  </span>
                  {p.node.summary && (
                    <span className="mt-1 max-w-[230px] text-[13px] leading-snug text-slate-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      {p.node.summary}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="sky-stage absolute inset-0 z-30 pointer-events-none" aria-hidden>
          {ambient(highClouds, highEls, 2.4)}
        </div>

        <EdgeClouds city={focused.node.city} />

        <SkyPanel node={panelNode} content={contents[panelNode.id]} open={open} />

        <SkyNav graph={graph} focusedId={focusedId} onGo={go} />

        <p className="sr-only" aria-live="polite">
          {open ? `${panelNode.title}` : ""}
        </p>
      </div>

      <FootageCredit />

      {/* Hide + images, side by side right of the credits "i". The row is laid out inline so
          the two buttons stay together even if the stylesheet lags behind. */}
      <div className="sky-hide fixed z-[60]" style={{ display: "flex", gap: 8 }}>
        <HideToggle hidden={bare} onToggle={() => setBare((b) => !b)} />
        <PhotosButton open={photosOpen} onOpen={() => setPhotosOpen(true)} />
      </div>
      {photosOpen ? (
        <PhotoSlideshow
          key={focused.node.city}
          photos={photos[focused.node.city] ?? []}
          cityLabel={getCity(focused.node.city).label}
          onClose={() => setPhotosOpen(false)}
        />
      ) : null}
    </div>
  );
}

function BackdropDriver({ store }: { store: FrameStore }) {
  const f = useSyncExternalStore(store.subscribe, store.get, store.get);
  return <CityBackdrop city={f.city} drift={f.drift} progress={f.progress} />;
}
