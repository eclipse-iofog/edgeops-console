import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import LoginPage from "./LoginPage";

const authorize = vi.hoisted(() => ({ url: null as string | null }));
vi.mock("./oauth", () => ({ buildOAuthAuthorizeUrl: () => authorize.url }));
vi.mock("./oauthLoginError", () => ({
  consumeOAuthLoginErrorFromLocation: () => null,
}));


describe("LoginPage", () => {
  afterEach(() => {
    authorize.url = null;
  });

  it("enables sign-in when OAuth is configured", () => {
    authorize.url = "http://controller.test/api/v3/user/oauth/authorize";
    render(<LoginPage />);
    expect(
      screen.getByRole("heading", { name: "Sign in" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("disables sign-in and explains when OAuth is not configured", () => {
    render(<LoginPage />);
    expect(screen.getByRole("button", { name: "Sign in" })).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "OAuth sign-in is not configured",
    );
  });
});
