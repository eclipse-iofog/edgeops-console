import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AuthFrame from "./AuthFrame";

describe("AuthFrame", () => {
  it("shows the flavour mark, the product name and its content", () => {
    render(
      <AuthFrame>
        <h1>Sign in</h1>
      </AuthFrame>,
    );
    expect(screen.getByRole("img", { name: "Datasance" })).toBeInTheDocument();
    expect(screen.getByText("EdgeOps Console")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Sign in" }),
    ).toBeInTheDocument();
  });
});
