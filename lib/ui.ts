import { useSyncExternalStore } from "react";

export type Rect = { left: number; top: number; width: number; height: number };
export type Mode = "pending" | "static" | "cinema";

type UI = {
  mode: Mode;
  ready: boolean;
  /** Completed loading jobs / total loading jobs. */
  loaded: number;
  project: { index: number; from: Rect } | null;
  brief: boolean;
};

let state: UI = { mode: "pending", ready: false, loaded: 0, project: null, brief: false };
const initial = state;
const listeners = new Set<() => void>();

export const getUI = () => state;
export function setUI(patch: Partial<UI>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}
export function useUI<T>(select: (s: UI) => T): T {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => select(state),
    () => select(initial),
  );
}

/** The gallery registers a function here that reports where a 3D panel sits on screen. */
export const panelRect: { get: ((index: number) => Rect) | null } = { get: null };

export function openProject(index: number, from?: Rect) {
  const rect = from ?? panelRect.get?.(index) ?? { left: 0, top: innerHeight, width: innerWidth, height: 1 };
  setUI({ project: { index, from: rect } });
}

export function scrollToY(top: number) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  scrollTo({ top, behavior: calm ? "auto" : "smooth" });
}
export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  scrollToY(id === "intro" ? 0 : el.getBoundingClientRect().top + scrollY + 1);
  el.focus({ preventScroll: true });
}

export const isCompact = () => innerWidth < 760 || innerWidth / innerHeight < 1.1;
