import type { CloudNode } from "./types";
import { downloads } from "./downloads";

// Site content. Inline formatting in text/list/caption strings: **bold**, *italic*, [label](url).
// Order here is the default workflow order when `next` is omitted.
// Placeholder copy was cleared on 2026-12-08: only headers, icons and city names remain.

export const clouds: CloudNode[] = [
  {
    id: "about",
    title: "Ryland Hill",
    nav: "Home",
    icon: "user",
    city: "carmel",
    next: ["projects", "experience"],
    topics: [
      {
        id: "bio",
        title: "Bio",
        blocks: [
          { type: "text", text: "Hi! I'm Ryland Hill, a Software Engineering student at the University of Waterloo." },
          {
            type: "list",
            items: [
              "Currently on co-op at OpsLevel as a fullstack developer, working on improving agentic workflows to create a software factory",
              "Seeking a co-op placement for Summer 2027; ideally in fintech, data science, or AI/ML",
              "Quick learner and tenacious worker",
            ],
          },
        ],
      },
      {
        id: "hobbies",
        title: "Hobbies",
        shape: 5,
        blocks: [
          { type: "text", text: "As much fun as co-op search is, that can't be all I do!" },
          {
            type: "list",
            items: [
              "You'll find me skiing at the Blue Mountains this winter if we actually get some snow",
              "Lifelong Pokémon nerd",
              "Vibecoding mini projects (then forgetting about them the next day, half of my projects folder is just a graveyard)",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "projects",
    title: "Projects",
    icon: "code",
    city: "toronto",
    next: ["experience"],
    topics: [
      { id: "website", title: "This Website", shape: 6, blocks: [] },
      { id: "nunki", title: "Nunki", blocks: [] },
      { id: "td-geospace", title: "TD Geospace", blocks: [] },
      { id: "skyblock-optimizer", title: "Skyblock Optimizer", blocks: [] },
      {
        id: "github",
        title: "More on GitHub",
        blocks: [
          {
            type: "text",
            text: "These are the ones I'm most proud of, there's plenty of other random things I've made that you can find on my GitHub!",
          },
          { type: "links", links: [{ label: "github.com/rylandhill", href: "https://github.com/rylandhill", icon: "github" }] },
        ],
      },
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
