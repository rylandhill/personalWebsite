"use client";

import { trailTo, type SkyGraph } from "./graph";

// Breadcrumb (top-left), a vertical minimap of the climb (top-right; next is up, like the
// sky), and previous / next buttons (bottom).
export function SkyNav({
  graph,
  focusedId,
  prevId,
  nextId,
  onGo,
}: {
  graph: SkyGraph;
  focusedId: string;
  prevId: string | null;
  nextId: string | null;
  onGo: (id: string) => void;
}) {
  const title = (id: string) => graph.byId.get(id)!.node.title;
  const trail = trailTo(graph, focusedId);

  // Minimap geometry: same orientation as the sky (the workflow climbs upward).
  const xs = graph.placed.map((p) => p.ux);
  const ys = graph.placed.map((p) => p.uy);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const UX = 22; // px per unit
  const UY = 24;
  const pad = 12;
  const w = Math.max(24, (Math.max(...xs) - minX) * UX + pad * 2);
  const h = (Math.max(...ys) - minY) * UY + pad * 2;
  const xOff = (w - ((Math.max(...xs) - minX) * UX + pad * 2)) / 2;
  const pos = (id: string) => {
    const p = graph.byId.get(id)!;
    return { x: (p.ux - minX) * UX + pad + xOff, y: (p.uy - minY) * UY + pad };
  };

  const btn =
    "flex h-10 items-center gap-1.5 rounded-sm px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-white disabled:opacity-35 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-sky-700";

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className="fixed left-3 top-3 z-50 max-w-[calc(100vw-5.5rem)] rounded-md bg-white/85 px-4 py-2 text-sm shadow-[3px_3px_0_rgba(12,22,40,0.2)] backdrop-blur-md sm:left-5 sm:top-5"
      >
        <ol className="flex flex-wrap items-center gap-1 text-slate-600">
          {trail.map((id, i) => (
            <li key={id} className="flex items-center gap-1">
              {i > 0 && <span aria-hidden className="text-slate-400">/</span>}
              {id === focusedId ? (
                <span aria-current="page" className="font-semibold text-slate-900">
                  {title(id)}
                </span>
              ) : (
                <button type="button" onClick={() => onGo(id)} className="hover:text-slate-900 hover:underline">
                  {title(id)}
                </button>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <nav
        aria-label="Map of the sky"
        className="fixed right-3 top-3 z-50 rounded-md bg-white/85 shadow-[3px_3px_0_rgba(12,22,40,0.2)] backdrop-blur-md sm:right-5 sm:top-5"
      >
        <div className="relative" style={{ width: w, height: h }}>
          <svg width={w} height={h} className="absolute inset-0" aria-hidden>
            {graph.edges.map(([a, b]) => {
              const p = pos(a);
              const q = pos(b);
              return (
                <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="rgb(100 116 139 / 0.45)" strokeWidth={1.5} />
              );
            })}
          </svg>
          {graph.placed.map((p) => {
            const c = pos(p.node.id);
            const active = p.node.id === focusedId;
            return (
              <button
                key={p.node.id}
                type="button"
                title={p.node.title}
                aria-label={p.node.title}
                aria-current={active ? "step" : undefined}
                onClick={() => onGo(p.node.id)}
                className="absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center focus-visible:outline-2 focus-visible:outline-sky-700"
                style={{ left: c.x, top: c.y }}
              >
                <span
                  className={
                    active
                      ? "h-3 w-3 bg-sky-600 ring-4 ring-sky-600/20"
                      : "h-2 w-2 bg-slate-500/70 hover:bg-slate-700"
                  }
                />
              </button>
            );
          })}
        </div>
      </nav>

      <nav
        aria-label="Workflow"
        className="sky-dock fixed left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-md bg-white/85 p-1 shadow-[3px_3px_0_rgba(12,22,40,0.22)] backdrop-blur-md"
      >
        <button
          type="button"
          className={btn}
          disabled={!prevId}
          onClick={() => prevId && onGo(prevId)}
          aria-label={prevId ? `Previous: ${title(prevId)}` : "Previous"}
          aria-keyshortcuts="ArrowDown ArrowLeft"
        >
          <span aria-hidden>↓</span>
          <span className="max-w-[9rem] truncate">{prevId ? title(prevId) : "Start"}</span>
        </button>
        <span aria-hidden className="h-6 w-px bg-slate-900/10" />
        <button
          type="button"
          className={btn}
          disabled={!nextId}
          onClick={() => nextId && onGo(nextId)}
          aria-label={nextId ? `Next: ${title(nextId)}` : "Next"}
          aria-keyshortcuts="ArrowUp ArrowRight"
        >
          <span className="max-w-[9rem] truncate">{nextId ? title(nextId) : "Top"}</span>
          <span aria-hidden>↑</span>
        </button>
      </nav>
    </>
  );
}
