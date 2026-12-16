import React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ResizableBottomDrawer from "./ResizableBottomDrawer";

const offset = () =>
  document.documentElement.style.getPropertyValue("--terminal-drawer-height");

const drawer = (open: boolean) => (
  <ResizableBottomDrawer open={open} isEdit={false} onClose={() => {}} onSave={() => {}}>
    content
  </ResizableBottomDrawer>
);

describe("ResizableBottomDrawer page offset", () => {
  it("gives the page its height back when the drawer unmounts while open", () => {
    const { unmount } = render(drawer(true));
    expect(offset()).toBe("300px");
    unmount();
    expect(offset()).toBe("0px");
  });

  it("keeps the offset while another drawer is still open", () => {
    const logs = render(drawer(true));
    const shell = render(drawer(true));
    logs.rerender(drawer(false));
    expect(offset()).toBe("300px");
    shell.unmount();
    logs.unmount();
    expect(offset()).toBe("0px");
  });
});
