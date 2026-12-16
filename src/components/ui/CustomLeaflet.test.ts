import { describe, expect, it } from "vitest";
import { isMapOffline, OFFLINE_TILE_ERRORS } from "./CustomLeaflet";

describe("isMapOffline", () => {
  it("is offline only when tiles fail and none loaded", () => {
    expect(isMapOffline(0, OFFLINE_TILE_ERRORS)).toBe(true);
    expect(isMapOffline(0, OFFLINE_TILE_ERRORS - 1)).toBe(false);
    expect(isMapOffline(1, OFFLINE_TILE_ERRORS + 3)).toBe(false);
  });
});
