import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ScopeFilter, { applyScope, scopeOptions, scopeSummary } from "./ScopeFilter";

const rows = [
  { app: "demo", edgelet: "edge-1" },
  { app: "demo", edgelet: "edge-2" },
  { app: "ai", edgelet: "edge-1" },
  { app: undefined, edgelet: "edge-3" },
];

describe("scope helpers", () => {
  it("builds sorted options with counts", () => {
    expect(scopeOptions(rows, (r) => r.app)).toEqual([
      { value: "ai", label: "ai", count: 1 },
      { value: "demo", label: "demo", count: 2 },
    ]);
  });

  it("keeps every row when nothing is selected", () => {
    expect(applyScope(rows, [], (r) => r.app)).toHaveLength(4);
  });

  it("keeps rows in any selected scope", () => {
    expect(applyScope(rows, ["edge-1", "edge-3"], (r) => r.edgelet)).toHaveLength(3);
  });

  it("summarises the selection", () => {
    expect(scopeSummary("Edgelets", [])).toBe("All Edgelets");
    expect(scopeSummary("Edgelets", ["edge-1"])).toBe("edge-1");
    expect(scopeSummary("Edgelets", ["edge-1", "edge-2"])).toBe("2 Edgelets");
  });
});

describe("ScopeFilter", () => {
  it("selects several options", () => {
    let selected: string[] = [];
    const options = scopeOptions(rows, (r) => r.edgelet);
    const { rerender } = render(
      <ScopeFilter
        label="Edgelet"
        noun="Edgelets"
        options={options}
        selected={selected}
        onChange={(next) => {
          selected = next;
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /All Edgelets/ }));
    fireEvent.click(screen.getByRole("option", { name: /edge-2/ }));
    expect(selected).toEqual(["edge-2"]);
    rerender(
      <ScopeFilter
        label="Edgelet"
        noun="Edgelets"
        options={options}
        selected={selected}
        onChange={(next) => {
          selected = next;
        }}
      />,
    );
    expect(screen.getByRole("button", { name: /edge-2/ })).toBeTruthy();
  });
});
