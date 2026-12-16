/**
 * Colour theme (dds tokens). Dark is the console default; light uses the same
 * dds tokens. The choice is kept per browser in localStorage.
 */
export type ColorTheme = "dark" | "light";

export const THEME_STORAGE_KEY = "edgeops-console.theme";
export const DEFAULT_THEME: ColorTheme = "dark";

function isColorTheme(value: unknown): value is ColorTheme {
  return value === "dark" || value === "light";
}

export function getStoredTheme(storage: Pick<Storage, "getItem"> | undefined = globalThis.localStorage): ColorTheme {
  try {
    const value = storage?.getItem(THEME_STORAGE_KEY);
    return isColorTheme(value) ? value : DEFAULT_THEME;
  } catch {
    // localStorage unavailable (private mode, blocked storage)
    return DEFAULT_THEME;
  }
}

/** Fired on window after the theme changes, so charts and the terminal can re-read tokens. */
export const THEME_CHANGE_EVENT = "edgeops-console:themechange";

export function applyTheme(theme: ColorTheme, root: HTMLElement = document.documentElement): void {
  if (root.dataset.theme === theme) return;
  root.dataset.theme = theme;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: theme }));
  }
}

/** The theme on <html data-theme> right now. */
export function getActiveTheme(root: HTMLElement | undefined = globalThis.document?.documentElement): ColorTheme {
  const value = root?.dataset.theme;
  return isColorTheme(value) ? value : DEFAULT_THEME;
}

export function subscribeTheme(onChange: () => void): () => void {
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  return () => window.removeEventListener(THEME_CHANGE_EVENT, onChange);
}

export function setTheme(
  theme: ColorTheme,
  storage: Pick<Storage, "setItem"> | undefined = globalThis.localStorage,
): void {
  applyTheme(theme);
  try {
    storage?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // keep the theme for this page only
  }
}

/** Sets <html data-theme> before the first render, so there is no flash. */
export function initTheme(): ColorTheme {
  const theme = getStoredTheme();
  applyTheme(theme);
  return theme;
}
