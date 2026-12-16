import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import AgentDashboard from "./AgentDashboard";

describe("AgentDashboard states", () => {
  it("shows loading, not 'No Edgelets found', while the first load runs", () => {
    render(<AgentDashboard agentData={{}} loading />);
    expect(screen.getByText("Loading Edgelets…")).toBeTruthy();
    expect(screen.queryByText("No Edgelets found")).toBeNull();
  });

  it("shows the empty state with the dds icon once loading is done", () => {
    const { container } = render(<AgentDashboard agentData={{}} loading={false} />);
    expect(screen.getByText("No Edgelets found")).toBeTruthy();
    const icon = container.querySelector("img");
    expect(icon?.getAttribute("src")).toContain("edgelet-node");
    expect(icon?.getAttribute("width")).toBe("48");
    expect(container.querySelector("svg.lucide")).toBeNull();
  });
});
