import type { CloudNode } from "./types";
import { downloads, staticUrl } from "./downloads";

// Site content. Everything marked TODO is placeholder copy for the owner to replace.
// Inline formatting in text/list/caption strings: **bold**, *italic*, [label](url).
// Order here is the default workflow order when `next` is omitted.

export const clouds: CloudNode[] = [
  {
    id: "about",
    title: "About",
    icon: "user",
    summary: "TODO: one-line intro shown on the cloud before it opens.",
    city: "carmel",
    next: ["projects", "experience"],
    blocks: [
      { type: "heading", text: "Hi, I'm TODO", level: 1 },
      {
        type: "text",
        text: "TODO: two or three sentences about who you are and what you build. You can use **bold**, *italic* and [links](https://example.com).",
      },
      {
        type: "text",
        text: "TODO: a second paragraph about what you care about or are looking for next.",
      },
      { type: "heading", text: "Places on the way", level: 3 },
      {
        type: "list",
        items: [
          "TODO: Carmel, Indiana — why it matters",
          "TODO: Waterloo, Ontario — why it matters",
          "TODO: Toronto, Ontario — why it matters",
          "TODO: Collingwood, Ontario — why it matters",
          "TODO: West Vancouver, British Columbia — why it matters",
        ],
      },
      { type: "tags", tags: ["TODO: skill", "TODO: another skill", "TODO: interest"] },
    ],
  },
  {
    id: "projects",
    title: "Projects",
    icon: "code",
    summary: "TODO: one line about the kind of things you build.",
    city: "waterloo",
    next: ["resume"],
    blocks: [
      { type: "heading", text: "Projects", level: 1 },
      { type: "text", text: "TODO: short intro to the projects below." },

      { type: "heading", text: "TODO Project One", level: 2 },
      { type: "tags", tags: ["TODO: TypeScript", "TODO: React", "TODO: Postgres"] },
      {
        type: "text",
        text: "TODO: what it is, the problem it solves, and your role. Keep it to two or three sentences.",
      },
      {
        type: "video",
        source: "youtube",
        src: "https://www.youtube.com/watch?v=aqz-KE-bpKQ", // TODO: replace with your demo video URL or id
        title: "TODO: Project One demo",
        // poster: "/images/project-one-poster.jpg", // TODO: optional local poster image (keeps the facade 3rd-party free)
      },
      {
        type: "links",
        links: [
          { label: "Source", href: "https://github.com/TODO/project-one", icon: "github" },
          { label: "Live site", href: "https://example.com/TODO", icon: "globe" },
        ],
      },

      { type: "heading", text: "TODO Project Two", level: 2 },
      { type: "tags", tags: ["TODO: Python", "TODO: ML"] },
      { type: "text", text: "TODO: what it is and what you learned." },
      {
        type: "list",
        items: ["TODO: notable result or metric", "TODO: interesting technical detail"],
      },
      {
        type: "links",
        links: [{ label: "Source", href: "https://github.com/TODO/project-two", icon: "github" }],
      },

      { type: "heading", text: "TODO Project Three", level: 2 },
      { type: "tags", tags: ["TODO: Hardware", "TODO: C++"] },
      { type: "text", text: "TODO: what it is and why it was fun." },
      {
        type: "links",
        links: [{ label: "Write-up", href: "https://example.com/TODO", icon: "external" }],
      },
    ],
  },
  {
    id: "resume",
    title: "Resume",
    icon: "file",
    summary: "TODO: one line, e.g. what role you're after.",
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
        description: "TODO: e.g. “Updated <month year>”. Also shareable at /resume.",
      },
      { type: "heading", text: "Highlights", level: 3 },
      {
        type: "list",
        items: [
          "TODO: strongest highlight",
          "TODO: second highlight",
          "TODO: third highlight",
        ],
      },
    ],
  },
  {
    id: "experience",
    title: "Experience",
    icon: "briefcase",
    summary: "TODO: one line summarising your experience.",
    city: "collingwood",
    next: ["contact"],
    blocks: [
      { type: "heading", text: "Experience", level: 1 },

      { type: "heading", text: "TODO Role — TODO Company", level: 2 },
      { type: "text", text: "*TODO: start – end · location*" },
      {
        type: "list",
        items: ["TODO: what you did and its impact", "TODO: what you did and its impact"],
      },
      { type: "tags", tags: ["TODO: tech", "TODO: tech"] },

      { type: "heading", text: "TODO Role — TODO Company", level: 2 },
      { type: "text", text: "*TODO: start – end · location*" },
      {
        type: "list",
        items: ["TODO: what you did and its impact", "TODO: what you did and its impact"],
      },

      { type: "heading", text: "Education", level: 2 },
      { type: "text", text: "TODO: school, program, years." },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    icon: "mail",
    summary: "TODO: one line inviting people to reach out.",
    city: "west-vancouver",
    blocks: [
      { type: "heading", text: "Say hello", level: 1 },
      { type: "text", text: "TODO: how you prefer to be contacted and what you're open to." },
      {
        type: "links",
        links: [
          { label: "Email", href: "mailto:TODO@example.com", icon: "mail" },
          { label: "GitHub", href: "https://github.com/TODO", icon: "github" },
          { label: "LinkedIn", href: "https://www.linkedin.com/in/TODO", icon: "linkedin" },
          { label: "Resume", href: "/resume", icon: "download" },
        ],
      },
      { type: "text", text: "TODO: current location, e.g. “Based in <city>.”" },
    ],
  },
];
