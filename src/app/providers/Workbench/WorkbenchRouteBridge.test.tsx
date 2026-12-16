import React from "react";
import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";

import { WorkbenchProvider } from "./WorkbenchProvider";
import WorkbenchRouteBridge from "./WorkbenchRouteBridge";
import { useWorkbench } from "./useWorkbench";

const feedback = { pushFeedback: () => {} };
vi.mock("@/app/providers/feedback", () => ({
  useFeedback: () => feedback,
}));

let goTo: (path: string) => void = () => {};

let renders = 0;
function Probe() {
  renders += 1;
  if (renders > 200) throw new Error("render loop");
  const location = useLocation();
  const navigate = useNavigate();
  goTo = navigate;
  const { tabs, activeTabId } = useWorkbench();
  const active = tabs.find((tab) => tab.id === activeTabId);
  return (
    <>
      <div data-testid="location">{location.pathname}</div>
      <div data-testid="active">{active?.path ?? "none"}</div>
    </>
  );
}

function renderAt(path: string) {
  renders = 0;
  return render(
    <MemoryRouter initialEntries={[path]}>
      <WorkbenchProvider>
        <WorkbenchRouteBridge />
        <Probe />
      </WorkbenchProvider>
    </MemoryRouter>,
  );
}

describe("WorkbenchRouteBridge deep links", () => {
  it("opens the page in the URL on load, not Overview", () => {
    renderAt("/nodes/list");
    expect(screen.getByTestId("active").textContent).toBe("/nodes/list");
    expect(screen.getByTestId("location").textContent).toBe("/nodes/list");
  });

  it("falls back to Overview when the URL names no page", () => {
    renderAt("/");
    expect(screen.getByTestId("active").textContent).toBe("/dashboard");
  });

  it("switches page when the URL changes", () => {
    renderAt("/dashboard");
    act(() => goTo("/Workloads/MicroservicesList"));
    expect(screen.getByTestId("active").textContent).toBe(
      "/Workloads/MicroservicesList",
    );
    expect(screen.getByTestId("location").textContent).toBe(
      "/Workloads/MicroservicesList",
    );
  });
});
