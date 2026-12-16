import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ForcePasswordChangePage from "./ForcePasswordChangePage";

const postChangePassword = vi.hoisted(() => vi.fn());
vi.mock("./api", () => ({ postChangePassword }));
vi.mock("./AuthContext", () => ({
  useAuth: () => ({ token: "t", signoutRedirect: vi.fn() }),
}));
vi.mock("./postLoginRedirect", () => ({ navigateToHashRoute: vi.fn() }));


function fill(label: RegExp, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

describe("ForcePasswordChangePage", () => {
  it("rejects mismatched passwords without calling the API", async () => {
    render(<ForcePasswordChangePage />);
    fill(/^Current password/, "old");
    fill(/^New password/, "new-one");
    fill(/^Confirm new password/, "new-two");
    fireEvent.submit(
      screen.getByRole("button", { name: "Update password" }).closest("form")!,
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "New passwords do not match",
    );
    expect(postChangePassword).not.toHaveBeenCalled();
  });

  it("sends current and new password and shows success", async () => {
    postChangePassword.mockResolvedValue({ kind: "ok" });
    render(<ForcePasswordChangePage />);
    fill(/^Current password/, "old");
    fill(/^New password/, "new-pass");
    fill(/^Confirm new password/, "new-pass");
    fireEvent.submit(
      screen.getByRole("button", { name: "Update password" }).closest("form")!,
    );
    await waitFor(() =>
      expect(postChangePassword).toHaveBeenCalledWith("t", {
        currentPassword: "old",
        newPassword: "new-pass",
      }),
    );
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Password updated",
    );
  });

  it("generates a password into both new-password fields", () => {
    render(<ForcePasswordChangePage />);
    fireEvent.click(
      screen.getByRole("button", { name: "Generate random password" }),
    );
    const next = screen.getByLabelText(/^New password/) as HTMLInputElement;
    const confirm = screen.getByLabelText(
      /^Confirm new password/,
    ) as HTMLInputElement;
    expect(next.value.length).toBeGreaterThan(0);
    expect(confirm.value).toBe(next.value);
    expect(next.type).toBe("text");
  });
});
