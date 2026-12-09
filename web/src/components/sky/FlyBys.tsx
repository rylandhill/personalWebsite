"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

// Every so often something flies over the city, under the clouds: a gull, a small flock, a
// paper plane or a hot-air balloon. Original top-down pixel art, drawn facing up (north) and
// rotated to its heading, with a soft shadow on the ground below to show its height.
// Nothing spawns with reduced motion, or while the tab is hidden.

type Kind = "gull" | "flock" | "plane" | "balloon";

type Flier = {
  id: number;
  kind: Kind;
  from: [number, number];
  to: [number, number];
  angle: number; // deg, 0 = flying up the screen
  ms: number;
};

// ---- Sprites: rows of palette keys, "." = empty. ----------------------------------------

const PAL: Record<string, string> = {
  W: "#ffffff",
  w: "#e6eaef",
  G: "#a9b2bd",
  D: "#4b5563",
  O: "#f59e0b",
  R: "#e5484d",
  Y: "#ffd23f",
  B: "#8b5a2b",
  P: "#f4f6f8",
  p: "#c9d1db",
};

const GULL_UP = [
  "......O......",
  ".....WWW.....",
  "DGG..WWW..GGD",
  ".DGGGWWWGGGD.",
  "...GGWWWGG...",
  ".....WWW.....",
  ".....wWw.....",
  "....ww.ww....",
];
const GULL_DOWN = [
  "......O......",
  ".....WWW.....",
  ".....WWW.....",
  "...GGWWWGG...",
  ".DGGGWWWGGGD.",
  "DG...wWw...GD",
  ".....wWw.....",
  "....ww.ww....",
];
const MINI_UP = ["D.....D", "WW...WW", ".WW.WW.", "...W...", "...w..."];
const MINI_DOWN = [".......", ".......", "DWWWWWD", ".GWWWG.", "...w..."];
const PLANE = [
  "....P....",
  "....P....",
  "...PPP...",
  "...PpP...",
  "..PPpPP..",
  "..PPpPP..",
  ".PPPpPPP.",
  ".PPPpPPP.",
  "PPPPpPPPP",
  "PPP.p.PPP",
  "PP..p..PP",
];

function balloon(): string[] {
  // Round envelope seen from above: alternating red / yellow gores, a darker crown, and the
  // basket peeking out below (the wind carries it down the screen).
  const n = 13;
  const c = (n - 1) / 2;
  const rows: string[] = [];
  for (let y = 0; y < n; y++) {
    let row = "";
    for (let x = 0; x < n; x++) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.hypot(dx, dy);
      if (r > c + 0.45) row += ".";
      else if (r < 1.2) row += "B";
      else {
        const gore = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * 10) % 2;
        row += gore ? "R" : "Y";
      }
    }
    rows.push(row);
  }
  return rows;
}
const BALLOON = balloon();

function Pixels({ rows, px, shadow = false }: { rows: string[]; px: number; shadow?: boolean }) {
  const w = rows[0].length;
  const h = rows.length;
  const rects: ReactNode[] = [];
  rows.forEach((row, y) =>
    [...row].forEach((k, x) => {
      if (k === ".") return;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={shadow ? "#0b1220" : PAL[k]} />);
    }),
  );
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w * px} height={h * px} shapeRendering="crispEdges" style={{ display: "block" }}>
      {rects}
    </svg>
  );
}

/** Two frames that alternate (wing beats). */
function Flap({ a, b, px, shadow, period, delay = 0 }: { a: string[]; b: string[]; px: number; shadow?: boolean; period: number; delay?: number }) {
  return (
    <span className="relative block" style={{ ["--flap" as string]: `${period}ms`, ["--flap-delay" as string]: `${delay}ms` }}>
      <span className="flap-a block">
        <Pixels rows={a} px={px} shadow={shadow} />
      </span>
      <span className="flap-b absolute inset-0 block">
        <Pixels rows={b} px={px} shadow={shadow} />
      </span>
    </span>
  );
}

function Sprite({ kind, px, shadow }: { kind: Kind; px: number; shadow?: boolean }) {
  if (kind === "gull") return <Flap a={GULL_UP} b={GULL_DOWN} px={px} shadow={shadow} period={420} />;
  if (kind === "plane") return <Pixels rows={PLANE} px={px} shadow={shadow} />;
  if (kind === "balloon") return <Pixels rows={BALLOON} px={px + 1} shadow={shadow} />;
  // A loose V of five small birds, each beating its wings out of step.
  const spots: [number, number][] = [[0, 0], [-1, 1], [1, 1], [-2, 2], [2, 2.2]];
  const gap = 10 * px;
  return (
    <span className="relative block" style={{ width: gap * 5, height: gap * 3.5 }}>
      {spots.map(([x, y], i) => (
        <span key={i} className="absolute" style={{ left: gap * 2 + x * gap, top: y * gap }}>
          <Flap a={MINI_UP} b={MINI_DOWN} px={px} shadow={shadow} period={300 + i * 25} delay={-i * 90} />
        </span>
      ))}
    </span>
  );
}

// ---- Flight plans ------------------------------------------------------------------------

const KINDS: [Kind, number][] = [["gull", 0.4], ["flock", 0.25], ["plane", 0.15], ["balloon", 0.2]];

function pickKind(): Kind {
  let r = Math.random();
  for (const [k, w] of KINDS) if ((r -= w) <= 0) return k;
  return "gull";
}

function plan(id: number, vw: number, vh: number, only?: Kind): Flier {
  const kind = only ?? pickKind();
  const m = 140; // start/end this far off-screen
  if (kind === "balloon") {
    // Drifts with the wind (the footage scrolls top to bottom), slowly, without turning.
    const x0 = vw * (0.15 + Math.random() * 0.7);
    return { id, kind, from: [x0, -m], to: [x0 + (Math.random() - 0.5) * vw * 0.3, vh + m], angle: 0, ms: 38000 + Math.random() * 10000 };
  }
  // Enter from one edge, leave by the opposite one at a random point along it.
  const side = Math.floor(Math.random() * 4);
  const along = () => 0.1 + Math.random() * 0.8;
  const pts: [number, number][] = [
    [vw * along(), -m],
    [vw + m, vh * along()],
    [vw * along(), vh + m],
    [-m, vh * along()],
  ];
  const from = pts[side];
  const to = pts[(side + 2) % 4];
  const angle = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI + 90;
  const dist = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const speed = kind === "plane" ? 260 : kind === "flock" ? 120 : 150; // px/s
  return { id, kind, from, to, angle, ms: (dist / speed) * 1000 * (0.85 + Math.random() * 0.3) };
}

function FlierView({ f, px, onDone }: { f: Flier; px: number; onDone: (id: number) => void }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const at = ([x, y]: [number, number]) => `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${f.angle}deg)`;
    const anim = node.animate([{ transform: at(f.from) }, { transform: at(f.to) }], { duration: f.ms, easing: "linear", fill: "forwards" });
    anim.onfinish = () => onDone(f.id);
    return () => anim.cancel();
  }, [f, onDone]);
  // Shadow: higher fliers (the balloon) cast it further away and softer.
  const lift = f.kind === "balloon" ? 70 : f.kind === "plane" ? 26 : 34;
  return (
    <div ref={el} className="absolute left-0 top-0" style={{ transform: `translate(${f.from[0]}px, ${f.from[1]}px) translate(-50%, -50%)` }}>
      {/* The shadow falls down-right in screen space, whatever the heading. */}
      <div
        className="absolute left-0 top-0"
        style={{
          transform: `rotate(${-f.angle}deg) translate(${lift * 0.6}px, ${lift}px) rotate(${f.angle}deg)`,
          opacity: f.kind === "balloon" ? 0.3 : 0.38,
          filter: `blur(${f.kind === "balloon" ? 2.5 : 1}px)`,
        }}
      >
        <Sprite kind={f.kind} px={px} shadow />
      </div>
      <div className="relative">
        <Sprite kind={f.kind} px={px} />
      </div>
    </div>
  );
}

export function FlyBys() {
  const [fliers, setFliers] = useState<Flier[]>([]);
  const [px, setPx] = useState(5);
  const nextId = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Preview: ?flyby=gull (or flock, plane, balloon) sends that one every few seconds.
    const only = new URLSearchParams(window.location.search).get("flyby") as Kind | null;
    const preview = !!only && KINDS.some(([k]) => k === only);
    let timer = 0;
    const schedule = (ms: number) => {
      timer = window.setTimeout(() => {
        if (!document.hidden) {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          setPx(vw < 640 ? 4 : 5);
          setFliers((list) => (list.length >= 2 ? list : [...list, plan(nextId.current++, vw, vh, preview ? only! : undefined)]));
        }
        schedule(preview ? 3000 : 10000 + Math.random() * 14000);
      }, ms);
    };
    schedule(preview ? 300 : 5000 + Math.random() * 4000);
    return () => window.clearTimeout(timer);
  }, []);

  const done = useCallback((id: number) => setFliers((list) => list.filter((f) => f.id !== id)), []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[5] overflow-hidden" aria-hidden>
      {fliers.map((f) => (
        <FlierView key={f.id} f={f} px={px} onDone={done} />
      ))}
    </div>
  );
}
