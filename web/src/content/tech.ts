// Registry of technologies for the "tech" block: label, 24x24 icon and brand colour.
// Brand marks come from simple-icons (CC0 SVGs with each brand's official hex).
// Brands simple-icons doesn't carry (AWS) and general concepts use our own stroke glyphs.
import {
  siApollographql, siBitbucket, siC, siCapacitor, siClaude, siCloudflarepages, siConfluence, siCplusplus,
  siCursor, siDatadog, siDocker, siDuckdb, siElasticsearch, siExpress, siFlask, siFlux, siGeopandas, siGit,
  siGithub, siGithubcopilot, siGitlab, siGnubash, siGraphql, siJavascript, siJest, siJira, siJupyter,
  siKubernetes, siLinear, siLinux, siModelcontextprotocol, siMongodb, siMui, siMysql, siNextdotjs,
  siNodedotjs, siOpencode, siOpenjdk, siOpensearch, siOptuna, siPostgresql, siPrisma, siPwa, siPython, siReact,
  siRedis, siRuby, siRubyonrails, siScikitlearn, siSentry, siServerless, siSidekiq, siStreamlit,
  siTailwindcss, siTemporal, siTypescript, siVercel, siVite, siVitest, siVuedotjs, siZedindustries,
  siApacheparquet, siAnthropic,
} from "simple-icons";

type SimpleIcon = { title: string; path: string; hex: string };

export type Tech = {
  label: string;
  hex: string;           // brand colour, no '#'
  path: string;          // 24x24 SVG path
  stroke?: boolean;      // draw the path as a 2px outline (our glyphs) instead of a fill (brand marks)
};

const brand = (icon: SimpleIcon, label = icon.title): Tech => ({ label, hex: icon.hex, path: icon.path });
const glyph = (label: string, hex: string, path: string): Tech => ({ label, hex, path, stroke: true });

export const TECH = {
  // Languages
  typescript: brand(siTypescript),
  javascript: brand(siJavascript),
  python: brand(siPython),
  ruby: brand(siRuby),
  java: brand(siOpenjdk, "Java"),
  bash: brand(siGnubash, "Bash"),
  c: brand(siC),
  cpp: brand(siCplusplus),
  // Frontend
  react: brand(siReact),
  vue: brand(siVuedotjs, "Vue"),
  next: brand(siNextdotjs),
  tailwind: brand(siTailwindcss),
  apollo: brand(siApollographql, "Apollo"),
  mui: brand(siMui),
  vite: brand(siVite),
  capacitor: brand(siCapacitor),
  pwa: brand(siPwa, "PWAs"),
  // Backend
  node: brand(siNodedotjs),
  express: brand(siExpress),
  graphql: brand(siGraphql),
  rails: brand(siRubyonrails),
  prisma: brand(siPrisma),
  flask: brand(siFlask),
  sidekiq: brand(siSidekiq),
  temporal: brand(siTemporal),
  // Data & ML
  postgresql: brand(siPostgresql),
  mysql: brand(siMysql),
  mongodb: brand(siMongodb),
  redis: brand(siRedis),
  opensearch: brand(siOpensearch),
  elasticsearch: brand(siElasticsearch),
  duckdb: brand(siDuckdb),
  parquet: brand(siApacheparquet, "Parquet"),
  sklearn: brand(siScikitlearn),
  geopandas: brand(siGeopandas),
  optuna: brand(siOptuna),
  jupyter: brand(siJupyter),
  streamlit: brand(siStreamlit),
  // Infrastructure
  aws: glyph("AWS", "FF9900", "M7 18a4.5 4.5 0 0 1-.5-8.97A6 6 0 0 1 18 8.5a4.5 4.5 0 0 1-.5 9.5Z"),
  docker: brand(siDocker),
  kubernetes: brand(siKubernetes),
  flux: brand(siFlux),
  linux: brand(siLinux),
  serverless: brand(siServerless),
  cloudflarepages: brand(siCloudflarepages),
  vercel: brand(siVercel),
  datadog: brand(siDatadog),
  sentry: brand(siSentry),
  // Tools
  git: brand(siGit),
  github: brand(siGithub),
  gitlab: brand(siGitlab),
  bitbucket: brand(siBitbucket),
  jest: brand(siJest),
  vitest: brand(siVitest),
  jira: brand(siJira),
  confluence: brand(siConfluence),
  linear: brand(siLinear),
  // AI
  claudecode: brand(siClaude, "Claude Code"),
  cursor: brand(siCursor),
  anthropic: brand(siAnthropic, "Anthropic API"),
  copilot: brand(siGithubcopilot, "GitHub Copilot"),
  zed: brand(siZedindustries, "Zed"),
  opencode: brand(siOpencode, "opencode"),
  mcp: brand(siModelcontextprotocol, "MCP"),
  // Concepts
  api: glyph("API design", "0EA5E9", "M8 4H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1M16 4h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1"),
  microservices: glyph("Microservices", "8B5CF6", "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"),
  distributed: glyph("Distributed systems", "14B8A6", "M9.5 5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M2.5 18a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M16.5 18a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M10.8 7.2 6.2 15.8M13.2 7.2l4.6 8.6M7.5 18h9"),
  pipelines: glyph("Data pipelines", "F97316", "M3 6h4l3 6-3 6H3l3-6zM11 6h4l3 6-3 6h-4l3-6z"),
  auth: glyph("Authentication", "E11D48", "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v2"),
  optimization: glyph("Linear programming", "16A34A", "M3 21V3M3 21h18M6 17l4-5 4 2 6-8"),
} satisfies Record<string, Tech>;

export type TechId = keyof typeof TECH;

/** Text colour that reads on the brand colour: near-black on light brands, white on dark ones. */
export function onBrand(hex: string) {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.36 ? "#0b1220" : "#ffffff";
}
