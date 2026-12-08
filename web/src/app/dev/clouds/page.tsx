import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlockCloud } from "@/components/sky/BlockCloud";
import { SAT_ART, satCore, topicSeed } from "@/components/sky/topicLook";
import { clouds } from "@/content/clouds";

// Dev-only: every topic cloud's outline for shape = 0..11, to choose one by eye. Set the
// number as `shape` on the topic in src/content/clouds.ts (0 / omitted = the default).
// Like /dev/content, this 404s in production builds.

export const metadata: Metadata = {
  title: "Cloud shapes (dev)",
  robots: { index: false, follow: false },
};

const W = 300;
const H = 200;
const SCALE = 0.6;

export default function CloudShapesPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const topics = clouds.flatMap((c) => (c.topics ?? []).map((t) => ({ key: `${c.id}/${t.id}`, ...t })));
  return (
    <main className="min-h-screen bg-[#5d7550] px-6 py-10 text-white">
      <h1 className="mb-1 text-2xl font-bold">Topic cloud shapes</h1>
      <p className="mb-8 text-sm opacity-80">
        Pick a number and set it as <code>shape</code> on the topic in src/content/clouds.ts. A ring marks the one in use.
      </p>
      {topics.map((t) => (
        <section key={t.key} className="mb-10">
          <h2 className="mb-3 text-lg font-bold">
            {t.title} <span className="text-sm font-normal opacity-70">#{t.key}</span>
          </h2>
          <div className="flex flex-wrap gap-4">
            {Array.from({ length: 12 }, (_, n) => (
              <figure key={n} className={`rounded-lg p-2 ${(t.shape ?? 0) === n ? "ring-2 ring-white" : ""}`}>
                <div className="relative" style={{ width: W * SAT_ART * SCALE, height: H * SAT_ART * SCALE }}>
                  <div
                    className="absolute left-1/2 top-1/2"
                    style={{ width: W, height: H, transform: `translate(-50%, -50%) scale(${SAT_ART * SCALE})` }}
                  >
                    <BlockCloud seed={topicSeed(t.key, n)} cols={24} rows={16} cell={12.5} solid fill={0.68} shadow={1.1} core={satCore(t.title)} />
                  </div>
                  <span className="absolute inset-0 flex items-center justify-center text-center text-sm font-bold text-slate-800">
                    {t.title}
                  </span>
                </div>
                <figcaption className="mt-1 text-center text-xs">{n}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
