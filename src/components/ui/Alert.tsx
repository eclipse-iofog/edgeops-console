import React from "react";
import {
  AlertTriangle as WarningIcon,
  CheckCircle2 as SuccessIcon,
  AlertCircle as ErrorIcon,
  Info as InfoIcon,
  X as CloseIcon,
} from "lucide-react";

export type AlertType = "success" | "error" | "warning" | "info";

export type AlertItem = {
  id: number | string;
  key?: string | number;
  type?: AlertType;
  message: React.ReactNode;
  className?: string;
  onClose?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
};

type AlertProps = {
  open: boolean;
  alerts: AlertItem[];
};

const ICONS: Record<AlertType, typeof InfoIcon> = {
  success: SuccessIcon,
  warning: WarningIcon,
  error: ErrorIcon,
  info: InfoIcon,
};

const TONE: Record<AlertType, { border: string; icon: string }> = {
  success: { border: "border-l-ds-success", icon: "text-ds-success" },
  warning: { border: "border-l-ds-warning", icon: "text-ds-warning" },
  error: { border: "border-l-ds-error", icon: "text-ds-error" },
  info: { border: "border-l-ds-info", icon: "text-ds-info" },
};

const EXIT_MS = 200;

/** Toast stack in the bottom-right corner, above the terminal drawer. */
export default function Alert({ open, alerts }: AlertProps) {
  const [exiting, setExiting] = React.useState<Set<AlertItem["id"]>>(
    () => new Set(),
  );

  const handleClose = (alert: AlertItem) => {
    setExiting((prev) => new Set(prev).add(alert.id));
    window.setTimeout(() => {
      alert.onClose?.();
      setExiting((prev) => {
        const next = new Set(prev);
        next.delete(alert.id);
        return next;
      });
    }, EXIT_MS);
  };

  if (!open) return null;

  return (
    <div
      className="pointer-events-none fixed right-5 left-5 z-[105] flex flex-col-reverse gap-3 sm:left-auto sm:w-full sm:max-w-[400px]"
      style={{ bottom: "calc(var(--terminal-drawer-height, 0px) + 20px)" }}
    >
      {alerts.map((alert, idx) => {
        const type: AlertType = alert.type ?? "info";
        const Icon = ICONS[type];
        const isExiting = exiting.has(alert.id);
        return (
          <div
            key={alert.key ?? alert.id ?? idx}
            role={type === "error" || type === "warning" ? "alert" : "status"}
            onMouseEnter={alert.onMouseEnter}
            onMouseLeave={alert.onMouseLeave}
            className={[
              "pointer-events-auto flex min-h-14 items-start gap-3 rounded-ds-md border border-l-4 border-ds-border bg-ds-surface-raised px-4 py-3 text-sm text-ds-text",
              "shadow-[var(--ds-shadow-overlay)] transition-all duration-200",
              TONE[type].border,
              isExiting ? "translate-x-full opacity-0" : "translate-x-0 opacity-100",
              alert.className ?? "",
            ].join(" ")}
          >
            <Icon
              size={20}
              strokeWidth={1.5}
              className={`mt-0.5 shrink-0 ${TONE[type].icon}`}
              aria-hidden="true"
            />
            <span className="flex-1 break-words font-medium leading-6">
              {alert.message}
            </span>
            <button
              type="button"
              aria-label="Close"
              className="-mr-1 shrink-0 rounded-ds-sm p-1 text-ds-text-muted hover:bg-ds-surface hover:text-ds-text focus-visible:outline-2 focus-visible:outline-ds-focus"
              onClick={() => handleClose(alert)}
            >
              <CloseIcon size={16} strokeWidth={1.5} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
