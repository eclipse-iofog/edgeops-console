import React from "react";
import { useColorTheme } from "@/hooks/useColorTheme";

/**
 * dds platform icons (vendored by scripts/dds/sync-dds.mjs). Use them for PoT
 * parts and resources; keep Lucide for UI actions. 16 px in tables, 24 px in
 * navigation, headers and tiles (dds rule: never scale the 24 master to 16).
 */
export type PlatformIconName =
  | "application"
  | "certificate"
  | "config-map"
  | "control-plane"
  | "controller"
  | "edgelet"
  | "edgelet-node"
  | "knowledge"
  | "knowledge-catalog"
  | "message-stream"
  | "microservice"
  | "model"
  | "model-catalog"
  | "nats"
  | "registry"
  | "role"
  | "router"
  | "secret"
  | "service"
  | "system-microservice"
  | "system-node"
  | "user"
  | "volume";

const ICON_URLS = import.meta.glob<string>("../../dds/icons/platform/*/*/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});

export function platformIconUrl(
  name: PlatformIconName,
  theme: "dark" | "light",
  size: 16 | 24,
): string | undefined {
  return ICON_URLS[`../../dds/icons/platform/${theme}/${size}/${name}.svg`];
}

type PlatformIconProps = {
  name: PlatformIconName;
  size?: 16 | 24;
  /** Shown size in px when it differs from the drawing grid (48 = 2x of 24). */
  displaySize?: number;
  className?: string;
  /** Set when the icon stands alone; next to a text label it stays hidden from screen readers. */
  label?: string;
};

export default function PlatformIcon({
  name,
  size = 24,
  displaySize,
  className,
  label,
}: PlatformIconProps) {
  const [theme] = useColorTheme();
  const src = platformIconUrl(name, theme, size);
  if (!src) return null;
  const px = displaySize ?? size;
  return (
    <img
      src={src}
      width={px}
      height={px}
      alt={label ?? ""}
      aria-hidden={label ? undefined : true}
      className={["shrink-0", className].filter(Boolean).join(" ")}
      draggable={false}
    />
  );
}
