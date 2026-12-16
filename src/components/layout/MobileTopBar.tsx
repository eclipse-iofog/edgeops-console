import { useColorTheme } from "@/hooks/useColorTheme";
import { Menu as MenuIcon } from "lucide-react";

import {
  LOGO_ALT_TEXT,
  PRODUCT_NAME,
  sidebarLogomark,
} from "@/config/distribution";

type MobileTopBarProps = {
  isMenuOpen: boolean;
  onOpenMenu: () => void;
};

/** Phone-width header: opens the sidebar as a drawer. */
export default function MobileTopBar({
  isMenuOpen,
  onOpenMenu,
}: MobileTopBarProps) {
  const [colorTheme] = useColorTheme();
  return (
    <header className="-mx-3 mb-3 flex h-14 shrink-0 items-center gap-2 border-b border-ds-border bg-ds-bg-subtle px-3">
      <button
        type="button"
        className="ds-btn ds-btn--ghost ds-btn--sm"
        aria-label="Open menu"
        aria-expanded={isMenuOpen}
        aria-controls="app-sidebar-drawer"
        onClick={onOpenMenu}
      >
        <MenuIcon size={20} strokeWidth={1.5} />
      </button>
      <img
        src={sidebarLogomark(colorTheme)}
        className="size-6 shrink-0"
        alt={LOGO_ALT_TEXT}
      />
      <span className="truncate text-sm font-semibold tracking-tight text-ds-text">
        {PRODUCT_NAME}
      </span>
    </header>
  );
}
