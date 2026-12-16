import { describe, expect, it } from "vitest";
import { formatVersion } from "./AppSidebar";

describe("formatVersion", () => {
  it("adds a single v prefix", () => {
    expect(formatVersion("3.9.5-dev")).toBe("v3.9.5-dev");
    expect(formatVersion("v1.0.10")).toBe("v1.0.10");
    expect(formatVersion(" V1.2.0 ")).toBe("v1.2.0");
  });
});
