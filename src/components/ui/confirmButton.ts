/**
 * Confirm button styles for the shared dialogs.
 *
 * Each class is written out in full so Tailwind generates it. Never build
 * these class names from parts: Tailwind only emits classes it finds as
 * complete strings in the source, and a missing background leaves the
 * on-brand text invisible on the dialog surface.
 */
export type ConfirmVariant = "primary" | "danger" | "warning" | "success";

export const CONFIRM_BUTTON_CLASSES: Record<ConfirmVariant, string> = {
  primary: "bg-ds-brand hover:bg-ds-brand-hover text-ds-text-on-brand",
  danger: "bg-ds-error hover:bg-ds-error/90 text-ds-text-on-brand",
  warning: "bg-ds-warning hover:bg-ds-warning/90 text-ds-text-on-brand",
  success: "bg-ds-success hover:bg-ds-success/90 text-ds-text-on-brand",
};

export const confirmButtonClass = (variant: ConfirmVariant = "danger") =>
  CONFIRM_BUTTON_CLASSES[variant];
