import { describe, expect, it } from "vitest";

const sources = import.meta.glob("/src/**/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const BUTTON_CLASSES = /<button\b[^<]*?className=(?:"([^"]*)"|\{`([^`]*)`\})/g;
const SOLID_DS = /(?<![\w:-])bg-ds-(?:brand|error|success|warning)(?![\w/-])/;
const RAW_HUE = /(?<![\w-])(?:hover:)?bg-[a-z]+-\d{2,3}(?![\w-])/;

/**
 * Buttons with a solid background that lack on-brand text or use a raw palette
 * colour. Only class names written directly on the <button> are checked, not
 * ones that come from a variable or a helper function.
 */
function solidButtonsWithoutOnBrandText(source: string): string[] {
  return [...source.matchAll(BUTTON_CLASSES)]
    .map((match) => match[1] ?? match[2])
    .filter(
      (classes) =>
        RAW_HUE.test(classes) ||
        (SOLID_DS.test(classes) && !classes.includes("text-ds-text-on-brand")),
    );
}

describe("solid buttons", () => {
  it("finds a solid button without on-brand text", () => {
    expect(
      solidButtonsWithoutOnBrandText(
        '<button type="button" className="rounded bg-ds-brand">',
      ),
    ).toHaveLength(1);
    expect(
      solidButtonsWithoutOnBrandText(
        '<button className="bg-ds-brand text-ds-text-on-brand">',
      ),
    ).toHaveLength(0);
  });

  it("have on-brand text when their classes are written in place", () => {
    const found = Object.entries(sources)
      .filter(([file]) => !file.includes(".test."))
      .flatMap(([file, source]) =>
        solidButtonsWithoutOnBrandText(source).map(
          (classes) => `${file}: ${classes}`,
        ),
      );
    expect(found).toEqual([]);
  });
});
