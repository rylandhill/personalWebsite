import type { CityId } from "@/content/types";

// Per-frame values the city backdrop needs. Written by the camera loop, read by the
// backdrop through useSyncExternalStore, so only the backdrop re-renders each frame.
export type BackdropFrame = {
  city: CityId;
  drift: { x: number; y: number };
  progress: number;
  /** Ground zoom: 1 at section level, more while inside a topic (the camera has dropped). */
  depth: number;
};

export type FrameStore = {
  get: () => BackdropFrame;
  set: (f: BackdropFrame) => void;
  subscribe: (cb: () => void) => () => void;
};

export function createFrameStore(initial: BackdropFrame): FrameStore {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set: (f) => {
      value = f;
      listeners.forEach((l) => l());
    },
    subscribe: (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
  };
}
