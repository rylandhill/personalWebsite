import { CloudContent } from "@/components/content/CloudContent";
import { SkyScene } from "@/components/sky/SkyScene";
import { clouds } from "@/content/clouds";
import { getCityPhotos } from "@/content/photos";

export default function Home() {
  // Panel content is rendered here on the server; the sky only places it.
  const contents = Object.fromEntries(
    clouds.map((c) => [c.id, <CloudContent key={c.id} blocks={c.blocks} />]),
  );
  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <h1 className="sr-only">Ryland Hill</h1>
      <SkyScene clouds={clouds} contents={contents} photos={getCityPhotos()} />
    </main>
  );
}
