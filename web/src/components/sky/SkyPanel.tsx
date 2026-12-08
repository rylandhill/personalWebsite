"use client";

import type { ReactNode } from "react";
import type { CloudNode } from "@/content/types";
import { getCity } from "@/components/city/cityMaps";
import { SkyIcon } from "./icons";

// The focused cloud, opened: a near-opaque, blocky card sitting on the big cloud that frames
// it (desktop), or a sheet hanging from the cloud (mobile). Near-opaque on purpose: the
// footage underneath is busy.
export function SkyPanel({
  node,
  content,
  open,
}: {
  node: CloudNode;
  /** Pre-rendered <CloudContent blocks/> for this node (rendered on the server). */
  content: ReactNode;
  open: boolean;
}) {
  return (
    <section
      aria-labelledby="sky-panel-title"
      aria-hidden={!open}
      inert={!open}
      data-open={open}
      className="sky-panel z-40 flex flex-col overflow-visible text-slate-900"
    >
      <header className="sky-rim flex items-start gap-3 border-b-2 px-6 pt-5 pb-4 sm:px-8 sm:pt-6">
        {node.icon && (
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center bg-sky-600 text-white shadow-[2px_2px_0_rgba(15,40,80,0.3)]">
            <SkyIcon name={node.icon} className="h-[18px] w-[18px]" />
          </span>
        )}
        <div className="min-w-0">
          <h2 id="sky-panel-title" className="text-xl font-bold sm:text-2xl">
            {node.title}
          </h2>
          {node.summary && <p className="mt-0.5 text-sm text-slate-600">{node.summary}</p>}
        </div>
        <span className="ml-auto shrink-0 bg-[#eef0f3] px-2.5 py-1 text-[11px] uppercase tracking-wider text-slate-500">
          {getCity(node.city).label}
        </span>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5 sm:px-8">
        {content}
      </div>
    </section>
  );
}
