import { serveDownload } from "@/content/serveDownload";

// Prerendered at build: the PDF bytes are read from public/files/ once and served statically.
export const dynamic = "force-static";

export function GET() {
  return serveDownload("resume");
}
