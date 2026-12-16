import React from "react";
import { useController } from "@/app/providers";

export default function ControllerUnreachableBanner() {
  const { isControllerHealthy } = useController();

  if (isControllerHealthy) {
    return null;
  }

  return (
    <div
      role="alert"
      className="mb-4 rounded-ds-md border border-ds-error bg-ds-error-bg px-4 py-3 text-sm text-ds-text"
    >
      The Controller is unreachable. Data refresh is paused until the connection
      is back.
    </div>
  );
}
