import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import MfaStep from "./MfaStep";

describe("MfaStep", () => {
  it("submits the trimmed code", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<MfaStep onSubmit={onSubmit} onBack={vi.fn()} />);
    const verify = screen.getByRole("button", { name: "Verify" });
    expect(verify).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/Verification code/), {
      target: { value: " 123456 " },
    });
    expect(verify).toBeEnabled();
    fireEvent.submit(verify.closest("form")!);
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith("123456"));
  });

  it("shows the error and goes back", () => {
    const onBack = vi.fn();
    render(<MfaStep onSubmit={vi.fn()} onBack={onBack} error="Invalid code" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid code");
    fireEvent.click(screen.getByRole("button", { name: "Back to sign in" }));
    expect(onBack).toHaveBeenCalled();
  });

  it("does not submit while loading", () => {
    const onSubmit = vi.fn();
    render(<MfaStep onSubmit={onSubmit} onBack={vi.fn()} loading />);
    expect(screen.getByLabelText(/Verification code/)).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Back to sign in" }),
    ).toBeDisabled();
  });
});
