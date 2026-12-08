"use client";

import type { SkyGraph } from "./graph";

// Section list: one solid rounded box with a row per section (top-right, in the same
// bottom-to-top order as the clouds; a single row along the top on phones). On hover/focus a
// row fills white and its name is knocked out of the fill, so the city shows through the
// letters. The knockout is an SVG mask (white rect,
// black text) layered over the button; the plain HTML label underneath sizes the box and is
// what screen readers get.
export function SkyNav({
  graph,
  focusedId,
  onGo,
}: {
  graph: SkyGraph;
  focusedId: string;
  onGo: (id: string) => void;
}) {
  return (
    <nav aria-label="Sections" className="sky-tabs fixed z-50">
      <ul className="flex">
        {graph.placed.map((p) => {
          const id = p.node.id;
          const maskId = `sky-tab-mask-${id}`;
          return (
            <li key={id}>
              <button
                type="button"
                className="sky-tab"
                aria-current={id === focusedId ? "true" : undefined}
                onClick={() => onGo(id)}
              >
                <span className="sky-tab-label">{p.node.nav ?? p.node.title}</span>
                <svg className="sky-tab-fill" aria-hidden>
                  <defs>
                    <mask id={maskId}>
                      <rect width="100%" height="100%" fill="white" />
                      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fill="black">
                        {p.node.nav ?? p.node.title}
                      </text>
                    </mask>
                  </defs>
                  <rect width="100%" height="100%" fill="white" mask={`url(#${maskId})`} />
                </svg>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
