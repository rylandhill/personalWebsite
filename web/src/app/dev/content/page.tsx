import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CloudContent } from "@/components/content/CloudContent";
import { Icon } from "@/components/content/Icon";
import { clouds } from "@/content/clouds";

// Dev-only preview: every cloud's content stacked on a sky background, for checking the
// content renderers in isolation. `next build` runs with NODE_ENV=production, so this route
// prerenders as a 404 in production builds.

export const metadata: Metadata = {
  title: "Content preview (dev)",
  robots: { index: false, follow: false },
};

export default function ContentPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-400 via-sky-200 to-sky-50 px-4 py-12">
      <div className="mx-auto flex max-w-2xl flex-col gap-10">
        <header className="text-center text-white drop-shadow">
          <h1 className="text-3xl font-semibold">Cloud content preview</h1>
          <p className="text-sm opacity-90">Dev only. {clouds.length} clouds from src/content/clouds.ts</p>
        </header>
        {clouds.map((c) => (
          <section
            key={c.id}
            id={c.id}
            aria-labelledby={`${c.id}-title`}
            className="rounded-[2rem] bg-white/60 p-6 shadow-xl ring-1 ring-white/70 backdrop-blur-xl sm:p-8"
          >
            <div className="mb-4 flex items-center gap-2 text-xs font-medium tracking-wide text-sky-800/80 uppercase">
              {c.icon ? <Icon name={c.icon} size={14} /> : null}
              <span id={`${c.id}-title`}>{c.title}</span>
              <span aria-hidden>·</span>
              <span>#{c.id}</span>
              <span aria-hidden>·</span>
              <Icon name="map-pin" size={14} />
              <span>{c.city}</span>
              {c.next ? <span className="ml-auto normal-case">next: {c.next.join(", ")}</span> : null}
            </div>
            {c.tagline ? <p className="mb-4 text-sky-900">{c.tagline}</p> : null}
            {c.blocks?.length ? <CloudContent blocks={c.blocks} /> : null}
            {c.topics?.map((t) => (
              <div key={t.id} className="mt-6 border-t border-sky-900/10 pt-4">
                <p className="mb-3 text-xs font-medium tracking-wide text-sky-800/80 uppercase">
                  Topic: {t.title} · #{c.id}/{t.id}
                </p>
                <CloudContent blocks={t.blocks} />
              </div>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
