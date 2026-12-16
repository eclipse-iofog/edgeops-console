import type { AuthProfile } from "./AuthContext";

let pendingPostLoginRedirect: string | null = null;

export function getPendingPostLoginRedirect(): string | null {
  return pendingPostLoginRedirect;
}

export function getHashRoute(): string {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const route = raw.split("?")[0];
  return route ? `/${route}` : "/dashboard";
}

export function capturePostLoginRedirect(): void {
  const route = getHashRoute();
  if (
    route !== "/login" &&
    route !== "/login/oauth" &&
    route !== "/"
  ) {
    pendingPostLoginRedirect = route;
  }
}

export function consumePostLoginRedirect(): string | null {
  const target = pendingPostLoginRedirect;
  pendingPostLoginRedirect = null;
  return target;
}

/** Drop any captured deep link so the next login does not inherit it. */
export function clearPostLoginRedirect(): void {
  pendingPostLoginRedirect = null;
}

export function requiresPasswordChange(profile: AuthProfile): boolean {
  return profile.mustChangePassword === true;
}

export function resolvePostLoginGateRoute(profile: AuthProfile): string | null {
  if (requiresPasswordChange(profile)) {
    return "/account/force-password-change";
  }
  return null;
}

export function resolvePostLoginRoute(
  profile: AuthProfile,
  pendingRedirect: string | null,
): string {
  const gate = resolvePostLoginGateRoute(profile);
  if (gate) {
    return gate;
  }
  if (pendingRedirect && pendingRedirect !== "/login") {
    return pendingRedirect;
  }
  return "/dashboard";
}

const SIGN_IN_ROUTES = new Set(["/", "/login", "/login/oauth"]);

/**
 * Route to show when the signed-in app starts. A sign-in or a captured deep
 * link resolves as after login; a reload or pasted link of a signed-in user
 * keeps the page in the address bar instead of falling back to Overview.
 */
export function resolveSessionStartRoute(
  profile: AuthProfile,
  pendingRedirect: string | null,
  currentRoute: string,
): string {
  const gate = resolvePostLoginGateRoute(profile);
  if (gate) {
    return gate;
  }
  if (pendingRedirect || SIGN_IN_ROUTES.has(currentRoute)) {
    return resolvePostLoginRoute(profile, pendingRedirect);
  }
  return currentRoute;
}

export function navigateToHashRoute(route: string): void {
  const path = route.startsWith("#") ? route : `#${route}`;
  window.location.replace(
    `${window.location.origin}/#${path.replace(/^#\/?/, "/")}`,
  );
}
