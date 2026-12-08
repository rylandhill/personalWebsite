import { CloudContent } from "@/components/content/CloudContent";
import { SkyScene } from "@/components/sky/SkyScene";
import { clouds } from "@/content/clouds";

export default function Home() {
  // Panel content is rendered here on the server; the sky only places it.
  // Keyed by section id, or "section/topic" for a topic cloud.
  const contents = Object.fromEntries(
    clouds.flatMap((c) => [
      [c.id, <CloudContent key={c.id} blocks={c.blocks ?? []} />],
      ...(c.topics ?? []).map((t) => [`${c.id}/${t.id}`, <CloudContent key={`${c.id}/${t.id}`} blocks={t.blocks} />]),
    ]),
  );
  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <h1 className="sr-only">Ryland Hill</h1>
      <SkyScene clouds={clouds} contents={contents} />
    </main>
  );
}
