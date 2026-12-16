import { useColorTheme } from "@/hooks/useColorTheme";
import React, { type FC, type ReactNode } from "react";
import {
  LOGO_ALT_TEXT,
  PRODUCT_NAME,
  loginLogomark,
} from "../config/distribution";

type AuthFrameProps = {
  /** Card width in px: 420 for the sign-in pages, 480 for the interaction steps. */
  maxWidth?: number;
  children: ReactNode;
};

/**
 * Page and card shared by the sign-in, interaction and password pages:
 * dds page ground, a bordered surface card, the flavour's mark and the
 * product name.
 */
const AuthFrame: FC<AuthFrameProps> = ({ maxWidth = 420, children }) => {
  const [colorTheme] = useColorTheme();
  return (
    <main className="min-h-screen flex items-center justify-center bg-ds-bg p-4">
      <div
        className="w-full rounded-ds-lg border border-ds-border bg-ds-surface p-8"
        style={{ maxWidth }}
      >
        <div className="mb-8 flex flex-col items-center gap-3">
          <img
            src={loginLogomark(colorTheme)}
            alt={LOGO_ALT_TEXT}
            className="h-10"
          />
          <p className="ds-label-sm">{PRODUCT_NAME}</p>
        </div>
        {children}
      </div>
    </main>
  );
};

export default AuthFrame;
