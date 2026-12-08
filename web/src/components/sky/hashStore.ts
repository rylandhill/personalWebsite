"use client";

import { useSyncExternalStore } from "react";

// The URL hash is the source of truth for the focused cloud. This tiny external store lets
// React read it without effects, and lets navigation push history entries (Back works).

const listeners = new Set<() => void>();

function readHash(): string {
  try {
    return decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return window.location.hash.slice(1);
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("hashchange", cb);
  window.addEventListener("popstate", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("popstate", cb);
  };
}

export function useHash(): string {
  return useSyncExternalStore(subscribe, readHash, () => "");
}

export function getHash(): string {
  return typeof window === "undefined" ? "" : readHash();
}

export function pushHash(id: string) {
  if (readHash() === id) return;
  // Encode each segment, keeping "/" readable: #about/bio, not #about%2Fbio.
  window.history.pushState(null, "", `#${id.split("/").map(encodeURIComponent).join("/")}`);
  listeners.forEach((l) => l());
}

// prefers-reduced-motion as a store, same pattern.
const RM_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeRM(cb: () => void) {
  const mq = window.matchMedia(RM_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeRM,
    () => window.matchMedia(RM_QUERY).matches,
    () => false,
  );
}
