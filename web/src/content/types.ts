// Shared content contract between the sky/cloud workflow and the content renderers.
// Sky code (src/components/sky) reads CloudNode[]; content code (src/components/content)
// renders Block[]. Change this file deliberately: both sides depend on it.

export type CityId =
  | "carmel"          // Carmel, Indiana
  | "waterloo"        // Waterloo, Ontario
  | "toronto"         // Toronto, Ontario
  | "collingwood"     // Collingwood, Ontario (Georgian Bay)
  | "west-vancouver"; // West Vancouver, British Columbia

export type IconName =
  | "github" | "linkedin" | "mail" | "globe" | "file" | "download"
  | "play" | "external" | "code" | "briefcase" | "user" | "map-pin" | "music" | "image";

export type Block =
  | { type: "heading"; text: string; level?: 1 | 2 | 3 }
  | { type: "text"; text: string }                       // plain paragraph; supports **bold**, *italic*, [link](url)
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "links"; links: { label: string; href: string; icon?: IconName }[] }
  | { type: "image"; src: string; alt: string; caption?: string; width?: number; height?: number } // width/height (intrinsic px) optional: reserve layout space, avoid shift
  | { type: "video"; source: "youtube" | "vimeo" | "file"; src: string; title: string; poster?: string }
  | { type: "file"; label: string; href: string; filename?: string; sizeLabel?: string; description?: string }
  | { type: "tags"; tags: string[] }
  // A grid of album cards. cover: a path under public/, e.g. "/music/blonde.jpg" (square art).
  | { type: "albums"; albums: { title: string; artist: string; year?: number; cover?: string; why?: string; href?: string }[] };

export type CloudNode = {
  id: string;              // url-safe, e.g. "resume" — also used as the #hash / route segment
  title: string;           // short label shown on the cloud
  icon?: IconName;
  summary?: string;        // one-liner shown before the cloud is opened
  city: CityId;            // which city the sky drifts over while this cloud is active
  next?: string[];         // ids of clouds this one links to (workflow edges); omit = linear order
  blocks: Block[];
};

/** One slideshow photo (see content/photos.ts, which builds these from public/photos/<city>/). */
export type Photo = { src: string; alt: string; caption?: string };
