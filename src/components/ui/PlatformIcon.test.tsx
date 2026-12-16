import { describe, expect, it } from "vitest";
import { platformIconUrl } from "./PlatformIcon";

describe("platformIconUrl", () => {
  it("finds every colourway and size of a vendored icon", () => {
    for (const theme of ["dark", "light"] as const) {
      for (const size of [16, 24] as const) {
        expect(platformIconUrl("edgelet-node", theme, size)).toBeTruthy();
      }
    }
  });
});
