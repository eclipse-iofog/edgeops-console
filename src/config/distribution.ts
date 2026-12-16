// Datasance marks come from dds (scripts/dds/sync-dds.mjs). Each mark has a
// colourway for dark surfaces and one for light surfaces; pick it with the theme.
import type { ColorTheme } from "@/lib/theme";
import datasanceSymbolDark from "../assets/branding/datasance/cairn-24-dark.svg";
import datasanceSymbolLight from "../assets/branding/datasance/cairn-24-light.svg";
import datasanceLockupDark from "../assets/branding/datasance/datasance-horizontal-dark.svg";
import datasanceLockupLight from "../assets/branding/datasance/datasance-horizontal-light.svg";
import iofogLogomark from "../assets/branding/iofog/logomark.svg";
import iofogWordmarkDark from "../assets/branding/iofog/wordmarkWithWhiteText.svg";
import iofogWordmarkLight from "../assets/branding/iofog/wordmarkWithDarkText.svg";

export type Distribution = "datasance" | "iofog";

export const DISTRIBUTION: Distribution =
  import.meta.env.VITE_DISTRIBUTION === "iofog" ? "iofog" : "datasance";

/** Small mark for the sidebar and phone top bar, in the colourway for the theme. */
export function sidebarLogomark(theme: ColorTheme): string {
  if (DISTRIBUTION === "iofog") return iofogLogomark;
  return theme === "light" ? datasanceSymbolLight : datasanceSymbolDark;
}

/** Full lockup for the sign-in pages, in the colourway for the theme. */
export function loginLogomark(theme: ColorTheme): string {
  if (DISTRIBUTION === "iofog") {
    return theme === "light" ? iofogWordmarkLight : iofogWordmarkDark;
  }
  return theme === "light" ? datasanceLockupLight : datasanceLockupDark;
}

/** The product name is the same in both flavours (glossary: EdgeOps Console). */
export const PRODUCT_NAME = "EdgeOps Console";

/** Copyright line in the sidebar footer; the console is Datasance's work in both flavours. */
export const COPYRIGHT_HOLDER = "Datasance";
export const COPYRIGHT_URL = "https://datasance.com/";

export const LOGO_ALT_TEXT = DISTRIBUTION === "iofog" ? "ioFog" : "Datasance";

export const FAVICON_HREF =
  DISTRIBUTION === "iofog"
    ? "/branding/iofog/favicon.ico"
    : "/branding/datasance/favicon.ico";

export const MANIFEST_HREF =
  DISTRIBUTION === "iofog"
    ? "/branding/iofog/manifest.json"
    : "/branding/datasance/manifest.json";

export const DOCS_URL =
  DISTRIBUTION === "iofog"
    ? "https://iofog.org/docs"
    : "https://docs.datasance.com";

export const GITHUB_URL =
  DISTRIBUTION === "iofog"
    ? "https://github.com/eclipse-iofog"
    : "https://github.com/Datasance";

export const LICENSE_URL =
  DISTRIBUTION === "iofog"
    ? "https://www.eclipse.org/legal/epl-2.0/"
    : "https://datasance.com/eula";
