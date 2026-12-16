import { StatusColor, StatusType } from "./StatusColor";

/** dds badge tones (dds.css .ds-badge--*). */
export type BadgeTone = "success" | "info" | "warning" | "error" | "neutral";

const TONE_BY_COLOR: Record<string, BadgeTone> = {
  // dds palette used by StatusColor
  "#32a155": "success",
  "#188ceb": "info",
  "#d79626": "warning",
  "#b77b00": "warning",
  "#e94740": "error",
  "#c92928": "error",
  // platform reconcile colours
  "#16a34a": "success",
  "#3b82f6": "info",
  "#fbbf24": "warning",
  "#dc2626": "error",
};

/** Tone for a status colour from StatusColor or platformReconcile/colors. */
export function badgeToneForColor(color: string | undefined): BadgeTone {
  return TONE_BY_COLOR[(color ?? "").toLowerCase()] ?? "neutral";
}

/** Tone for a Controller status value. */
export function badgeToneForStatus(status: string | undefined): BadgeTone {
  return badgeToneForColor(StatusColor[status as StatusType]);
}

/**
 * dds badge classes: a soft tinted ground with status-coloured text that
 * follows the theme, instead of solid mid-tone pills.
 */
export function badgeClass(tone: BadgeTone): string {
  return tone === "neutral" ? "ds-badge" : `ds-badge ds-badge--${tone}`;
}

export function badgeClassForColor(color: string | undefined): string {
  return badgeClass(badgeToneForColor(color));
}
