"use client";

import { useState, useSyncExternalStore, type CSSProperties } from "react";
import type { CityId } from "@/content/types";
import { BlockCloud } from "./BlockCloud";
import { hashString, seededRandom } from "./blockyCloud";

// Big blocky clouds pinned to the screen edges, always gently waving: one in each corner and
// an extra one partway down the left side. Each city gets its own random set of shapes and
// sizes (re-rolled every page load), and the set crossfades when the city changes.
//
// Rendered only on the client: the layout uses Math.random, so the server renders nothing
// and there is no hydration mismatch.

type Slot = "tl" | "tr" | "bl" | "br" | "ml";
const SLOTS: Slot[] = ["tl", "tr", "bl", "br", "ml"];

type EdgeCloud = {
  slot: Slot;
  seed: string;
  cols: number;
  rows: number;
  cell: number;
  /** How far the cloud hangs off-screen, as a fraction of its own size. */
  ox: number;
  oy: number;
  /** Left cloud only: vertical position, % of the viewport height. */
  top: number;
  wave: { dur: number; delay: number; dx: number; dy: number };
};

let sessionSeed: number | undefined;
const getSessionSeed = () => (sessionSeed ??= Math.floor(Math.random() * 2 ** 31));

const layoutCache = new Map<CityId, EdgeCloud[]>();
function layoutFor(city: CityId): EdgeCloud[] {
  const cached = layoutCache.get(city);
  if (cached) return cached;
  const rand = seededRandom(hashString(city) ^ getSessionSeed());
  const r = (a: number, b: number) => a + rand() * (b - a);
  const list = SLOTS.map((slot): EdgeCloud => {
    const side = slot === "ml";
    const cols = Math.round(side ? r(11, 16) : r(15, 25));
    return {
      slot,
      seed: `edge-${city}-${slot}-${Math.floor(rand() * 1e6)}`,
      cols,
      rows: Math.max(6, Math.round(cols * r(0.5, 0.75))),
      cell: Math.round(side ? r(12, 16) : r(14, 21)),
      ox: side ? r(0.3, 0.5) : r(0.25, 0.42),
      oy: side ? 0 : r(0.25, 0.42),
      top: r(42, 62),
      wave: { dur: r(7, 12), delay: -r(0, 12), dx: r(5, 11), dy: r(3, 7) },
    };
  });
  layoutCache.set(city, list);
  return list;
}

const noop = () => () => {};
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

type Layer = { city: CityId; leaving: boolean };

export function EdgeClouds({ city }: { city: CityId }) {
  const mounted = useMounted();
  const [layers, setLayers] = useState<Layer[]>([{ city, leaving: false }]);
  if (layers[layers.length - 1].city !== city) {
    setLayers([
      ...layers.filter((l) => l.city !== city).map((l) => ({ ...l, leaving: true })),
      { city, leaving: false },
    ]);
  }
  if (!mounted) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-[35] overflow-hidden" aria-hidden>
      {layers.map((l) => (
        <div
          key={l.city}
          className={l.leaving ? "sky-edge-layer sky-edge-out" : "sky-edge-layer sky-edge-in"}
          onAnimationEnd={(e) => {
            if (l.leaving && e.target === e.currentTarget) {
              setLayers((ls) => ls.filter((x) => x.city !== l.city || !x.leaving));
            }
          }}
        >
          {layoutFor(l.city).map((c) => (
            <EdgeCloudView key={c.seed} c={c} />
          ))}
        </div>
      ))}
    </div>
  );
}

function EdgeCloudView({ c }: { c: EdgeCloud }) {
  const w = c.cols * c.cell;
  const h = c.rows * c.cell;
  const right = c.slot === "tr" || c.slot === "br";
  const bottom = c.slot === "bl" || c.slot === "br";
  const pos: CSSProperties =
    c.slot === "ml"
      ? { left: 0, top: `${c.top.toFixed(1)}%` }
      : { [right ? "right" : "left"]: 0, [bottom ? "bottom" : "top"]: 0 };
  const tx = (right ? 1 : -1) * c.ox * 100;
  const ty = c.slot === "ml" ? -50 : (bottom ? 1 : -1) * c.oy * 100;
  return (
    <div
      className="sky-edge-cloud absolute"
      style={{
        ...pos,
        width: w,
        height: h,
        transformOrigin: `${right ? "right" : "left"} ${c.slot === "ml" ? "center" : bottom ? "bottom" : "top"}`,
        transform: `scale(var(--edge-scale)) translate(${tx.toFixed(1)}%, ${ty.toFixed(1)}%)`,
      }}
    >
      <div
        className="sky-edge-wave absolute inset-0"
        style={
          {
            "--wave-dx": `${c.wave.dx.toFixed(1)}px`,
            "--wave-dy": `${c.wave.dy.toFixed(1)}px`,
            animationDuration: `${c.wave.dur.toFixed(2)}s`,
            animationDelay: `${c.wave.delay.toFixed(2)}s`,
          } as CSSProperties
        }
      >
        <BlockCloud seed={c.seed} cols={c.cols} rows={c.rows} cell={c.cell} fill={0.6} shadow={1.6} />
      </div>
    </div>
  );
}
