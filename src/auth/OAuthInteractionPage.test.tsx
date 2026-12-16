import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import OAuthInteractionPage from "./OAuthInteractionPage";

const api = vi.hoisted(() => ({
  getInteractionStatus: vi.fn(),
  postInteractionLogin: vi.fn(),
  postInteractionChangePassword: vi.fn(),
  postInteractionComplete: vi.fn(),
  postInteractionConfirmEnroll: vi.fn(),
  postInteractionEnroll: vi.fn(),
  postInteractionMfa: vi.fn(),
}));
vi.mock("./interactionApi", () => ({
  ...api,
  isInteractionError: (r: { kind?: string }) => r?.kind === "error",
}));
vi.mock("./MfaEnrollQr", () => ({ default: () => null }));


function renderAt(search: string) {
  return render(
    <MemoryRouter initialEntries={[`/login/oauth${search}`]}>
      <OAuthInteractionPage />
    </MemoryRouter>,
  );
}

describe("OAuthInteractionPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("asks to start again without an interaction id", () => {
    renderAt("");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Missing interaction id",
    );
  });

  it("shows the login form and posts the trimmed username", async () => {
    api.getInteractionStatus.mockResolvedValue({ step: "login" });
    api.postInteractionLogin.mockResolvedValue({ step: "mfa" });
    renderAt("?interaction=abc");

    const user = await screen.findByLabelText(/Username or email/);
    const continueButton = screen.getByRole("button", { name: "Continue" });
    expect(continueButton).toBeDisabled();

    fireEvent.change(user, { target: { value: " admin " } });
    fireEvent.change(screen.getByLabelText(/^Password/), {
      target: { value: "pw" },
    });
    expect(screen.getByLabelText(/^Password/)).toHaveAttribute(
      "type",
      "password",
    );
    expect(continueButton).toBeEnabled();

    fireEvent.submit(continueButton.closest("form")!);
    await waitFor(() =>
      expect(api.postInteractionLogin).toHaveBeenCalledWith(
        "abc",
        "admin",
        "pw",
      ),
    );
    expect(
      await screen.findByText("Two-factor authentication"),
    ).toBeInTheDocument();
  });

  it("remembers the username when Remember me is ticked", async () => {
    api.getInteractionStatus.mockResolvedValue({ step: "login" });
    api.postInteractionLogin.mockResolvedValue({ step: "mfa" });
    renderAt("?interaction=abc");

    fireEvent.change(await screen.findByLabelText(/Username or email/), {
      target: { value: "admin" },
    });
    fireEvent.change(screen.getByLabelText(/^Password/), { target: { value: "pw" } });
    fireEvent.click(screen.getByLabelText("Remember me"));
    fireEvent.submit(screen.getByRole("button", { name: "Continue" }).closest("form")!);

    await waitFor(() =>
      expect(localStorage.getItem("edgeops-console.login.username")).toBe("admin"),
    );
  });

  it("shows a server error from the status call", async () => {
    api.getInteractionStatus.mockResolvedValue({
      kind: "error",
      message: "Expired",
    });
    renderAt("?interaction=abc");
    expect(await screen.findByRole("alert")).toHaveTextContent("Expired");
  });
});
