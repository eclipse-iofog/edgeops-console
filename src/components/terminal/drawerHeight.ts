/**
 * Bottom drawers (log viewer, shells, YAML) publish their height so the page
 * above can shrink. Several drawers can be mounted at once, so the page uses
 * the tallest open one; a drawer that closes or unmounts removes its entry.
 */
const CSS_VAR = "--terminal-drawer-height";
const heights = new Map<string, number>();

function publish(): void {
  const tallest = Math.max(0, ...heights.values());
  document.documentElement.style.setProperty(CSS_VAR, `${tallest}px`);
}

export function setDrawerHeight(id: string, height: number | null): void {
  if (height && height > 0) {
    heights.set(id, height);
  } else {
    heights.delete(id);
  }
  publish();
}

/** Current page offset in px (for tests). */
export function drawerOffset(): number {
  return Math.max(0, ...heights.values());
}
