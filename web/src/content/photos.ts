import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { CityId, Photo } from "./types";

// Photos for each city's slideshow (the images button beside the hide toggle).
//
// To add photos: drop image files into public/photos/<city-id>/ (carmel, toronto, waterloo,
// west-vancouver, collingwood). They show in filename order, so prefix them 01-, 02-, ... to
// choose the order. Optional captions: a captions.json in the same folder mapping file name
// to caption, e.g. { "01-lake.jpg": "Lake Ontario at dusk" }.
//
// The folders are read on the server when the page renders (at build time in production, on
// every request in dev), so nothing else needs editing. Keep files web-sized: ~2000px on the
// long side and well under 1 MB each (JPEG/WebP/AVIF).

const CITY_IDS: CityId[] = ["carmel", "toronto", "waterloo", "west-vancouver", "collingwood"];
const IMAGE = /\.(jpe?g|png|webp|avif|gif)$/i;
const ROOT = path.join(process.cwd(), "public", "photos");

function readCaptions(dir: string): Record<string, string> {
  try {
    const parsed: unknown = JSON.parse(readFileSync(path.join(dir, "captions.json"), "utf8"));
    return parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

/** "02-blue-mountain_ski-hill.jpg" -> "blue mountain ski hill" */
function altFromName(file: string) {
  return file
    .replace(IMAGE, "")
    .replace(/^\d+[-_ ]*/, "")
    .replace(/[-_]+/g, " ")
    .trim();
}

function photosFor(city: CityId): Photo[] {
  const dir = path.join(ROOT, city);
  let files: string[];
  try {
    files = readdirSync(dir).filter((f) => IMAGE.test(f));
  } catch {
    return [];
  }
  files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const captions = readCaptions(dir);
  return files.map((f) => {
    const caption = typeof captions[f] === "string" ? captions[f] : undefined;
    return {
      src: `/photos/${city}/${encodeURIComponent(f)}`,
      alt: caption ?? (altFromName(f) || "Photo"),
      caption,
    };
  });
}

export function getCityPhotos(): Record<CityId, Photo[]> {
  return Object.fromEntries(CITY_IDS.map((c) => [c, photosFor(c)])) as Record<CityId, Photo[]>;
}
