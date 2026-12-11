import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

/** The script in index.html reads the same key, so the page never flashes the wrong theme. */
const STORAGE_KEY = "color-scheme";

const systemQuery = window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set<() => void>();

function readOverride(): Theme | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : null;
  } catch {
    return null;
  }
}

let override = readOverride();

const getSystemTheme = (): Theme => (systemQuery.matches ? "dark" : "light");
const getTheme = (): Theme => override ?? getSystemTheme();

function apply(): void {
  document.documentElement.classList.toggle("dark", getTheme() === "dark");
  document
    .querySelector('meta[name="color-scheme"]')
    ?.setAttribute("content", override ?? "light dark");
  listeners.forEach((listener) => listener());
}

systemQuery.addEventListener("change", apply);
window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  override = readOverride();
  apply();
});

/** Going back to the system theme forgets the choice, so the app follows the system again. */
export function toggleTheme(): void {
  const next = getTheme() === "dark" ? "light" : "dark";
  override = next === getSystemTheme() ? null : next;
  try {
    if (override) localStorage.setItem(STORAGE_KEY, override);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage is blocked: the choice still applies until the page is closed.
  }
  apply();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme);
}
