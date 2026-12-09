import Image from "next/image";
import { downloads } from "@/content/downloads";
import { TECH, onBrand } from "@/content/tech";
import type { Block } from "@/content/types";
import { Icon } from "./Icon";
import { RichText, isExternal, safeHref } from "./RichText";
import { TechRow } from "./TechRow";
import { VideoEmbed } from "./VideoEmbed";

// Server component. Renders a cloud's Block[] for a light, translucent, blurred panel:
// dark slate text, sky-tinted accents, white/blue glassy chips and cards.
// Only VideoEmbed (click-to-load facade) is a client component.
// Heading levels map down one step (1 -> h2, 2 -> h3, 3 -> h4): the page/panel owns h1.

type Of<T extends Block["type"]> = Extract<Block, { type: T }>;

// Download routes (e.g. /resume) serve the file inline, so open them in a new tab like external links.
const downloadRoutes = new Set(Object.values(downloads).map((d) => `/${d.slug}`));

function opensNewTab(href: string) {
  return isExternal(href) || downloadRoutes.has(href);
}

function externalProps(href: string) {
  return opensNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

function Heading({ text, level = 2 }: Of<"heading">) {
  if (level === 1)
    return <h2 className="text-2xl font-semibold tracking-tight text-sky-950 sm:text-3xl"><RichText text={text} /></h2>;
  if (level === 3)
    return <h4 className="pt-1 text-sm font-semibold tracking-wide text-sky-900 uppercase"><RichText text={text} /></h4>;
  return <h3 className="pt-2 text-lg font-semibold text-sky-950"><RichText text={text} /></h3>;
}

function Text({ text }: Of<"text">) {
  return <p className="leading-relaxed text-pretty text-slate-700"><RichText text={text} /></p>;
}

function List({ items, ordered }: Of<"list">) {
  const Tag = ordered ? "ol" : "ul";
  // clear-both: a list starts below a floated image (only text paragraphs wrap beside one).
  return (
    <Tag className={`clear-both space-y-1.5 pl-5 leading-relaxed text-slate-700 marker:text-sky-500 ${ordered ? "list-decimal" : "list-disc"}`}>
      {items.map((item, i) => (
        <li key={i} className="pl-1"><RichText text={item} /></li>
      ))}
    </Tag>
  );
}

function Links({ links }: Of<"links">) {
  return (
    <ul className="flex flex-wrap gap-2">
      {links.map((l, i) => {
        const href = safeHref(l.href);
        if (!href) return null;
        const ext = opensNewTab(href);
        return (
          <li key={i}>
            <a
              href={href}
              {...externalProps(href)}
              className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3.5 py-1.5 text-sm font-medium text-sky-900 shadow-sm ring-1 ring-sky-900/10 transition hover:bg-white hover:text-sky-950 hover:shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              {l.icon ? <Icon name={l.icon} size={16} className="shrink-0 text-sky-700" /> : null}
              <span>{l.label}</span>
              {ext ? (
                <>
                  <Icon name="external" size={12} className="shrink-0 text-sky-600/70" />
                  <span className="sr-only">(opens in a new tab)</span>
                </>
              ) : null}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

function ImageBlock({ src, alt, caption, width, height, href, float, narrow }: Of<"image">) {
  const cls = "h-auto w-full rounded-xl shadow-sm ring-1 ring-sky-900/10";
  const img =
    width && height ? (
      <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 768px) 100vw, 640px" className={cls} />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element -- no intrinsic size given; next/image requires one
      <img src={src} alt={alt} loading="lazy" decoding="async" className={cls} />
    );
  const link = href ? safeHref(href) : null;
  return (
    <figure
      className={`space-y-1.5 ${float === "right" ? `sm:float-right sm:mb-2 sm:ml-5 ${narrow ? "sm:w-1/3" : "sm:w-1/2"}` : ""} ${narrow ? (float ? "max-sm:mx-auto max-sm:w-2/3" : "mx-auto w-1/2") : ""}`}
    >
      {link ? (
        <a
          href={link}
          {...externalProps(link)}
          className="group relative block rounded-xl transition hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          {img}
          {/* On hover/focus: a dim veil and an "open" badge, so it reads as a link. */}
          <span className="pointer-events-none absolute inset-0 rounded-xl bg-sky-950/0 transition group-hover:bg-sky-950/25 group-focus-visible:bg-sky-950/25" />
          <span className="pointer-events-none absolute top-2 right-2 flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-sky-900 opacity-0 shadow-md transition group-hover:opacity-100 group-focus-visible:opacity-100">
            <Icon name="external" size={13} className="shrink-0 text-sky-700" />
            Open
          </span>
          {opensNewTab(link) ? <span className="sr-only">(opens in a new tab)</span> : null}
        </a>
      ) : (
        img
      )}
      {caption ? <figcaption className="text-center text-sm text-slate-600"><RichText text={caption} /></figcaption> : null}
    </figure>
  );
}

function Video(block: Of<"video">) {
  if (block.source === "file") {
    return (
      <video
        src={block.src}
        poster={block.poster}
        title={block.title}
        aria-label={block.title}
        controls
        playsInline
        preload="metadata"
        className="aspect-video w-full rounded-xl bg-sky-100 shadow-sm ring-1 ring-sky-900/10"
      />
    );
  }
  return <VideoEmbed source={block.source} src={block.src} title={block.title} poster={block.poster} />;
}

function FileCard({ label, href, filename, sizeLabel, description }: Of<"file">) {
  const safe = safeHref(href);
  if (!safe) return null;
  return (
    <a
      href={safe}
      target="_blank"
      rel="noopener"
      title={filename}
      className="group flex items-center gap-4 rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-sky-900/10 transition hover:bg-white hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 ring-1 ring-sky-900/5">
        <Icon name="file" size={24} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-sky-950">{label}</span>
        {description ? <span className="block text-sm text-slate-600">{description}</span> : null}
        {sizeLabel ? <span className="mt-0.5 block text-xs text-slate-500">{sizeLabel}</span> : null}
      </span>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white shadow-sm transition group-hover:bg-sky-700">
        <Icon name="external" size={16} />
        <span className="sr-only">(opens in a new tab)</span>
      </span>
    </a>
  );
}

function Tags({ tags }: Of<"tags">) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
      {tags.map((t) => (
        <li key={t} className="rounded-full bg-sky-100/80 px-2.5 py-0.5 text-xs font-medium text-sky-800 ring-1 ring-sky-800/10">
          {t}
        </li>
      ))}
    </ul>
  );
}

// Icon-only tiles, monochrome at rest; hover (or tap/focus) fills each with its own brand colour,
// with a blocky offset shadow, and pops its name up above it (styles: .tech-tile in globals.css).
function TechGrid({ groups }: Of<"tech">) {
  return (
    <div className="space-y-4">
      {groups.map((g) => (
        <section key={g.label} aria-label={g.label}>
          <h3 className="mb-2 text-xs font-semibold tracking-wide text-sky-900 uppercase">{g.label}</h3>
          <TechRow>
            {g.items.map((id) => {
              const t = TECH[id];
              return (
                <li
                  key={id}
                  tabIndex={0}
                  aria-label={t.label}
                  className="tech-tile"
                  style={{ "--brand": `#${t.hex}`, "--on": onBrand(t.hex) } as React.CSSProperties}
                >
                  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className="tech-icon">
                    {"stroke" in t && t.stroke ? (
                      <path d={t.path} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                    ) : (
                      <path d={t.path} fill="currentColor" />
                    )}
                  </svg>
                  <span className="tech-label" aria-hidden="true">{t.label}</span>
                </li>
              );
            })}
          </TechRow>
        </section>
      ))}
    </div>
  );
}

function Albums({ albums }: Of<"albums">) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {albums.map((a, i) => {
        const href = a.href ? safeHref(a.href) : null;
        const title = (
          <>
            <span className="block font-semibold text-sky-950">{a.title}</span>
            <span className="block text-sm text-slate-600">
              {a.artist}
              {a.year ? <span className="text-slate-500"> · {a.year}</span> : null}
            </span>
          </>
        );
        return (
          <li key={i} className="flex gap-3 rounded-2xl bg-white/70 p-3 shadow-sm ring-1 ring-sky-900/10">
            {a.cover ? (
              // eslint-disable-next-line @next/next/no-img-element -- covers are small, any size
              <img
                src={a.cover}
                alt={`${a.title} cover`}
                loading="lazy"
                decoding="async"
                className="h-20 w-20 shrink-0 rounded-lg object-cover shadow-sm ring-1 ring-sky-900/10"
              />
            ) : (
              <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
                <Icon name="music" size={28} />
              </span>
            )}
            <div className="min-w-0 flex-1">
              {href ? (
                <a href={href} {...externalProps(href)} className="hover:underline">
                  {title}
                </a>
              ) : (
                title
              )}
              {a.why ? (
                <p className="mt-1 text-sm leading-snug text-pretty text-slate-700"><RichText text={a.why} /></p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "heading": return <Heading {...block} />;
    case "text": return <Text {...block} />;
    case "list": return <List {...block} />;
    case "links": return <Links {...block} />;
    case "image": return <ImageBlock {...block} />;
    case "video": return <Video {...block} />;
    case "file": return <FileCard {...block} />;
    case "tags": return <Tags {...block} />;
    case "albums": return <Albums {...block} />;
    case "tech": return <TechGrid {...block} />;
    default: {
      const never: never = block;
      return never;
    }
  }
}

export function CloudContent({ blocks }: { blocks: Block[] }) {
  return (
    // Block flow (not flex) so a floated image lets the following blocks wrap round it;
    // flow-root contains the float.
    <div className="flow-root space-y-4 text-base text-slate-700">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </div>
  );
}
