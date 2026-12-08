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
      {
        id: "td-geospace",
        title: "TD Geospace",
        blocks: [
          { type: "tags", tags: ["Python", "PostGIS", "XGBoost", "Optuna", "GeoPandas", "Folium"] },
          {
            type: "image",
            src: "/projects/td-geospace-map.jpg",
            alt: "Map of Toronto showing existing bank branches in blue, 5 recommended new branches in green, and a red-shaded service gradient",
            width: 1400,
            height: 875,
            href: "https://rylandhill.github.io/TDGeospace-map/",
            float: "right",
          },
          {
            type: "text",
            text: "A data project that asks where in Toronto new bank branches would do the most good, by forecasting where people will live and placing branches closer to them.",
          },
          {
            type: "list",
            items: [
              "Forecasts 2026 population for 3,460 Toronto census areas with **XGBoost**, tuned with Optuna and time-series cross-validation (cross-validated R² of about 0.85)",
              "Splits the city into about 500K demand points and uses area centroids as candidate sites, shrinking the distance matrix from 1.8 TB to 13.6 GB",
              "A P-Median solver picks 5 new branch sites, cutting the average distance to the nearest branch from 860 m to 803 m",
              "Built in Python on **PostGIS** and GeoPandas, with an interactive Folium map of the results",
            ],
          },
        ],
      },
      {
        id: "skyblock-optimizer",
        title: "Skyblock Optimizer",
        blocks: [
          { type: "tags", tags: ["Python", "PuLP", "HiGHS", "scikit-learn", "DuckDB", "Streamlit"] },
          {
            type: "image",
            src: "/projects/bazaar-flips.jpg",
            alt: "Table of closed Bazaar flip positions: 48 closed, 47 profitable, +183,536,274 in-game coins realized, +65.1% return",
            width: 1170,
            height: 720,
            href: "https://rylandhill.github.io/bazaar-flips/",
            float: "right",
          },
          {
            type: "text",
            text: "This one's been 7 years in the making. When I first started playing Hypixel SkyBlock, I never thought I'd one day be exploiting its in-game market this hard. It's an optimizer for the Bazaar, the game's order-book market, that tells me which flips to run, how many units and at what prices.",
          },
          {
            type: "list",
            items: [
              "Built a mixed-integer linear program (**PuLP**, HiGHS) that allocates a trading budget across 1,700+ market items under order-slot, daily-limit and per-scenario loss constraints",
              "Sizes each order with a **scikit-learn** fill-probability model, trained on 5-minute price and volume history stored as Parquet and queried with DuckDB",
              "Has realized 184M in-game coins over 48 closed positions so far, 47 of them profitable (a 65% return)",
              "Advisory only: it recommends trades but never places orders or automates the game",
            ],
          },
        ],
      },
      {
        id: "github",
        title: "And More!",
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
