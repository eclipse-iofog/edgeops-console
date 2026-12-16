import React from "react";
import { useLocation } from "react-router-dom";
import { getAuthMode } from "@/auth";
import { isIamRoute } from "./iamRoutes";

export default function IamExternalBanner() {
  const { pathname } = useLocation();
  const authMode = getAuthMode();

  if (authMode !== "external" || !isIamRoute(pathname)) {
    return null;
  }

  return (
    <div
      role="status"
      className="mb-4 rounded-ds-md border border-ds-warning bg-ds-warning-bg px-4 py-3 text-sm text-ds-text"
    >
      Identity is managed by an external provider. User and group administration
      is not available in the viewer.
    </div>
  );
}
