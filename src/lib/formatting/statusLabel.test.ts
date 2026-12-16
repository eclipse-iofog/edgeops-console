import { describe, expect, it } from "vitest";
import { formatStatusLabel } from "./statusLabel";

describe("formatStatusLabel", () => {
  it("makes Controller statuses readable", () => {
    expect(formatStatusLabel("NOT_PROVISIONED")).toBe("Not provisioned");
    expect(formatStatusLabel("RUNNING")).toBe("Running");
    expect(formatStatusLabel("UNKNOWN")).toBe("Unknown");
  });
  it("falls back to Unknown", () => {
    expect(formatStatusLabel(undefined)).toBe("Unknown");
    expect(formatStatusLabel("")).toBe("Unknown");
  });
});
