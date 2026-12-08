import type { CloudNode } from "./types";
import { downloads, staticUrl } from "./downloads";

// Site content. Inline formatting in text/list/caption strings: **bold**, *italic*, [label](url).
// Order here is the default workflow order when `next` is omitted.
// Placeholder copy was cleared on 2026-12-08: only headers, icons and city names remain.

export const clouds: CloudNode[] = [
  {
    id: "about",
    title: "About",
    icon: "user",
    city: "carmel",
    next: ["projects", "experience"],
    blocks: [
      { type: "heading", text: "Hi, I'm Ryland", level: 1 },
      { type: "heading", text: "Places on the way", level: 3 },
      {
        type: "list",
        items: [
          "Carmel, Indiana",
          "Waterloo, Ontario",
          "Toronto, Ontario",
          "Collingwood, Ontario",
          "West Vancouver, British Columbia",
        ],
      },
    ],
  },
  {
    id: "projects",
    title: "Projects",
    icon: "code",
    city: "waterloo",
    next: ["resume"],
    blocks: [
      { type: "heading", text: "Projects", level: 1 },
      { type: "heading", text: "Project One", level: 2 },
      { type: "heading", text: "Project Two", level: 2 },
      { type: "heading", text: "Project Three", level: 2 },
    ],
  },
  {
    id: "resume",
    title: "Resume",
    icon: "file",
    city: "toronto",
    next: ["experience"],
    blocks: [
      { type: "heading", text: "Resume", level: 1 },
      {
        type: "file",
        label: "Resume (PDF)",
        href: staticUrl("resume"),
        filename: downloads.resume.downloadName,
        sizeLabel: downloads.resume.sizeLabel,
      },
      { type: "heading", text: "Highlights", level: 3 },
    ],
  },
  {
    id: "experience",
    title: "Experience",
    icon: "briefcase",
    city: "west-vancouver",
    next: ["contact"],
    blocks: [
      { type: "heading", text: "Experience", level: 1 },
      { type: "heading", text: "Education", level: 2 },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    icon: "mail",
    city: "collingwood",
    blocks: [
      { type: "heading", text: "Say hello", level: 1 },
      {
        type: "links",
        links: [{ label: "Resume", href: "/resume", icon: "download" }],
      },
    ],
  },
];
