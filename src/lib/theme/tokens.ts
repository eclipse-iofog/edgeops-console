/**
 * Read dds tokens at runtime for libraries that need colour values rather
 * than CSS classes (charts, terminal). Falls back to the dds dark values.
 */
export function readToken(
  name: string,
  fallback: string,
  root: HTMLElement | undefined = globalThis.document?.documentElement,
): string {
  if (!root || typeof getComputedStyle !== "function") return fallback;
  const value = getComputedStyle(root).getPropertyValue(name).trim();
  return value || fallback;
}

export function currentThemeMode(
  root: HTMLElement | undefined = globalThis.document?.documentElement,
): "dark" | "light" {
  return root?.dataset.theme === "light" ? "light" : "dark";
}

/** dds chart series order (tokens.json "chart"); group the rest as Other. */
export function chartSeriesColors(): string[] {
  return [
    readToken("--ds-navy-700", "#1E5E8D"),
    readToken("--ds-teal-500", "#0E9F9A"),
    readToken("--ds-violet-500", "#7E6FFF"),
    readToken("--ds-navy-300", "#9CC8EE"),
    readToken("--ds-teal-300", "#88D2CE"),
    readToken("--ds-neutral-400", "#A0A5AC"),
  ];
}

/** xterm theme: dds code surface, teal cursor, dds terminal ANSI colours (dds v0.17). */
export function terminalTheme() {
  const background = readToken("--ds-code-bg", "#0A1A2A");
  return {
    background,
    foreground: readToken("--ds-code-text", "#E8EAED"),
    cursor: readToken("--ds-accent", "#48B9B3"),
    cursorAccent: background,
    selectionBackground: readToken("--ds-navy-700", "#1E5E8D"),
    black: readToken("--ds-terminal-black", "#848A92"),
    red: readToken("--ds-terminal-red", "#FF7266"),
    green: readToken("--ds-terminal-green", "#61BC77"),
    yellow: readToken("--ds-terminal-yellow", "#EAB974"),
    blue: readToken("--ds-terminal-blue", "#52A9FE"),
    magenta: readToken("--ds-terminal-magenta", "#9A96FF"),
    cyan: readToken("--ds-terminal-cyan", "#48B9B3"),
    white: readToken("--ds-terminal-white", "#D8DBDF"),
    brightBlack: readToken("--ds-terminal-bright-black", "#A0A5AC"),
    brightRed: readToken("--ds-terminal-bright-red", "#FFA89E"),
    brightGreen: readToken("--ds-terminal-bright-green", "#94D5A1"),
    brightYellow: readToken("--ds-terminal-bright-yellow", "#F5D5AA"),
    brightBlue: readToken("--ds-terminal-bright-blue", "#92C8FF"),
    brightMagenta: readToken("--ds-terminal-bright-magenta", "#BABBFF"),
    brightCyan: readToken("--ds-terminal-bright-cyan", "#88D2CE"),
    brightWhite: readToken("--ds-terminal-bright-white", "#FFFFFF"),
  };
}

/** Surface and text colours for chart labels and HTML tooltips, read from dds tokens. */
export function chartUiColors() {
  return {
    text: readToken("--ds-text", "#F4F6F8"),
    muted: readToken("--ds-text-muted", "#C3C7CC"),
    border: readToken("--ds-border", "#22344A"),
    surface: readToken("--ds-surface", "#0B1F33"),
    raised: readToken("--ds-surface-raised", "#12293F"),
  };
}
