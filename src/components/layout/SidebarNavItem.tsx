import { useRef } from "react";
import { NavLink } from "react-router-dom";
import type { ReactNode } from "react";

type SidebarNavItemProps = {
  to: string;
  icon?: ReactNode;
  end?: boolean;
  collapsed?: boolean;
  nested?: boolean;
  activePath?: string | null;
  onNavigate?: (path: string, options?: { pinned?: boolean }) => void;
  children: ReactNode;
};

// dds side nav: ds-text-muted links, ds-surface-raised on hover, the current
// page bold on ds-selected-bg, a 2px ds-focus ring.
export const sidebarLinkBase =
  "flex items-center gap-x-3 rounded-ds-sm px-3 py-[7px] text-sm leading-[22px] transition-colors w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-focus";
const linkActive = "bg-ds-selected-bg text-ds-text font-semibold";
export const sidebarLinkInactive =
  "text-ds-text-muted hover:bg-ds-surface-raised hover:text-ds-text";

const DOUBLE_CLICK_DELAY_MS = 250;

export default function SidebarNavItem({
  to,
  icon,
  end = false,
  collapsed = false,
  nested = false,
  activePath = null,
  onNavigate,
  children,
}: SidebarNavItemProps) {
  const clickTimerRef = useRef<number | null>(null);

  const isItemActive =
    activePath != null &&
    (end
      ? activePath === to
      : activePath === to || activePath.startsWith(`${to}/`));

  const handleNavigate = (pinned: boolean) => {
    onNavigate?.(to, { pinned });
  };

  return (
    <NavLink
      to={to}
      end={end}
      onClick={(event) => {
        event.preventDefault();

        if (clickTimerRef.current != null) {
          window.clearTimeout(clickTimerRef.current);
        }

        clickTimerRef.current = window.setTimeout(() => {
          clickTimerRef.current = null;
          handleNavigate(false);
        }, DOUBLE_CLICK_DELAY_MS);
      }}
      onDoubleClick={(event) => {
        event.preventDefault();

        if (clickTimerRef.current != null) {
          window.clearTimeout(clickTimerRef.current);
          clickTimerRef.current = null;
        }

        handleNavigate(true);
      }}
      title={collapsed ? String(children) : undefined}
      aria-current={isItemActive ? "page" : undefined}
      className={[
        sidebarLinkBase,
        nested && !collapsed ? "pl-8" : "",
        collapsed ? "justify-center px-2" : "",
        isItemActive ? linkActive : sidebarLinkInactive,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {icon ? (
        <span
          className={[
            "shrink-0 [&>svg]:size-5",
            isItemActive ? "text-ds-accent" : "text-ds-text-subtle",
          ].join(" ")}
        >
          {icon}
        </span>
      ) : null}
      {!collapsed ? <span className="truncate">{children}</span> : null}
    </NavLink>
  );
}
