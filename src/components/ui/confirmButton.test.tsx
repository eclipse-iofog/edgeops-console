import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import UnsavedChangesModal from "./UnsavedChangesModal";
import CustomActionModal from "./CustomActionModal";
import { CONFIRM_BUTTON_CLASSES, type ConfirmVariant } from "./confirmButton";

const variants = Object.keys(CONFIRM_BUTTON_CLASSES) as ConfirmVariant[];

describe("confirm button variants", () => {
  it("give every variant a design-system background and on-brand text", () => {
    for (const variant of variants) {
      const classes = CONFIRM_BUTTON_CLASSES[variant].split(" ");
      expect(classes.some((c) => /^bg-ds-[a-z-]+$/.test(c))).toBe(true);
      expect(classes).toContain("text-ds-text-on-brand");
    }
  });

  it.each(variants)("UnsavedChangesModal applies the %s classes", (variant) => {
    render(
      <UnsavedChangesModal
        open
        onConfirm={() => {}}
        onCancel={() => {}}
        confirmLabel="Go"
        confirmVariant={variant}
      />,
    );
    const button = screen.getByRole("button", { name: "Go" });
    for (const c of CONFIRM_BUTTON_CLASSES[variant].split(" ")) {
      expect(button.className).toContain(c);
    }
  });

  it.each(variants)("CustomActionModal applies the %s classes", (variant) => {
    render(
      <CustomActionModal
        open
        onConfirm={() => {}}
        onCancel={() => {}}
        confirmLabel="Go"
        confirmVariant={variant}
      />,
    );
    const button = screen.getByRole("button", { name: "Go" });
    for (const c of CONFIRM_BUTTON_CLASSES[variant].split(" ")) {
      expect(button.className).toContain(c);
    }
  });

  it("default to the danger variant", () => {
    render(
      <UnsavedChangesModal
        open
        onConfirm={() => {}}
        onCancel={() => {}}
        confirmLabel="Go"
      />,
    );
    expect(screen.getByRole("button", { name: "Go" }).className).toContain(
      CONFIRM_BUTTON_CLASSES.danger,
    );
  });
});
