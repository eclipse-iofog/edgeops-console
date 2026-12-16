import { describe, expect, it } from "vitest";
import {
  capturePostLoginRedirect,
  clearPostLoginRedirect,
  consumePostLoginRedirect,
  getPendingPostLoginRedirect,
  resolveSessionStartRoute,
} from "./postLoginRedirect";

describe("postLoginRedirect", () => {
  it("clearPostLoginRedirect drops a captured route", () => {
    window.location.hash = "#/access-control/users";
    capturePostLoginRedirect();
    expect(getPendingPostLoginRedirect()).toBe("/access-control/users");

    clearPostLoginRedirect();
    expect(getPendingPostLoginRedirect()).toBeNull();
    expect(consumePostLoginRedirect()).toBeNull();
  });
});

describe("resolveSessionStartRoute", () => {
  const profile = {} as Parameters<typeof resolveSessionStartRoute>[0];

  it("keeps the current page on reload or a pasted link", () => {
    expect(resolveSessionStartRoute(profile, null, "/nodes/list")).toBe(
      "/nodes/list",
    );
  });

  it("goes to Overview from the sign-in routes", () => {
    expect(resolveSessionStartRoute(profile, null, "/login")).toBe("/dashboard");
    expect(resolveSessionStartRoute(profile, null, "/")).toBe("/dashboard");
  });

  it("follows a deep link captured before sign-in", () => {
    expect(
      resolveSessionStartRoute(profile, "/Workloads/MicroservicesList", "/login"),
    ).toBe("/Workloads/MicroservicesList");
  });

  it("still forces a password change first", () => {
    expect(
      resolveSessionStartRoute(
        { mustChangePassword: true } as typeof profile,
        null,
        "/nodes/list",
      ),
    ).toBe("/account/force-password-change");
  });
});
