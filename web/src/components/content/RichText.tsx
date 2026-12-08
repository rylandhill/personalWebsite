import type { ReactNode } from "react";

// Minimal, safe inline formatting: **bold**, *italic*, [label](url). Produces React nodes only
// (no dangerouslySetInnerHTML). Unsafe URLs (javascript:, data:, ...) render as plain text.

const TOKEN = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

export function safeHref(href: string): string | null {
  const h = href.trim();
  if (h.startsWith("/") && !h.startsWith("//")) return h;
  if (h.startsWith("#")) return h;
  if (/^(https?:|mailto:|tel:)/i.test(h)) return h;
  return null;
}

export function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

export const linkClass =
  "font-medium text-sky-800 underline decoration-sky-400/60 underline-offset-2 transition-colors hover:text-sky-950 hover:decoration-sky-700 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600";

export function parseInline(text: string, keyPrefix = "t"): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(TOKEN)) {
    const start = m.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    const key = `${keyPrefix}-${i++}`;
    if (m[1] !== undefined) {
      out.push(<strong key={key} className="font-semibold text-slate-900">{parseInline(m[1], key)}</strong>);
    } else if (m[2] !== undefined) {
      out.push(<em key={key}>{parseInline(m[2], key)}</em>);
    } else {
      const label = m[3];
      const href = safeHref(m[4]);
      if (!href) {
        out.push(label);
      } else {
        const ext = isExternal(href);
        out.push(
          <a
            key={key}
            href={href}
            className={linkClass}
            {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {parseInline(label, key)}
            {ext ? <span className="sr-only"> (opens in a new tab)</span> : null}
          </a>,
        );
      }
    }
    last = start + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function RichText({ text }: { text: string }) {
  return <>{parseInline(text)}</>;
}
