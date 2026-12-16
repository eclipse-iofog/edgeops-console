import { afterEach, describe, expect, it } from "vitest";
import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  getStoredTheme,
  initTheme,
  setTheme,
  subscribeTheme,
} from "./index";

describe("colour theme", () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it("defaults to dark", () => {
    expect(DEFAULT_THEME).toBe("dark");
    expect(getStoredTheme()).toBe("dark");
    expect(initTheme()).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("ignores unknown stored values", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "sepia");
    expect(getStoredTheme()).toBe("dark");
  });

  it("stores and applies the chosen theme", () => {
    setTheme("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(initTheme()).toBe("light");
  });

  it("falls back to dark when storage throws", () => {
    const broken = {
      getItem: () => {
        throw new Error("blocked");
      },
    };
    expect(getStoredTheme(broken)).toBe("dark");
  });

  it("tells subscribers when the theme changes", () => {
    let calls = 0;
    const unsubscribe = subscribeTheme(() => {
      calls += 1;
    });
    setTheme("light");
    setTheme("light");
    setTheme("dark");
    unsubscribe();
    setTheme("light");
    expect(calls).toBe(2);
  });
});
