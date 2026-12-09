import type { IconName } from "@/content/types";
import { SkyIcon } from "./icons";

const LINKS: { label: string; href: string; icon: IconName }[] = [
  { label: "GitHub", href: "https://github.com/rylandhill", icon: "github" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ryland-hill-0879b0349", icon: "linkedin" },
  { label: "Email Ryland", href: "mailto:r5hill@uwaterloo.ca", icon: "mail" },
];

// GitHub, LinkedIn and email buttons, in the corner row after the credits "i" and the hide
// toggle (top left on desktop, bottom left on phones). They hide with the rest of the site in
// bare mode; that fade is inline so it never depends on the stylesheet.
export function SocialLinks({ hidden }: { hidden: boolean }) {
  return (
    <nav
      aria-label="Elsewhere"
      aria-hidden={hidden}
      inert={hidden}
      className="fixed bottom-3 left-[92px] z-[60] flex gap-2 sm:top-5 sm:bottom-auto sm:left-[100px]"
      style={{ opacity: hidden ? 0 : 1, visibility: hidden ? "hidden" : "visible", transition: hidden ? "opacity 0.4s ease, visibility 0s 0.4s" : "opacity 0.4s ease" }}
    >
      {LINKS.map((l) => {
        const external = l.href.startsWith("http");
        return (
          <a
            key={l.icon}
            href={l.href}
            aria-label={l.label}
            title={l.label}
            className="sky-credit-btn"
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            <SkyIcon name={l.icon} className="h-[17px] w-[17px]" />
          </a>
        );
      })}
    </nav>
  );
}
