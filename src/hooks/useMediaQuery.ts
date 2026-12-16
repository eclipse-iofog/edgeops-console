import React from "react";

/** True while the CSS media query matches. */
export function useMediaQuery(query: string): boolean {
  const getMatch = React.useCallback(
    () =>
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia(query).matches
        : false,
    [query],
  );
  const [matches, setMatches] = React.useState(getMatch);

  React.useEffect(() => {
    if (typeof window.matchMedia !== "function") return undefined;
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query, getMatch]);

  return matches;
}

/** Below the dds tablet breakpoint the sidebar becomes a drawer. */
export const MOBILE_QUERY = "(max-width: 767px)";
