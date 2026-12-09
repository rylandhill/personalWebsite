"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { IconName } from "@/content/types";
import { SkyIcon } from "./icons";

// The focused cloud, opened: a near-opaque, blocky card sitting on the big cloud that frames
// it (desktop), or a sheet hanging from the cloud (mobile). Near-opaque on purpose: the
// footage underneath is busy. Shows a section without topics, or one topic of a section;
// for a topic, `back` returns to the section's cloud.
export function SkyPanel({
  title,
  icon,
  summary,
  cityLabel,
  content,
  open,
  back,
}: {
  title: string;
  icon?: IconName;
  summary?: string;
  /** City chip in the header (sections only; topic panels leave it out). */
  cityLabel?: string;
  /** Pre-rendered <CloudContent blocks/> (rendered on the server). */
  content: ReactNode;
  open: boolean;
  back?: { label: string; onClick: () => void };
}) {
  // Which edges have more content past them: drives the fades and the "more below" cue.
  const scroller = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ up: false, down: false });
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const update = () => {
      const up = el.scrollTop > 2;
      const down = el.scrollTop + el.clientHeight < el.scrollHeight - 2;
      setMore((m) => (m.up === up && m.down === down ? m : { up, down }));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [content, open]);

  return (
    <section
      aria-labelledby="sky-panel-title"
      aria-hidden={!open}
      inert={!open}
      data-open={open}
      className="sky-panel z-40 flex flex-col overflow-visible text-slate-900"
    >
      <header className="sky-rim flex items-start gap-3 border-b-2 px-6 pt-5 pb-4 sm:px-8 sm:pt-6">
        {back ? (
          <button
            type="button"
            onClick={back.onClick}
            aria-label={`Back to ${back.label}`}
            title={`Back to ${back.label}`}
            className="mt-0.5 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center bg-[#eef0f3] text-slate-700 shadow-[2px_2px_0_rgba(15,40,80,0.2)] transition hover:bg-sky-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
        ) : null}
        {icon && (
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center bg-sky-600 text-white shadow-[2px_2px_0_rgba(15,40,80,0.3)]">
            <SkyIcon name={icon} className="h-[18px] w-[18px]" />
          </span>
        )}
        <div className="min-w-0">
          <h2 id="sky-panel-title" className="text-xl font-bold sm:text-2xl">
            {title}
          </h2>
          {summary && <p className="mt-0.5 text-sm text-slate-600">{summary}</p>}
        </div>
        {cityLabel ? (
          <span className="ml-auto shrink-0 bg-[#eef0f3] px-2.5 py-1 text-[11px] uppercase tracking-wider text-slate-500">
            {cityLabel}
          </span>
        ) : null}
      </header>
      {/* Layout inline (not only in globals.css) so the well always clips to the panel, even
          when a dev server serves a stale stylesheet. */}
      <div
        className="sky-well"
        data-more-up={more.up}
        data-more-down={more.down}
        style={{ position: "relative", display: "flex", flexDirection: "column", flex: "1 1 auto", minHeight: 0 }}
      >
        <div ref={scroller} className="sky-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6">
          <div>{content}</div>
        </div>
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          className="sky-more"
          onClick={() => scroller.current?.scrollBy({ top: scroller.current.clientHeight * 0.8, behavior: "smooth" })}
        >
          <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
          More
        </button>
      </div>
    </section>
  );
}
