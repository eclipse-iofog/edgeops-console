import React from "react";
import { NavLink } from "react-router-dom";
import {
  LogOut as ExitToAppIcon,
  LayoutDashboard as DashboardIcon,
  ChevronLeft as ChevronLeftSharp,
  ChevronRight as ChevronRightSharp,
  Calendar as EventIcon,
  SlidersHorizontal as TuneIcon,
  UserCircle as UserCircleIcon,
  X as CloseIcon,
  Sun as SunIcon,
  Moon as MoonIcon,
} from "lucide-react";

import { getApiV3BaseUrl } from "@/auth/api";
import {
  COPYRIGHT_HOLDER,
  COPYRIGHT_URL,
  DOCS_URL,
  GITHUB_URL,
  LICENSE_URL,
  LOGO_ALT_TEXT,
  PRODUCT_NAME,
  sidebarLogomark,
} from "@/config/distribution";
import {
  getRouteTitle,
  getSidebarGroupPaths,
  SIDEBAR_ACCOUNT_STANDALONE_PATH,
  SIDEBAR_BOTTOM_PATHS,
  SIDEBAR_NAV_GROUPS,
  SIDEBAR_TOP_PATHS,
  type SidebarNavGroupDef,
} from "@/config/navigation";
import { useWorkbench } from "@/app/providers";
import { buildResourceSearch } from "@/components/ui/ResourceLink";
import SidebarNavButton from "./SidebarNavButton";
import { useColorTheme } from "@/hooks/useColorTheme";
import PlatformIcon from "@/components/ui/PlatformIcon";
import { GROUP_ICONS } from "@/config/routeIcons";
import SidebarNavGroup from "./SidebarNavGroup";
import SidebarNavItem from "./SidebarNavItem";
import {
  SIDEBAR_WIDTH_COLLAPSED,
  SIDEBAR_WIDTH_EXPANDED,
} from "./sidebarConstants";

type AppSidebarProps = {
  sidebarRef: React.RefObject<HTMLDivElement | null>;
  collapsed: boolean;
  isPinned: boolean;
  isNatsEnabled: boolean;
  isEmbeddedAuth: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onTogglePin: () => void;
  onLogout: () => void | Promise<void>;
  onReturnHome: () => void;
  controllerVersion?: string;
  consoleVersion?: string;
  accessToken?: string;
  /** "rail" sits beside the content; "drawer" is the phone overlay. */
  variant?: "rail" | "drawer";
  onClose?: () => void;
};

const SIDEBAR_GROUP_ICONS: Record<SidebarNavGroupDef["id"], React.ReactNode> =
  Object.fromEntries(
    Object.entries(GROUP_ICONS).map(([id, name]) => [
      id,
      <PlatformIcon key={id} name={name} size={24} />,
    ]),
  ) as Record<SidebarNavGroupDef["id"], React.ReactNode>;

const SIDEBAR_STANDALONE_ICONS: Partial<Record<string, React.ReactNode>> = {
  "/dashboard": <DashboardIcon size={20} strokeWidth={1.5} />,
  "/events": <EventIcon size={20} strokeWidth={1.5} />,
  "/config/pollingSettings": <TuneIcon size={20} strokeWidth={1.5} />,
  [SIDEBAR_ACCOUNT_STANDALONE_PATH]: (
    <UserCircleIcon size={20} strokeWidth={1.5} />
  ),
};

/** Shows a version as "v1.2.3", whether or not the source already has the "v". */
export function formatVersion(version: string): string {
  return `v${version.trim().replace(/^v/i, "")}`;
}

const footerLinkClass =
  "text-ds-text-muted underline underline-offset-2 hover:text-ds-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-focus";

function shouldRenderSidebarGroup(
  group: SidebarNavGroupDef,
  isNatsEnabled: boolean,
  isEmbeddedAuth: boolean,
): boolean {
  if (group.requiresNats && !isNatsEnabled) {
    return false;
  }
  if (group.requiresEmbeddedAuth && !isEmbeddedAuth) {
    return false;
  }
  return true;
}

export default function AppSidebar({
  sidebarRef,
  collapsed,
  isPinned,
  isNatsEnabled,
  isEmbeddedAuth,
  onMouseEnter,
  onMouseLeave,
  onTogglePin,
  onLogout,
  onReturnHome,
  controllerVersion,
  consoleVersion,
  accessToken,
  variant = "rail",
  onClose,
}: AppSidebarProps) {
  const isDrawer = variant === "drawer";
  const { openTab, getActiveTab } = useWorkbench();
  const activePath = getActiveTab()?.path ?? null;
  const [colorTheme, setColorTheme] = useColorTheme();
  const nextTheme = colorTheme === "dark" ? "light" : "dark";

  const handleNavigate = (path: string, options?: { pinned?: boolean }) => {
    openTab({
      path,
      title: getRouteTitle(path),
      pinned: options?.pinned,
    });
    onClose?.();
  };

  const handleOpenApi = () => {
    openTab({
      path: "/api",
      search: buildResourceSearch(undefined, {
        authToken: accessToken,
        baseUrl: getApiV3BaseUrl(),
      }),
      title: getRouteTitle("/api"),
      pinned: true,
    });
    onClose?.();
  };

  return (
    <aside
      ref={isDrawer ? undefined : (sidebarRef as React.Ref<HTMLElement>)}
      id={isDrawer ? "app-sidebar-drawer" : undefined}
      aria-label={isDrawer ? "Menu" : undefined}
      style={{
        width: collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED,
      }}
      className={[
        "h-screen shrink-0 flex flex-col overflow-hidden bg-ds-bg-subtle border-r border-ds-border",
        isDrawer
          ? "fixed inset-y-0 left-0 z-50 max-w-[85vw] shadow-[var(--ds-shadow-overlay)]"
          : "transition-[width] duration-200 ease-in-out",
      ].join(" ")}
      onMouseEnter={isDrawer ? undefined : onMouseEnter}
      onMouseLeave={isDrawer ? undefined : onMouseLeave}
    >
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-5">
        <NavLink
          to="/dashboard"
          aria-label={`${PRODUCT_NAME} home`}
          className={[
            "flex items-center gap-2 rounded-ds-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-focus",
            collapsed ? "mx-auto" : "",
          ].join(" ")}
          onClick={(event) => {
            event.preventDefault();
            onReturnHome();
            handleNavigate("/dashboard");
          }}
        >
          <img
            src={sidebarLogomark(colorTheme)}
            className="size-6 shrink-0"
            alt={LOGO_ALT_TEXT}
          />
          {!collapsed ? (
            <span className="truncate text-sm font-semibold tracking-tight text-ds-text">
              {PRODUCT_NAME}
            </span>
          ) : null}
        </NavLink>
        {isDrawer ? (
          <button
            type="button"
            className="ds-btn ds-btn--ghost ds-btn--sm"
            aria-label="Close menu"
            onClick={onClose}
          >
            <CloseIcon size={20} strokeWidth={1.5} />
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Main navigation"
        className="sidebar-nav-scroll flex-1 overflow-y-auto overflow-x-hidden border-t border-ds-border px-3 py-3"
      >
        <div className="flex flex-col gap-0.5">
          {SIDEBAR_TOP_PATHS.map((path) => (
            <SidebarNavItem
              key={path}
              to={path}
              icon={SIDEBAR_STANDALONE_ICONS[path]}
              end={path === "/dashboard"}
              collapsed={collapsed}
              activePath={activePath}
              onNavigate={handleNavigate}
            >
              {getRouteTitle(path)}
            </SidebarNavItem>
          ))}

          {SIDEBAR_NAV_GROUPS.filter((group) =>
            shouldRenderSidebarGroup(group, isNatsEnabled, isEmbeddedAuth),
          ).map((group) => (
            <SidebarNavGroup
              key={group.id}
              label={group.label}
              icon={SIDEBAR_GROUP_ICONS[group.id]}
              collapsed={collapsed}
              paths={getSidebarGroupPaths(group)}
            >
              {group.childPaths.map((path) => (
                <SidebarNavItem
                  key={path}
                  to={path}
                  collapsed={collapsed}
                  activePath={activePath}
                  onNavigate={handleNavigate}
                >
                  {getRouteTitle(path)}
                </SidebarNavItem>
              ))}
            </SidebarNavGroup>
          ))}

          {!isEmbeddedAuth ? (
            <SidebarNavItem
              to={SIDEBAR_ACCOUNT_STANDALONE_PATH}
              icon={SIDEBAR_STANDALONE_ICONS[SIDEBAR_ACCOUNT_STANDALONE_PATH]}
              collapsed={collapsed}
              activePath={activePath}
              onNavigate={handleNavigate}
            >
              {getRouteTitle(SIDEBAR_ACCOUNT_STANDALONE_PATH)}
            </SidebarNavItem>
          ) : null}

          {SIDEBAR_BOTTOM_PATHS.map((path) => (
            <SidebarNavItem
              key={path}
              to={path}
              icon={SIDEBAR_STANDALONE_ICONS[path]}
              collapsed={collapsed}
              activePath={activePath}
              onNavigate={handleNavigate}
            >
              {getRouteTitle(path)}
            </SidebarNavItem>
          ))}

          <SidebarNavButton
            icon={
              nextTheme === "light" ? (
                <SunIcon size={20} strokeWidth={1.5} />
              ) : (
                <MoonIcon size={20} strokeWidth={1.5} />
              )
            }
            collapsed={collapsed}
            onClick={() => setColorTheme(nextTheme)}
          >
            {nextTheme === "light" ? "Light theme" : "Dark theme"}
          </SidebarNavButton>

          <SidebarNavButton
            icon={<ExitToAppIcon size={20} strokeWidth={1.5} />}
            collapsed={collapsed}
            onClick={() => {
              void onLogout();
            }}
          >
            Sign out
          </SidebarNavButton>
        </div>
      </nav>

      <div className="flex flex-col gap-3 border-t border-ds-border px-3 py-4">
        {isDrawer ? null : (
          <button
            type="button"
            className="ds-btn ds-btn--secondary ds-btn--sm w-full"
            aria-pressed={isPinned}
            title={
              collapsed
                ? isPinned
                  ? "Unpin sidebar"
                  : "Pin sidebar"
                : undefined
            }
            onClick={onTogglePin}
          >
            {!collapsed ? (
              <span>{isPinned ? "Unpin sidebar" : "Pin sidebar"}</span>
            ) : null}
            {isPinned ? (
              <ChevronLeftSharp size={16} strokeWidth={1.5} />
            ) : (
              <ChevronRightSharp size={16} strokeWidth={1.5} />
            )}
          </button>
        )}

        {!collapsed ? (
          <>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs">
              <a
                className={footerLinkClass}
                href={DOCS_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Docs
              </a>
              <a
                className={footerLinkClass}
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
              <button
                type="button"
                className={footerLinkClass}
                onClick={handleOpenApi}
              >
                API
              </button>
              <a
                className={footerLinkClass}
                href={LICENSE_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                License
              </a>
            </div>

            <div className="text-center font-mono text-xs leading-5 text-ds-text-subtle">
              {controllerVersion ? (
                <p>Controller {formatVersion(controllerVersion)}</p>
              ) : null}
              {consoleVersion ? (
                <p>
                  {PRODUCT_NAME} {formatVersion(consoleVersion)}
                </p>
              ) : null}
            </div>
          </>
        ) : null}
        <a
          className="text-center text-xs text-ds-text-subtle hover:text-ds-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-focus"
          href={COPYRIGHT_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          © {new Date().getFullYear()} {COPYRIGHT_HOLDER}
        </a>
      </div>
    </aside>
  );
}
