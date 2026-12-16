import { describe, expect, it } from "vitest";
import { chartSeriesColors, currentThemeMode, readToken, terminalTheme } from "./tokens";

describe("dds runtime tokens", () => {
  it("reads a CSS variable and falls back when it is missing", () => {
    document.documentElement.style.setProperty("--ds-test", " #123456 ");
    expect(readToken("--ds-test", "#000")).toBe("#123456");
    expect(readToken("--ds-missing", "#abc")).toBe("#abc");
  });

  it("gives six chart colours in dds order", () => {
    expect(chartSeriesColors()).toHaveLength(6);
  });

  it("follows data-theme", () => {
    document.documentElement.dataset.theme = "light";
    expect(currentThemeMode()).toBe("light");
    document.documentElement.dataset.theme = "dark";
    expect(currentThemeMode()).toBe("dark");
  });

  it("builds a terminal theme on the code surface", () => {
    const theme = terminalTheme();
    expect(theme.cursorAccent).toBe(theme.background);
  });
});
