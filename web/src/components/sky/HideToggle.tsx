"use client";

// "Just watch the city" toggle, beside the credits "i" (placed by .sky-tools in SkyScene). Hiding fades out every sky layer
// except the city backdrop, this button and the credits (see .sky-ui in globals.css).
export function HideToggle({ hidden, onToggle }: { hidden: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      className="sky-credit-btn"
      aria-pressed={hidden}
      aria-label={hidden ? "Show the site" : "Hide everything and watch the city"}
      title={hidden ? "Show" : "Hide"}
      onClick={onToggle}
    >
      <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
        <circle cx="12" cy="12" r="3" />
        {hidden ? null : <path d="M3 3l18 18" />}
      </svg>
    </button>
  );
}
