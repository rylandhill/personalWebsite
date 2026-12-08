import type { CloudNode } from "./types";
import { downloads } from "./downloads";

// Site content. Inline formatting in text/list/caption strings: **bold**, *italic*, [label](url).
// Order here is the default workflow order when `next` is omitted.
// Placeholder copy was cleared on 2026-12-08: only headers, icons and city names remain.

export const clouds: CloudNode[] = [
  {
    id: "about",
    title: "About",
    icon: "user",
    city: "carmel",
    tagline: "Hi, I'm Ryland",
    next: ["projects", "experience"],
    topics: [
      {
        id: "bio",
        title: "Bio",
        icon: "user",
        blocks: [
          { type: "heading", text: "Bio", level: 1 },
          { type: "heading", text: "Places on the way", level: 3 },
          {
            type: "list",
            items: [
              "Carmel, Indiana",
              "Toronto, Ontario",
              "Waterloo, Ontario",
              "West Vancouver, British Columbia",
              "Collingwood, Ontario",
            ],
          },
        ],
      },
      {
        id: "hobbies",
        title: "Hobbies",
        icon: "heart",
        blocks: [{ type: "heading", text: "Hobbies", level: 1 }],
      },
    ],
  },
  {
    id: "projects",
    title: "Projects",
    icon: "code",
    city: "toronto",
    next: ["experience"],
    blocks: [
      { type: "heading", text: "Projects", level: 1 },
      { type: "heading", text: "Project One", level: 2 },
      { type: "heading", text: "Project Two", level: 2 },
      { type: "heading", text: "Project Three", level: 2 },
    ],
  },
  {
    id: "experience",
    title: "Experience",
    icon: "briefcase",
    city: "waterloo",
    next: ["music"],
    blocks: [
      { type: "heading", text: "Experience", level: 1 },
      { type: "heading", text: "Education", level: 2 },
    ],
  },
  {
    id: "music",
    title: "Music",
    icon: "music",
    city: "west-vancouver",
    next: ["contact"],
    blocks: [
      { type: "heading", text: "Favourite albums", level: 1 },
      // One entry per album. Put square cover art in public/music/ and point `cover` at it.
      // `why` is the short bit about the album; `href` (optional) links the title out.
      {
        type: "albums",
        albums: [
          // { title: "Album", artist: "Artist", year: 2016, cover: "/music/album.jpg", why: "Why I love it." },
        ],
      },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    icon: "mail",
    city: "collingwood",
    blocks: [
      { type: "heading", text: "Say hello", level: 1 },
      { type: "heading", text: "Resume", level: 3 },
      {
        type: "file",
        label: "Resume (PDF)",
        href: `/${downloads.resume.slug}`,
        filename: downloads.resume.downloadName,
        sizeLabel: downloads.resume.sizeLabel,
      },
    ],
  },
];
