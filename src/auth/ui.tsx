/**
 * Small dds form primitives for the sign-in pages (no Material UI).
 * Built on the dds classes: ds-btn, ds-field, ds-input, ds-alert.
 */
import React from "react";
import {
  Eye,
  EyeOff,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
} from "lucide-react";

export function AuthHeading({
  children,
  as: Tag = "h1",
}: {
  children: React.ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <Tag className="mb-2 text-xl font-semibold leading-7 text-ds-text">
      {children}
    </Tag>
  );
}

export function AuthText({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-6 text-sm leading-6 text-ds-text-muted">{children}</p>
  );
}

type Severity = "info" | "success" | "warning" | "error";
const ALERT_ICON = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
} as const;

export function AuthAlert({
  severity,
  children,
}: {
  severity: Severity;
  children: React.ReactNode;
}) {
  const Icon = ALERT_ICON[severity];
  const modifier = severity === "info" ? "" : ` ds-alert--${severity}`;
  return (
    <div
      role={severity === "error" || severity === "warning" ? "alert" : "status"}
      className={`ds-alert${modifier} mb-4 text-sm`}
      style={
        severity === "info" ? { background: "var(--ds-info-bg)" } : undefined
      }
    >
      <Icon className="ds-alert__icon" strokeWidth={1.5} aria-hidden="true" />
      <div className="ds-alert__body">{children}</div>
    </div>
  );
}

type AuthButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost";
  loading?: boolean;
};

export function AuthButton({
  variant = "primary",
  loading = false,
  disabled,
  children,
  className = "",
  type = "button",
  ...rest
}: AuthButtonProps) {
  return (
    <button
      type={type}
      className={`ds-btn ds-btn--${variant} w-full ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <>
          <Loader2 className="animate-spin" aria-hidden="true" />
          <span className="sr-only">Working</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

type AuthFieldProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "id"
> & {
  id: string;
  label: string;
  error?: string | null;
  help?: React.ReactNode;
  endAdornment?: React.ReactNode;
  /** Shown at the right of the label row, e.g. a "Generate" button. */
  labelAction?: React.ReactNode;
};

export const AuthField = React.forwardRef<HTMLInputElement, AuthFieldProps>(
  function AuthField(
    {
      id,
      label,
      error,
      help,
      endAdornment,
      labelAction,
      required,
      className = "",
      ...rest
    },
    ref,
  ) {
    const describedBy =
      [error ? `${id}-error` : null, help ? `${id}-help` : null]
        .filter(Boolean)
        .join(" ") || undefined;
    return (
      <div
        className={`ds-field mb-4 ${className}`}
        style={{ maxWidth: "none" }}
      >
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={id} className="ds-field__label">
            {label}
            {required ? (
              <span aria-hidden="true" className="text-ds-text-subtle">
                {" "}
                *
              </span>
            ) : null}
          </label>
          {labelAction}
        </div>
        <div className="relative">
          <input
            ref={ref}
            id={id}
            className={`ds-input${endAdornment ? " pr-11" : ""}`}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            {...rest}
          />
          {endAdornment ? (
            <div className="absolute inset-y-0 right-1 flex items-center">
              {endAdornment}
            </div>
          ) : null}
        </div>
        {error ? (
          <p id={`${id}-error`} className="ds-field__error">
            {error}
          </p>
        ) : null}
        {help ? (
          <p id={`${id}-help`} className="ds-field__help">
            {help}
          </p>
        ) : null}
      </div>
    );
  },
);

export function AuthCheckbox({
  id,
  label,
  checked,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <input
        id={id}
        type="checkbox"
        className="size-4 accent-[var(--ds-accent)]"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <label htmlFor={id} className="text-sm text-ds-text">
        {label}
      </label>
    </div>
  );
}

type AuthPasswordFieldProps = Omit<AuthFieldProps, "type" | "endAdornment"> & {
  shown: boolean;
  onToggleShown: () => void;
};

/** Password input with a show/hide toggle. */
export const AuthPasswordField = React.forwardRef<
  HTMLInputElement,
  AuthPasswordFieldProps
>(function AuthPasswordField({ shown, onToggleShown, disabled, ...rest }, ref) {
  return (
    <AuthField
      ref={ref}
      type={shown ? "text" : "password"}
      disabled={disabled}
      endAdornment={
        <button
          type="button"
          className="ds-btn ds-btn--ghost ds-btn--sm px-2"
          aria-label={shown ? "Hide password" : "Show password"}
          onClick={onToggleShown}
          onMouseDown={(event) => event.preventDefault()}
          disabled={disabled}
        >
          {shown ? (
            <EyeOff strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Eye strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>
      }
      {...rest}
    />
  );
});
