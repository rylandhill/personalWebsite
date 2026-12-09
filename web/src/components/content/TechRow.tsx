"use client";

import type { ReactNode, SyntheticEvent } from "react";

// A row of tech tiles. When a tile is hovered or focused, nudge its name tag sideways so it
// stays inside the panel's scroll area (a tag centred over a tile at either edge would be clipped).
export function TechRow({ children }: { children: ReactNode }) {
  const nudge = (e: SyntheticEvent) => {
    const tile = (e.target as HTMLElement).closest<HTMLElement>(".tech-tile");
    const label = tile?.querySelector<HTMLElement>(".tech-label");
    const box = tile?.closest<HTMLElement>(".sky-scroll") ?? document.documentElement;
    if (!tile || !label) return;
    label.style.setProperty("--nudge", "0px");
    const l = label.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    const pad = 6;
    const scrollbar = box.offsetWidth - box.clientWidth;
    const left = b.left + pad;
    const right = b.right - scrollbar - pad;
    const shift = l.left < left ? left - l.left : l.right > right ? right - l.right : 0;
    label.style.setProperty("--nudge", `${Math.round(shift)}px`);
  };
  return (
    <ul className="flex flex-wrap gap-2" onPointerOver={nudge} onFocus={nudge}>
      {children}
    </ul>
  );
}
