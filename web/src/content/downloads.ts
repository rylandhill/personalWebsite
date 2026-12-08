// Registry of downloadable files. Each file lives in public/files/ and is served two ways:
//   1. Statically at /files/<file>  (Next serves public/ as-is; opens inline in most browsers)
//   2. At a friendly route, e.g. /resume, by a force-static Route Handler in src/app/<slug>/route.ts
//      that returns the same bytes with `Content-Disposition: inline` so visiting it opens the browser's
//      PDF viewer (which has its own download button), saving as downloadName.
// To add a file: drop it in public/files/, add an entry here, and copy src/app/resume/route.ts to
// src/app/<slug>/route.ts with the new slug.
// Keep this module free of Node APIs: client components may import it.

export type Download = {
  slug: string;        // friendly route segment, e.g. "resume" -> /resume
  file: string;        // file name inside public/files/
  downloadName: string; // name the browser saves it as
  contentType: string;
  sizeLabel: string;   // update when the file changes
};

export const downloads = {
  resume: {
    slug: "resume",
    file: "resume.pdf",
    downloadName: "Ryland-Hill-Resume.pdf",
    contentType: "application/pdf",
    sizeLabel: "PDF, 116 KB",
  },
} as const satisfies Record<string, Download>;

export type DownloadSlug = keyof typeof downloads;

/** Public static URL for a download, e.g. /files/resume.pdf */
export function staticUrl(slug: DownloadSlug): string {
  return `/files/${downloads[slug].file}`;
}
