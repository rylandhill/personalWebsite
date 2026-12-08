"use client";

import { useEffect, useRef, useState } from "react";
import type { CityFootage } from "./footage";

/**
 * Looping muted top-down footage for one city. The clip carries its own motion (the city
 * scrolls from the top of the frame to the bottom), so it is never panned. Travel between
 * clouds (progress < 1) speeds playback up, so a hop reads as flying faster along the street.
 *
 * Cropping: object-fit: cover + object-position: center, with no transform on the video.
 * On narrow or portrait screens the SIDES are cropped and the centre (the street the camera
 * follows) stays put; the picture is never stretched.
 */
export function FootageLayer({
  clip,
  progress,
  opacity,
}: {
  clip: CityFootage;
  progress: number;
  opacity: number;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(false);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nw = window.matchMedia("(max-width: 640px)");
    const sync = () => {
      setReduced(rm.matches);
      setNarrow(nw.matches);
    };
    sync();
    rm.addEventListener("change", sync);
    nw.addEventListener("change", sync);
    return () => {
      rm.removeEventListener("change", sync);
      nw.removeEventListener("change", sync);
    };
  }, []);

  // Boost playback while travelling (peaks mid-hop); only touch the element when it changes.
  const rate = progress < 1 ? 1 + 1.5 * Math.sin(Math.PI * progress) : 1;
  const rounded = Math.round(rate * 10) / 10;
  useEffect(() => {
    const v = ref.current;
    if (v && v.playbackRate !== rounded) v.playbackRate = rounded;
  }, [rounded]);

  const sources = narrow && clip.mobile?.length ? clip.mobile : clip.sources;

  return (
    <div className="absolute inset-0" style={{ opacity, willChange: "opacity" }}>
      {reduced ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={clip.poster} alt="" className="absolute inset-0 h-full w-full object-cover object-center" />
      ) : (
        <video
          key={narrow ? "m" : "d"}
          ref={ref}
          className="absolute inset-0 h-full w-full object-cover object-center"
          poster={clip.poster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
        >
          {sources.map((s) => (
            <source key={s.src} src={s.src} type={s.type} />
          ))}
        </video>
      )}
    </div>
  );
}
