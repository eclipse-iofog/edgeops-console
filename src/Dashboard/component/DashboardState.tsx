import React from "react";
import PlatformIcon, {
  type PlatformIconName,
} from "@/components/ui/PlatformIcon";

type DashboardStateProps = {
  icon: PlatformIconName;
  /** "loading" while the first data load runs; "empty" once it found nothing. */
  kind: "loading" | "empty";
  title: string;
  detail?: string;
  /** Height of the message area (Tailwind class). */
  heightClass?: string;
};

/**
 * Loading and empty states of the Overview cards: the card's dds platform
 * icon (24 master shown at 48) in a raised tile, with a token spinner ring
 * while loading.
 */
export function DashboardStateMessage({
  icon,
  kind,
  title,
  detail,
  heightClass = "h-64",
}: DashboardStateProps) {
  const loading = kind === "loading";
  return (
    <div
      className={`flex items-center justify-center ${heightClass}`}
      role="status"
      aria-live="polite"
      aria-busy={loading || undefined}
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-4 flex size-20 items-center justify-center rounded-ds-lg border border-ds-border bg-ds-surface-raised">
          {loading && (
            <span
              className="absolute -inset-1 animate-spin rounded-ds-lg border-2 border-transparent border-t-ds-accent motion-reduce:animate-none"
              aria-hidden="true"
            />
          )}
          <PlatformIcon
            name={icon}
            size={24}
            displaySize={48}
            className={loading ? "opacity-60" : undefined}
          />
        </div>
        <p className="mb-1 text-lg text-ds-text">{title}</p>
        {detail && <p className="text-sm text-ds-text-muted">{detail}</p>}
      </div>
    </div>
  );
}

/** The same message inside a plain Overview card. */
export default function DashboardStateCard(props: DashboardStateProps) {
  return (
    <div className="rounded-ds-lg border border-ds-border bg-ds-surface p-6 w-full h-full flex flex-col">
      <DashboardStateMessage {...props} />
    </div>
  );
}
