import type { TechId } from "./tech";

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
  | "play" | "external" | "code" | "briefcase" | "user" | "map-pin" | "music";

export type Block =
  | { type: "heading"; text: string; level?: 1 | 2 | 3 }
  | { type: "text"; text: string }                       // plain paragraph; supports **bold**, *italic*, [link](url)
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "links"; links: { label: string; href: string; icon?: IconName }[] }
  | { type: "image"; src: string; alt: string; caption?: string; width?: number; height?: number; href?: string; float?: "right"; narrow?: boolean } // width/height (intrinsic px) optional: reserve layout space, avoid shift; href makes the image a link; float: half width on the right with the following blocks wrapping round it (from the sm breakpoint); narrow: a third instead (tall/phone screenshots)
  | { type: "video"; source: "youtube" | "vimeo" | "file"; src: string; title: string; poster?: string }
  | { type: "file"; label: string; href: string; filename?: string; sizeLabel?: string; description?: string }
  | { type: "tags"; tags: string[] }
  // Groups of technology tiles (icons from src/content/tech.ts) that light up in their brand colour on hover.
  | { type: "tech"; groups: { label: string; items: TechId[] }[] }
  // A grid of album cards. cover: a path under public/, e.g. "/music/blonde.jpg" (square art).
  | { type: "albums"; albums: { title: string; artist: string; year?: number; cover?: string; why?: string; href?: string }[] };

/** A small cloud floating around a section's cloud; click it to fly in and read it. */
export type Topic = {
  id: string;              // url-safe, unique within its section; the hash becomes #section/topic
  title: string;           // label shown on the small cloud and as the panel title
  icon?: IconName;
  shape?: number;          // pick a different cloud outline (any number; preview at /dev/clouds)
  cover?: string;          // square image (path under public/) shown on the small cloud instead of the title
  subtitle?: string;       // line under the panel title, e.g. an album's artist
  blocks: Block[];
};

export type CloudNode = {
  id: string;              // url-safe, e.g. "about" — also used as the #hash
  title: string;           // short label shown on the cloud
  nav?: string;            // label in the section nav (and back buttons); defaults to title
  icon?: IconName;
  summary?: string;        // one-liner shown on hover before the cloud is focused
  tagline?: string;        // shown under the title on the focused cloud (sections with topics)
  city: CityId;            // which city the sky drifts over while this cloud is active
  next?: string[];         // ids of clouds this one links to (workflow edges); omit = linear order
  // With topics, the focused cloud shows just its title, city and tagline, ringed by one small
  // cloud per topic. With `link` (and no topics) it looks the same, with that link on the cloud
  // instead of small clouds. Otherwise focusing the cloud opens a panel with `blocks`.
  topics?: Topic[];
  link?: { label: string; href: string; icon?: IconName; download?: string }; // download: save-as file name (downloads instead of opening)
  blocks?: Block[];
};
