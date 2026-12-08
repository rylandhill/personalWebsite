"use client";

import { useState } from "react";
import { Icon } from "./Icon";

// Click-to-load facade: nothing is requested from YouTube/Vimeo until the visitor clicks play.
// The poster is only what the content provides (local file recommended); with no poster we show
// a soft gradient so no third-party thumbnail request is made either.

export function youTubeId(src: string): string | null {
  if (/^[\w-]{11}$/.test(src)) return src;
  try {
    const u = new URL(src);
    if (u.hostname.endsWith("youtu.be")) return u.pathname.slice(1, 12) || null;
    const v = u.searchParams.get("v");
    if (v) return v;
    const m = u.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{11})/);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

export function vimeoId(src: string): string | null {
  if (/^\d+$/.test(src)) return src;
  const m = src.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return m ? m[1] : null;
}

function embedUrl(source: "youtube" | "vimeo", id: string): string {
  return source === "youtube"
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`
    : `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`;
}

export function VideoEmbed({
  source,
  src,
  title,
  poster,
}: {
  source: "youtube" | "vimeo";
  src: string;
  title: string;
  poster?: string;
}) {
  const [active, setActive] = useState(false);
  const id = source === "youtube" ? youTubeId(src) : vimeoId(src);

  if (!id) {
    return (
      <p className="rounded-xl bg-white/50 p-4 text-sm text-slate-600">
        Video unavailable: could not read a {source} id from “{src}”.
      </p>
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-gradient-to-br from-sky-200 via-sky-100 to-white shadow-sm ring-1 ring-sky-900/10">
      {active ? (
        <iframe
          src={embedUrl(source, id)}
          title={title}
          className="absolute inset-0 h-full w-full"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          onClick={() => setActive(true)}
          className="group absolute inset-0 flex h-full w-full items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-sky-600"
          aria-label={`Play video: ${title}`}
        >
          {poster ? (
            // eslint-disable-next-line @next/next/no-img-element -- poster may be any URL; no layout size known
            <img src={poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          ) : null}
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/60 to-transparent px-4 pt-8 pb-3 text-left text-sm font-medium text-white">
            {title}
          </span>
          <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-sky-800 shadow-lg ring-1 ring-sky-900/10 transition-transform group-hover:scale-110">
            <Icon name="play" size={22} className="translate-x-0.5" />
          </span>
          <span className="absolute top-2 right-3 text-[11px] text-slate-600/80 group-hover:text-slate-700">
            Loads from {source === "youtube" ? "YouTube" : "Vimeo"}
          </span>
        </button>
      )}
    </div>
  );
}
