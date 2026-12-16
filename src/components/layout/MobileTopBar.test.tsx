import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import MobileTopBar from "./MobileTopBar";

describe("MobileTopBar", () => {
  it("opens the menu and reports its state", () => {
    const onOpenMenu = vi.fn();
    render(<MobileTopBar isMenuOpen={false} onOpenMenu={onOpenMenu} />);
    const button = screen.getByRole("button", { name: "Open menu" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(button);
    expect(onOpenMenu).toHaveBeenCalledTimes(1);
    expect(screen.getByText("EdgeOps Console")).toBeInTheDocument();
  });
});
