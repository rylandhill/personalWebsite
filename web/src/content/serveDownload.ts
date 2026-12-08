// Server-only (uses node:fs). Do not import from client components.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { downloads, type DownloadSlug } from "./downloads";

/**
 * Builds the Response for a friendly download route. Used by force-static Route Handlers,
 * so this runs once at build time and the result is served as a static asset.
 */
export async function serveDownload(slug: DownloadSlug): Promise<Response> {
  const d = downloads[slug];
  const bytes = await readFile(path.join(process.cwd(), "public", "files", d.file));
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": d.contentType,
      "Content-Disposition": `attachment; filename="${d.downloadName}"`,
      "Content-Length": String(bytes.byteLength),
      "X-Content-Type-Options": "nosniff",
    },
  });
}
