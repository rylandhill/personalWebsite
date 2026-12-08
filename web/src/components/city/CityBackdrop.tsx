"use client";

import { memo, useState } from "react";
import type { CityId } from "@/content/types";
import { MAP_TILE_H, mapTileUrl } from "./cityMaps";
import { footage, usesMinecraftFootage } from "./footage";
import { FootageLayer } from "./FootageLayer";

/**
 * City backdrop slot: the ground, seen from directly above.
 *
 * Contract (the sky never looks inside this component):
 *  - `city`     which city to show. When it changes, the previous city is kept and
 *               crossfaded out as `progress` runs 0 -> 1.
 *  - `drift`    ground offset in CSS px. `y` is unbounded and grows over time: the ground
 *               scrolls toward the bottom of the screen (the wind/footage direction) and also
 *               follows the camera's vertical travel. `x` is a small lateral parallax.
 *  - `progress` 0..1 travel between clouds (eased). 1 when idle. Jumps straight to 1
 *               under prefers-reduced-motion, which should read as a cut.
 *  - `depth`    ground zoom, 1 at section level. Above 1 while a topic cloud is open: the
 *               camera has dropped below the section's cloud, so the ground is scaled up
 *               around the screen centre (the vignette is not, so no edge ever shows).
 *
 * Re-rendered every animation frame, so the per-frame path only changes transforms and
 * opacity; artwork (map tiles) is generated once per city.
 *
 * Footage (footage.ts) carries its own top-to-bottom motion, so it ignores `drift` and is
 * never translated: it stays centred and cropped by object-fit: cover.
 */
export type CityBackdropProps = {
  city: CityId;
  drift: { x: number; y: number };
  progress: number;
  depth?: number;
};

type FadeState = { current: CityId; from: CityId | null };

export function CityBackdrop({ city, drift, progress, depth = 1 }: CityBackdropProps) {
  const [fade, setFade] = useState<FadeState>({ current: city, from: null });
  let f = fade;
  if (city !== fade.current) {
    // Keep whichever outgoing city is more visible right now.
    const from = fade.from && progress < 0.5 && fade.from !== city ? fade.from : fade.current;
    f = { current: city, from };
    setFade(f);
  } else if (fade.from && progress >= 1) {
    f = { current: city, from: null };
    setFade(f);
  }
  const t = f.from ? smoothstep(0.08, 0.92, progress) : 1;

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#5d7550]" aria-hidden>
      <div
        className="absolute inset-0"
        style={{ transform: depth === 1 ? undefined : `scale(${depth.toFixed(4)})`, willChange: "transform" }}
      >
        {f.from && <AnyCityLayer key={f.from} city={f.from} drift={drift} progress={progress} opacity={1} />}
        <AnyCityLayer key={f.current} city={f.current} drift={drift} progress={progress} opacity={t} />
      </div>
      <Shade />
    </div>
  );
}

/** Real footage when the city has it, otherwise the drawn map. */
function AnyCityLayer({
  city,
  drift,
  progress,
  opacity,
}: {
  city: CityId;
  drift: { x: number; y: number };
  progress: number;
  opacity: number;
}) {
  const clip = footage[city];
  if (clip) return <FootageLayer clip={clip} progress={progress} opacity={opacity} />;
  return <MapLayer city={city} drift={drift} opacity={opacity} />;
}

const mod = (n: number, m: number) => ((n % m) + m) % m;
const LATERAL = 200; // px of slack on each side for lateral parallax

function MapLayer({
  city,
  drift,
  opacity,
}: {
  city: CityId;
  drift: { x: number; y: number };
  opacity: number;
}) {
  const x = Math.max(-LATERAL, Math.min(LATERAL, drift.x));
  const y = mod(drift.y, MAP_TILE_H);
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ opacity, willChange: "opacity" }}>
      <MapTile
        city={city}
        transform={`translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`}
      />
    </div>
  );
}

const MapTile = memo(function MapTile({ city, transform }: { city: CityId; transform: string }) {
  return (
    <div
      className="absolute"
      style={{
        left: -LATERAL,
        right: -LATERAL,
        top: -MAP_TILE_H,
        bottom: 0,
        backgroundImage: mapTileUrl(city),
        backgroundRepeat: "repeat",
        // Tile centre (the avenue) on the screen centre.
        backgroundPosition: "center top",
        imageRendering: "pixelated",
        transform,
        willChange: "transform",
      }}
    />
  );
});

/** Soft vignette: keeps clouds, labels and the panel readable over busy ground. */
const Shade = memo(function Shade() {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          "radial-gradient(120% 90% at 50% 50%, rgba(8,16,32,0) 45%, rgba(8,16,32,0.38) 100%), linear-gradient(rgba(190,215,240,0.10), rgba(190,215,240,0.10))",
      }}
    />
  );
});

/**
 * Credits behind a small "i" button (top-left on desktop, bottom-left on phones): the Mojang
 * disclaimer for the Minecraft footage, the Arnis credit and the OpenStreetMap attribution.
 * Hover or keyboard focus shows it on desktop; a tap toggles it on touch screens. Rendered by
 * the sky on top of every layer (see SkyScene), so clouds and panels never cover it.
 */
export const FootageCredit = memo(function FootageCredit() {
  const [open, setOpen] = useState(false);
  if (!usesMinecraftFootage) return null;
  return (
    <div
      className="sky-credit fixed z-[60]"
      data-open={open ? "true" : undefined}
      onMouseLeave={() => setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <button
        type="button"
        className="sky-credit-btn"
        aria-label="Credits"
        aria-expanded={open}
        aria-controls="sky-credit-text"
        onClick={() => setOpen((o) => !o)}
        onBlur={(e) => {
          if (!e.currentTarget.parentElement?.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        i
      </button>
      <div id="sky-credit-text" role="note" className="sky-credit-pop">
        <p>City footage and cloud shapes from Minecraft.</p>
        <p>
          Cities generated with{" "}
          <a href="https://github.com/louis-e/arnis" target="_blank" rel="noopener noreferrer">
            Arnis
          </a>{" "}
          by <span className="whitespace-nowrap">louis-e</span>.
        </p>
        <p>
          Map data ©{" "}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
            OpenStreetMap
          </a>{" "}
          contributors.
        </p>
        <p className="sky-credit-legal">
          NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.
        </p>
      </div>
    </div>
  );
});

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
