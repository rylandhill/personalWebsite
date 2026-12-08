"use client";

import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/content/types";
import { SkyIcon } from "./icons";

// Images button (beside the hide toggle) and the slideshow it opens: the photos taken in
// the current section's city. Photos come from public/photos/<city>/ (see content/photos.ts).

export function PhotosButton({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  return (
    <button
      type="button"
      className="sky-photos sky-credit-btn fixed z-[60]"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label="Photos from this city"
      title="Photos"
      onClick={onOpen}
    >
      <SkyIcon name="image" className="h-[18px] w-[18px]" />
    </button>
  );
}

export function PhotoSlideshow({
  photos,
  cityLabel,
  onClose,
}: {
  photos: Photo[];
  cityLabel: string;
  onClose: () => void;
}) {
  const [i, setI] = useState(0);
  const n = photos.length;
  const idx = n ? ((i % n) + n) % n : 0;
  const photo = photos[idx];
  const closeRef = useRef<HTMLButtonElement>(null);
  const step = (d: number) => setI((v) => v + d);

  // Focus into the dialog; give focus back to whatever opened it on close.
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => prev?.focus?.();
  }, []);

  // Keys are captured here (and stopped) so the sky behind doesn't also navigate.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  // Swipe left/right on touch screens.
  const touch = useRef<{ x: number; y: number } | null>(null);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photos from ${cityLabel}`}
      className="sky-slides fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[rgba(8,14,26,0.86)] p-4 sm:p-10"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => {
        const t = e.touches[0];
        touch.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
      }}
      onTouchEnd={(e) => {
        const s = touch.current;
        touch.current = null;
        if (!s) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - s.x;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - s.y) * 1.5) step(dx < 0 ? 1 : -1);
      }}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-3 px-4 pt-4 text-white sm:px-6 sm:pt-5">
        <p className="text-sm sm:text-base">
          <span className="font-bold">{cityLabel}</span>
          {n > 1 ? <span className="ml-2 text-white/70">{idx + 1} / {n}</span> : null}
        </p>
        <button
          ref={closeRef}
          type="button"
          className="sky-credit-btn pointer-events-auto"
          aria-label="Close photos"
          onClick={onClose}
        >
          <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      {photo ? (
        <figure className="flex max-h-full min-h-0 w-full flex-col items-center gap-3 pt-10" onClick={(e) => e.target === e.currentTarget && onClose()}>
          {/* eslint-disable-next-line @next/next/no-img-element -- user photos of unknown size */}
          <img
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            decoding="async"
            className="sky-slide-img min-h-0 max-w-full rounded-xl border-2 border-white object-contain shadow-[4px_4px_0_rgba(0,0,0,0.35)]"
          />
          {photo.caption ? (
            <figcaption className="max-w-2xl text-center text-sm text-white/90">{photo.caption}</figcaption>
          ) : null}
          {/* Warm the neighbours so stepping is instant. */}
          {n > 1 ? (
            <span hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photos[(idx + 1) % n].src} alt="" loading="eager" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photos[(idx - 1 + n) % n].src} alt="" loading="eager" />
            </span>
          ) : null}
        </figure>
      ) : (
        <p className="rounded-xl border-2 border-white bg-[rgba(12,22,40,0.6)] px-5 py-4 text-center text-white">
          No photos of {cityLabel} yet.
        </p>
      )}

      {n > 1 ? (
        <>
          <button type="button" className="sky-slide-nav left-3 sm:left-6" aria-label="Previous photo" onClick={() => step(-1)}>
            <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button type="button" className="sky-slide-nav right-3 sm:right-6" aria-label="Next photo" onClick={() => step(1)}>
            <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </>
      ) : null}
    </div>
  );
}
