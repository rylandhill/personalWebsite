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
      {
        id: "website",
        title: "This Website",
        shape: 6,
        blocks: [
          { type: "tags", tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Minecraft", "Vercel"] },
          {
            type: "image",
            src: "/projects/website-home.jpg",
            alt: "This site's home screen: the Ryland Hill cloud with Bio and Hobbies clouds, over Minecraft footage of Carmel, Indiana",
            width: 1400,
            height: 875,
            float: "right",
          },
          {
            type: "text",
            text: "You're looking at it! The cities drifting by underneath the clouds are all the places I've lived in the past 3 years, rebuilt block by block in Minecraft, and I can't wait to add more.",
          },
          {
            type: "list",
            items: [
              "Each city is generated from real OpenStreetMap data with **Arnis**, then explored in Minecraft Java with Fabric mods: Sodium for performance and Distant Horizons so the view stretches out to the horizon",
              "The footage is a top-down flyover driven by a small datapack, recorded with **Flashback** and encoded with ffmpeg into seamless looping AV1 and H.264 videos",
              "The site itself is **Next.js** and React with TypeScript and Tailwind CSS. The clouds are drawn in code and the camera is a hand-rolled animation loop, no animation libraries",
              "Deployed on **Vercel**",
            ],
          },
        ],
      },
      {
        id: "nunki",
        title: "Nunki",
        blocks: [
          { type: "tags", tags: ["JavaScript", "Vite", "PWA", "Python", "Cloudflare Pages"] },
          {
            type: "image",
            src: "/projects/nunki-places.jpg",
            alt: "Nunki on a phone: Toronto's 499 places with search, area and type filters, and a shelter listing",
            width: 600,
            height: 802,
            href: "https://nunki.ca",
            float: "right",
            narrow: true,
          },
          {
            type: "text",
            text: "This one's personal. It's the least technically complex thing here, but it's the one with the best shot at actually making a difference. Nunki is made for people who are struggling, whether that's sleeping rough or just getting by: it shows where to find a shelter, a meal or a washroom nearby, and it keeps working without a data plan.",
          },
          {
            type: "list",
            items: [
              "Covers shelters, meals, washrooms and safe consumption sites across Vancouver, Toronto and Hamilton, plus plain-language guides on benefits, taxes, healthcare and jobs",
              "Works fully offline after the first visit (a service worker saves the whole app and its data), with no logins and no tracking, deployed on **Cloudflare Pages**",
              "**Python** scripts pull in city open data at build time and cross-check shelter listings against the federal National Service Provider List to catch bad entries",
              "Anyone can suggest a missing place or a fix through a short Google Form",
            ],
          },
        ],
      },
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
            text: "This one's been 7 years in the making. When I first started playing Hypixel SkyBlock I never thought I'd end up exploiting its shaky economy this hard, and 14 year old me would be green at the wealth I'm sitting on now. It's an optimizer for the Bazaar, the game's order book, that tells me what to invest in and how much of each item to buy.",
          },
          {
            type: "list",
            items: [
              "Under the hood it's a linear program (**PuLP** with HiGHS) that spreads my coins across 1,700+ items, while staying inside the game's order and daily limits and capping how much I could lose if the market turns",
              "A **scikit-learn** model guesses how likely each order is to actually fill, so it knows when to go big and when to play it safe",
              "So far it's made 184M coins across 48 closed flips, and 47 of them came out ahead (a 65% return)",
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
    topics: [
      {
        id: "vidigami-1",
        title: "Vidigami Term 1",
        blocks: [
          { type: "tags", tags: ["React", "Apollo", "GraphQL", "AWS Lambda", "OpenSearch", "PostgreSQL"] },
          {
            type: "text",
            text: "My first ever co-op, and hoo was I scared. I couldn't have gotten luckier though: I got to work with such a great team, with regular feedback from senior engineers who carried me from bumbling intern to less bumbling intern. I got great experience in how a software company works, how to work as a team, and of course how to create and architect software. I shipped features that I got to see used by customers almost instantly, contributed to product decisions, and was thrown into the deep end and kept treading more times than I can count.",
          },
          {
            type: "list",
            items: [
              "Rebuilt pagination for the media gallery in **React** and Apollo as one shared component, replacing copies of the same logic across 8+ gallery views, with pages you can link to directly and no more over-fetching on infinite scroll",
              "Built a weekly **AWS Lambda** ETL pipeline that pulls around 30 customer health metrics per school from PostgreSQL, MongoDB and Matomo into Vitally, across 370+ organizations",
              "Built a custom **OpenSearch** endpoint with typo-tolerant, weighted matching, so parents and staff can find photos by caption, title, people or keywords",
              "Led the permissions refactor, moving the access checks copied across 39 PostgreSQL functions and about 38 model wrappers into one **GraphQL** schema directive, backed by a Redis cache",
            ],
          },
        ],
      },
      {
        id: "vidigami-2",
        title: "Vidigami Term 2",
        blocks: [
          { type: "tags", tags: ["TypeScript", "Node.js", "GraphQL", "Redis", "AWS EventBridge", "AWS Lambda"] },
          {
            type: "text",
            text: "I got a taste, and didn't get enough. I came back to Vidigami a sophomore, and it was a completely new experience. I referred a friend of mine in software engineering, and we both got to work together on countless more projects. Having familiarity with the architecture as well as the team allowed me to be a much more impressive developer, and I got an insight into what it's like to have worked at a company for a long time. I was able to make more informed decisions with context going back months, I could participate in code reviews and architectural conversations, and I had a much higher level of trust with my managers. I forgot I was an intern half the time. I couldn't be more grateful for everything Vidigami taught me.",
          },
          {
            type: "list",
            items: [
              "Owned multi-factor authentication end to end as the sole engineer across 4 repositories (auth server, web app, API and admin tool), letting each school require it for its users",
              "Wrote 17 of the 18 commits on a request-scoped DataLoader layer that batches and de-duplicates calls behind nested **GraphQL** resolvers, getting rid of N+1 queries, backed by 91 tests",
              "Built an event-driven scheduler on **AWS EventBridge** and Lambda for delayed jobs like school-year rollovers, with an idempotent worker so duplicate or stale events do nothing",
              "Reviewed and approved 95 of my teammates' pull requests",
            ],
          },
        ],
      },
      {
        id: "opslevel",
        title: "OpsLevel",
        blocks: [
          { type: "tags", tags: ["Ruby on Rails", "Vue", "GraphQL", "Temporal", "LLM evals", "Claude Code"] },
          {
            type: "text",
            text: "This was my first opportunity to work with AI in a production environment, and I ran with it. OpsLevel is a great team which encourages experimentation: I can have a new idea, have Claude generate a mockup, send a demo in Slack and get multiple sources of feedback instantly. At least half of the work I've gotten to take on during my term has come from an idea I had that I got support for, and that has made me excited to start work every single morning. This term has taught me the kind of forward-thinking company I want to work for, and given me the confidence to share my ideas instead of just feeling like an intern there to push the tickets my manager assigns me. I've gotten to experiment with AI evaluations, provide recommendations for product direction, own features end to end and defend my decisions, and I'm very excited about where I end up next.",
          },
          {
            type: "list",
            items: [
              "Traced inefficiencies in our AI coding agent with A/B **LLM evals** and updated its system prompt, cutting runtime and cost 31% at equivalent quality",
              "Architected a **skill registry** that shares and syncs agent skills across repositories, so they're available in all of our agentic workflows",
              "Built a **Temporal** workflow step that runs external AI agents from Anthropic, OpenAI and Cursor right inside OpsLevel's workflows",
              "Used **Claude Code** every day, and handed simple chores off to Cursor cloud agents so I could stay focused on the bigger work",
            ],
          },
        ],
      },
      {
        id: "tech",
        title: "Tech Stack",
        blocks: [
          {
            type: "tech",
            groups: [
              { label: "Languages", items: ["typescript", "javascript", "python", "ruby", "java", "bash", "c", "cpp"] },
              { label: "AI tools", items: ["claudecode", "cursor", "copilot", "anthropic", "opencode", "mcp", "zed"] },
              { label: "Frontend", items: ["react", "vue", "next", "tailwind", "apollo", "mui", "vite", "capacitor", "pwa"] },
              { label: "Backend", items: ["node", "express", "graphql", "rails", "prisma", "flask", "sidekiq", "temporal"] },
              {
                label: "Data & ML",
                items: ["postgresql", "mysql", "mongodb", "redis", "opensearch", "elasticsearch", "duckdb", "parquet", "sklearn", "geopandas", "optuna", "jupyter", "streamlit"],
              },
              {
                label: "Infrastructure",
                items: ["aws", "docker", "kubernetes", "flux", "linux", "serverless", "cloudflarepages", "vercel", "datadog", "sentry"],
              },
              { label: "Tools", items: ["git", "github", "gitlab", "bitbucket", "jest", "vitest", "jira", "confluence", "linear"] },
              { label: "Concepts", items: ["api", "microservices", "distributed", "pipelines", "auth", "optimization"] },
            ],
          },
        ],
      },
      { id: "coming-soon", title: "Coming Soon...", blocks: [{ type: "text", text: "Please?" }] },
    ],
  },
  {
    id: "music",
    title: "Music",
    icon: "music",
    tagline: "I can't make music, I just consume it. Sorry!",
    city: "west-vancouver",
    next: ["resume"],
    // One cloud per album: `cover` (square art in public/music/) shows on the small cloud,
    // the panel has the album name and its artist (`subtitle`).
    topics: [
      {
        id: "faces",
        title: "Faces",
        subtitle: "Mac Miller",
        cover: "/music/faces.jpg",
        blocks: [
          { type: "image", src: "/music/faces.jpg", alt: "Faces by Mac Miller, album cover", width: 480, height: 480, float: "right", narrow: true },
          {
            type: "text",
            text: "A dark masterpiece, and the most impressively honest portrayal of a man struggling with his own thoughts. Many of the songs on this album feel full of life and energy, but the lyrics tell the story of a man who is struggling to find his place. I have a tattoo of the boy and bear from the right side of the album cover; to me it's a reminder to be myself, and to not mask my metaphorical face. It's a trippy, eccentric, creative album, and in Mac's words: “I was not on planet earth when I made Faces. Nowhere close.”",
          },
          { type: "heading", text: "Favourite songs", level: 3 },
          { type: "list", items: ["Here We Go", "Polo Jeans", "Funeral", "Diablo", "Colors and Shapes", "New Faces v2"] },
        ],
      },
      {
        id: "wish-you-were-here",
        title: "Wish You Were Here",
        subtitle: "Pink Floyd",
        cover: "/music/wish-you-were-here.jpg",
        blocks: [
          { type: "image", src: "/music/wish-you-were-here.jpg", alt: "Wish You Were Here by Pink Floyd, album cover", width: 480, height: 480, float: "right", narrow: true },
          {
            type: "text",
            text: "This album could be on here just for the title track. I honestly cannot fathom how a human can create this kind of art; it's perfect. Shine On You Crazy Diamond (both of them) are amazing boundary tracks, keeping the listener firmly in place for the full length of the album. Welcome to the Machine feels like an actual introduction: you've been brought into the album, and now it's time for you to hear the message. Have a Cigar is a great analysis of fame and the music industry: you've been welcomed into the machine of stardom, now enjoy your ‘happiness’. Wish You Were Here breaks that all down: you can have everything you ever thought you wanted, but still miss that one thing. Perfect album.",
          },
          { type: "heading", text: "Favourite songs", level: 3 },
          { type: "text", text: "All of them, but Wish You Were Here is the best." },
        ],
      },
      {
        id: "ok-computer",
        title: "OK Computer",
        subtitle: "Radiohead",
        cover: "/music/ok-computer.jpg",
        blocks: [
          { type: "image", src: "/music/ok-computer.jpg", alt: "OK Computer by Radiohead, album cover", width: 480, height: 480, float: "right", narrow: true },
          {
            type: "text",
            text: "An incredible blend of electronic wizardry and human emotion. It's rare enough for a band to have one musical genius; having two is just a gift to humanity. The album feels like a warning about the technological age, and it's only become more relevant today.",
          },
          { type: "heading", text: "Favourite songs", level: 3 },
          { type: "list", items: ["Paranoid Android", "Let Down", "Karma Police", "Electioneering", "Climbing Up the Walls", "No Surprises"] },
        ],
      },
      {
        id: "how-to-friend-love-freefall",
        title: "How to: Friend, Love, Freefall",
        subtitle: "Rainbow Kitten Surprise",
        cover: "/music/how-to-friend-love-freefall.jpg",
        blocks: [
          { type: "image", src: "/music/how-to-friend-love-freefall.jpg", alt: "How to: Friend, Love, Freefall by Rainbow Kitten Surprise, album cover", width: 480, height: 480, float: "right", narrow: true },
          {
            type: "text",
            text: "An interesting album. Far from perfect, but the songs that hit get you right where you live. Something about the sound and feel of this album just makes me feel understood, like it was written for me. This is an album I haven't been able to stop coming back to for over a year, and I hope to never properly step away from it. It's unique, it's fresh, it's real. This kind of sound isn't one you hear elsewhere, and it makes the music feel authentic and beautiful.",
          },
          { type: "heading", text: "Favourite songs", level: 3 },
          { type: "list", items: ["Mission to Mars", "It's Called: Freefall", "Moody Orange", "Hide", "Painkillers"] },
        ],
      },
      {
        id: "is-this-it",
        title: "Is This It",
        subtitle: "The Strokes",
        cover: "/music/is-this-it.jpg",
        blocks: [
          { type: "image", src: "/music/is-this-it.jpg", alt: "Is This It by The Strokes, album cover", width: 480, height: 480, float: "right", narrow: true },
          {
            type: "text",
            text: "Energetic, full of youthful exuberance and the idea that you can have anything in the world. The lyrics don't corroborate that, but the feel does. Each song is unique; the album revitalized alt rock, inspired so many artists, and still holds up today. It's the kind of album that makes you want to scream every word, whether you're at home alone crying or in a group with your friends smiling. An amazing introduction to a great band.",
          },
          { type: "heading", text: "Favourite songs", level: 3 },
          { type: "list", items: ["The Modern Age", "Soma", "Someday", "Last Nite", "Hard to Explain"] },
        ],
      },
      {
        id: "by-the-way",
        title: "By the Way",
        subtitle: "Red Hot Chili Peppers",
        cover: "/music/by-the-way.jpg",
        blocks: [
          { type: "image", src: "/music/by-the-way.jpg", alt: "By the Way by Red Hot Chili Peppers, album cover", width: 480, height: 480, float: "right", narrow: true },
          {
            type: "text",
            text: "Amazing vocals, incredible instruments. Every member of this band brought their best game, and it really comes through. Minor Thing has probably my favourite guitar riff of all time, and a flawless bridge. Every single song feels like you're being taken by the hand and walked, pulled, dragged along the audio file, and it's such an enjoyable experience to listen to.",
          },
          { type: "heading", text: "Favourite songs", level: 3 },
          { type: "list", items: ["Dosed", "Don't Forget Me", "Can't Stop", "Minor Thing"] },
        ],
      },
    ],
  },
  {
    id: "resume",
    title: "Resume",
    icon: "file",
    city: "collingwood",
    blocks: [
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
