import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Alert from "./Alert";

describe("Alert", () => {
  it("renders an error as role alert and closes it", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(
      <Alert
        open
        alerts={[{ id: 1, type: "error", message: "Request failed", onClose }]}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Request failed");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    act(() => {
      vi.runAllTimers();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it("renders nothing when closed", () => {
    const { container } = render(<Alert open={false} alerts={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
