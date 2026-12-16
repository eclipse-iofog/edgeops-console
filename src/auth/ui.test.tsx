import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  AuthAlert,
  AuthButton,
  AuthCheckbox,
  AuthField,
  AuthPasswordField,
} from "./ui";

describe("auth ui primitives", () => {
  it("labels a field and links its error", () => {
    render(<AuthField id="u" label="Username" required error="Required" />);
    const input = screen.getByLabelText(/Username/);
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "u-error");
    expect(screen.getByText("Required")).toHaveAttribute("id", "u-error");
  });

  it("toggles password visibility without submitting", () => {
    const onToggle = vi.fn();
    const { rerender } = render(
      <AuthPasswordField
        id="p"
        label="Password"
        shown={false}
        onToggleShown={onToggle}
      />,
    );
    expect(screen.getByLabelText("Password")).toHaveAttribute(
      "type",
      "password",
    );
    const toggle = screen.getByRole("button", { name: "Show password" });
    expect(toggle).toHaveAttribute("type", "button");
    fireEvent.click(toggle);
    expect(onToggle).toHaveBeenCalledTimes(1);
    rerender(
      <AuthPasswordField
        id="p"
        label="Password"
        shown
        onToggleShown={onToggle}
      />,
    );
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
    expect(
      screen.getByRole("button", { name: "Hide password" }),
    ).toBeInTheDocument();
  });

  it("disables a loading button and marks it busy", () => {
    render(<AuthButton loading>Continue</AuthButton>);
    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).not.toHaveTextContent("Continue");
  });

  it("announces errors as alerts and info as status", () => {
    render(
      <>
        <AuthAlert severity="error">Bad</AuthAlert>
        <AuthAlert severity="info">FYI</AuthAlert>
      </>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Bad");
    expect(screen.getByRole("status")).toHaveTextContent("FYI");
  });

  it("reports checkbox changes", () => {
    const onChange = vi.fn();
    render(
      <AuthCheckbox
        id="r"
        label="Remember me"
        checked={false}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByLabelText("Remember me"));
    expect(onChange).toHaveBeenCalledWith(true);
  });
});
