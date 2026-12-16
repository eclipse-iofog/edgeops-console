import { useCallback, useSyncExternalStore } from "react";
import {
  DEFAULT_THEME,
  getActiveTheme,
  setTheme,
  subscribeTheme,
  type ColorTheme,
} from "@/lib/theme";

/** Current colour theme and a setter that stores the choice. */
export function useColorTheme(): [ColorTheme, (theme: ColorTheme) => void] {
  const theme = useSyncExternalStore(
    subscribeTheme,
    () => getActiveTheme(),
    () => DEFAULT_THEME,
  );
  const update = useCallback((next: ColorTheme) => setTheme(next), []);
  return [theme, update];
}
