import { X } from "lucide-react";

import { useWorkbench } from "./useWorkbench";
import PlatformIcon from "@/components/ui/PlatformIcon";
import { routeIcon } from "@/config/routeIcons";

export default function WorkbenchTabBar() {
  const { tabs, activeTabId, previewTabId, focusTab, closeTab } =
    useWorkbench();

  if (tabs.length === 0) {
    return null;
  }

  return (
    <div
      className="mb-4 border-b border-ds-border"
      role="tablist"
      aria-label="Workbench tabs"
    >
      <div
        className="flex items-center overflow-x-auto"
        style={{ scrollbarWidth: "thin" }}
      >
        <div className="flex items-center gap-1 pb-0">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            const isPreview = !tab.pinned && tab.id === previewTabId;

            return (
              <div
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                className={[
                  "group flex max-w-[220px] items-center gap-2 rounded-t-ds-sm border-b-2 px-3 py-2 text-sm transition-colors flex-shrink-0 cursor-pointer",
                  isActive
                    ? "border-ds-accent bg-ds-surface text-ds-text"
                    : "border-transparent text-ds-text-muted hover:bg-ds-surface hover:text-ds-text",
                ].join(" ")}
                onClick={() => focusTab(tab.id)}
              >
                {routeIcon(tab.path) ? (
                  <PlatformIcon name={routeIcon(tab.path)!} size={16} />
                ) : null}
                <span
                  className={[
                    "truncate",
                    isPreview ? "italic" : "font-medium",
                  ].join(" ")}
                  title={
                    isPreview
                      ? "Preview tab: it closes first when the tab limit is reached."
                      : undefined
                  }
                >
                  {tab.title}
                </span>
                <button
                  type="button"
                  aria-label={`Close ${tab.title}`}
                  className={[
                    "rounded-ds-sm p-0.5 text-ds-text-subtle transition-colors hover:bg-ds-surface-raised hover:text-ds-text focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ds-focus",
                    isActive
                      ? "opacity-100"
                      : "opacity-0 group-hover:opacity-100",
                  ].join(" ")}
                  onClick={(event) => {
                    event.stopPropagation();
                    closeTab(tab.id);
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
