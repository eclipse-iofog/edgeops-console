import type { ReactNode } from "react";
import { sidebarLinkBase, sidebarLinkInactive } from "./SidebarNavItem";

type SidebarNavButtonProps = {
  icon?: ReactNode;
  collapsed?: boolean;
  onClick: () => void;
  children: ReactNode;
};

const buttonBase = `${sidebarLinkBase} ${sidebarLinkInactive}`;

export default function SidebarNavButton({
  icon,
  collapsed = false,
  onClick,
  children,
}: SidebarNavButtonProps) {
  return (
    <button
      type="button"
      title={collapsed ? String(children) : undefined}
      onClick={onClick}
      className={[buttonBase, collapsed ? "justify-center px-2" : ""]
        .filter(Boolean)
        .join(" ")}
    >
      {icon ? (
        <span className="shrink-0 text-ds-text-subtle [&>svg]:size-5">
          {icon}
        </span>
      ) : null}
      {!collapsed ? <span className="truncate">{children}</span> : null}
    </button>
  );
}
