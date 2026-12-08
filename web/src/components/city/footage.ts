import type { CityId } from "@/content/types";

/**
 * Recorded Minecraft footage per city. A city listed here plays its looping video;
 * any city missing from this map falls back to the drawn placeholder skyline.
 *
 * Put files in public/footage/ and list them here, best format first, e.g.
 *   toronto: {
 *     sources: [
 *       { src: "/footage/toronto-1080.av1.mp4", type: 'video/mp4; codecs="av01.0.08M.08"' },
 *       { src: "/footage/toronto-1080.h264.mp4", type: "video/mp4" },
 *     ],
 *     mobile: [{ src: "/footage/toronto-720.av1.mp4", type: 'video/mp4; codecs="av01.0.05M.08"' }],
 *     poster: "/footage/toronto-poster.webp",
 *   },
 */
export type CityFootage = {
  sources: { src: string; type: string }[];
  /** Optional smaller encodes used on narrow screens. */
  mobile?: { src: string; type: string }[];
  poster: string;
};

export const footage: Partial<Record<CityId, CityFootage>> = {
  // Clips are encoded as seamless loops by scripts/loop-encode.sh: the last 3 s crossfade into
  // the first 3 s. Uncropped; redo after the crop pass.
  //
  // Queen St W & Bathurst -> Queen St E & Broadview, top-down, ~5 min loop.
  toronto: {
    sources: [
      { src: "/footage/toronto-720.av1.mp4", type: 'video/mp4; codecs="av01.0.05M.08"' },
      { src: "/footage/toronto-720.h264.mp4", type: "video/mp4" },
    ],
    poster: "/footage/toronto-poster.jpg",
  },
  // East -> west across Carmel, IN (1985,87 -> -7074,214), top-down facing west, ~10 min loop.
  carmel: {
    sources: [
      { src: "/footage/carmel-720.av1.mp4", type: 'video/mp4; codecs="av01.0.05M.08"' },
      { src: "/footage/carmel-720.h264.mp4", type: "video/mp4" },
    ],
    poster: "/footage/carmel-poster.jpg",
  },
  // South -> north through Collingwood, ON (250,1391 -> -141,-1430), top-down, ~5 min loop.
  // Recorded in the world folder named "Blue Mountains".
  collingwood: {
    sources: [
      { src: "/footage/collingwood-720.av1.mp4", type: 'video/mp4; codecs="av01.0.05M.08"' },
      { src: "/footage/collingwood-720.h264.mp4", type: "video/mp4" },
    ],
    poster: "/footage/collingwood-poster.jpg",
  },
  // East -> west along West Vancouver's shore (3929,172 -> -57,-1085), top-down, ~5 min loop.
  "west-vancouver": {
    sources: [
      { src: "/footage/west-vancouver-720.av1.mp4", type: 'video/mp4; codecs="av01.0.05M.08"' },
      { src: "/footage/west-vancouver-720.h264.mp4", type: "video/mp4" },
    ],
    poster: "/footage/west-vancouver-poster.jpg",
  },
  // West -> east through Waterloo, ON (-1269,738 -> 1400,110), top-down, ~3 min loop.
  waterloo: {
    sources: [
      { src: "/footage/waterloo-720.av1.mp4", type: 'video/mp4; codecs="av01.0.05M.08"' },
      { src: "/footage/waterloo-720.h264.mp4", type: "video/mp4" },
    ],
    poster: "/footage/waterloo-poster.jpg",
  },
};

/** True once any city uses Minecraft footage, so the Mojang disclaimer must show. */
export const usesMinecraftFootage = Object.keys(footage).length > 0;
