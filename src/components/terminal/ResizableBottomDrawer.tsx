import React, { Fragment, useState, useRef, useEffect, useId } from "react";
import { Transition } from "@headlessui/react";
import {
  X as XMarkIcon,
  X as CloseIcon,
  Minus as MinimizeIcon,
  Square as MaximizeIcon,
  Monitor as TerminalIcon,
  FileText as CodeIcon,
  List as ListAltIcon,
} from "lucide-react";

import UnsavedChangesModal from "@/components/ui/UnsavedChangesModal";
import { setDrawerHeight } from "./drawerHeight";

type DrawerTab = {
  id: string;
  title: string;
  content: React.ReactNode;
  onClose?: () => void;
};

const APPLICATION_TEMPLATE_FORM_PREFIX = "Application Template Form:";
const MICROSERVICE_TEMPLATE_FORM_PREFIX = "Microservice Template Form:";

const getTemplateFormKind = (
  title?: string,
): "application" | "microservice" | null => {
  if (!title) {
    return null;
  }
  if (title.includes(APPLICATION_TEMPLATE_FORM_PREFIX)) {
    return "application";
  }
  if (title.includes(MICROSERVICE_TEMPLATE_FORM_PREFIX)) {
    return "microservice";
  }
  return null;
};

type ResizableBottomDrawerProps = {
  open: boolean;
  isEdit: boolean;
  onClose: () => void;
  onSave: () => void;
  title?: string;
  children: React.ReactNode;
  showUnsavedChangesModal?: boolean;
  unsavedModalTitle?: string;
  unsavedModalMessage?: string;
  unsavedModalCancelLabel?: string;
  unsavedModalConfirmLabel?: string;
  // Tab support
  tabs?: DrawerTab[];
  activeTabId?: string;
  onTabChange?: (tabId: string) => void;
  onTabClose?: (tabId: string) => void;
  // Custom action buttons
  customActions?: React.ReactNode;
  // Left offset to account for sidebar
  leftOffset?: number;
};

const ResizableBottomDrawer = ({
  open,
  isEdit,
  onClose,
  onSave,
  title,
  children,
  showUnsavedChangesModal = true,
  unsavedModalTitle = "Changes Not Saved",
  unsavedModalMessage = "Are you sure you want to exit? All unsaved changes will be lost.",
  unsavedModalCancelLabel = "Stay",
  unsavedModalConfirmLabel = "Exit Anyway",
  tabs,
  activeTabId,
  onTabChange,
  onTabClose,
  customActions,
  leftOffset = 0,
}: ResizableBottomDrawerProps) => {
  const [height, setHeight] = useState(300);
  const [lastHeight, setLastHeight] = useState(300);
  const [minimized, setMinimized] = useState(false);
  const isResizing = useRef(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Publish this drawer's height so the page above shrinks; always clear it
  // on close and on unmount (parents unmount the drawer with its last tab).
  const drawerId = useId();
  useEffect(() => {
    setDrawerHeight(drawerId, open ? height : null);
  }, [drawerId, open, height]);
  useEffect(() => () => setDrawerHeight(drawerId, null), [drawerId]);

  const startResizing = () => {
    if (!minimized) isResizing.current = true;
  };

  const stopResizing = () => {
    isResizing.current = false;
  };

  const resize = (e: MouseEvent) => {
    if (isResizing.current) {
      const newHeight = window.innerHeight - e.clientY;
      const clamped = Math.min(
        Math.max(newHeight, 200),
        window.innerHeight - 100,
      );
      setHeight(clamped);
      setLastHeight(clamped);
    }
  };

  useEffect(() => {
    window.addEventListener("mousemove", resize);
    window.addEventListener("mouseup", stopResizing);
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, []);

  const handleCloseClick = () => {
    if (isEdit && showUnsavedChangesModal) {
      setShowConfirmModal(true);
    } else {
      onClose();
    }
  };

  const handleConfirmClose = () => {
    setShowConfirmModal(false);
    onClose();
  };

  const toggleMinimize = () => {
    if (minimized) {
      setHeight(lastHeight);
      setMinimized(false);
    } else {
      setLastHeight(height);
      setHeight(40);
      setMinimized(true);
    }
  };

  return (
    <>
      <Transition show={open} as={Fragment}>
        <div
          className="fixed inset-0 z-50 pointer-events-none"
          style={{ backgroundColor: "transparent" }}
        >
          <Transition.Child
            as={Fragment}
            enter="transform transition ease-in-out duration-300"
            enterFrom="translate-y-full"
            enterTo="translate-y-0"
            leave="transform transition ease-in-out duration-200"
            leaveFrom="translate-y-0"
            leaveTo="translate-y-full"
          >
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: leftOffset > 0 ? `${leftOffset}px` : "0px",
                width: leftOffset > 0 ? `calc(100% - ${leftOffset}px)` : "100%",
                height: height,
                backgroundColor: "var(--ds-surface)",
                zIndex: 51,
                pointerEvents: "auto",
              }}
            >
              <div
                className="text-ds-text flex flex-col h-full"
                style={{
                  height: "100%",
                  width: "100%",
                  borderLeft: leftOffset > 0 ? "1px solid var(--ds-border)" : "none",
                  borderTop: "1px solid var(--ds-border-strong)",
                  backgroundColor: "var(--ds-surface)",
                }}
              >
                {!minimized && (
                  <div
                    className="group flex h-3 w-full shrink-0 cursor-row-resize items-center justify-center bg-ds-bg-subtle"
                    onMouseDown={startResizing}
                    role="separator"
                    aria-orientation="horizontal"
                    aria-label="Resize panel"
                  >
                    <span
                      className="h-1 w-10 rounded-full bg-ds-border-strong group-hover:bg-ds-accent"
                      aria-hidden="true"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between border-b border-ds-border">
                  <div className="flex-1 min-w-0 overflow-hidden">
                    {tabs && tabs.length > 0 ? (
                      <div
                        className="flex items-center overflow-x-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800"
                        style={{ scrollbarWidth: "thin" }}
                      >
                        <div className="flex items-center space-x-1 px-4 py-2">
                          {tabs.map((tab) => (
                            <div
                              key={tab.id}
                              className={`flex items-center px-4 py-2 rounded-t-md cursor-pointer transition-colors flex-shrink-0 ${
                                activeTabId === tab.id
                                  ? "bg-ds-surface-raised text-ds-text border-b-2 border-ds-accent"
                                  : "bg-ds-surface text-ds-text-muted hover:bg-ds-surface-raised"
                              }`}
                              onClick={() => onTabChange?.(tab.id)}
                            >
                              {tab.title.includes("Shell:") ? (
                                <TerminalIcon
                                  className="mr-2 text-ds-warning flex-shrink-0"
                                  fontSize="small"
                                />
                              ) : tab.title.includes("YAML:") ? (
                                <CodeIcon
                                  className="mr-2 text-ds-link flex-shrink-0"
                                  fontSize="small"
                                />
                              ) : tab.title.includes("Logs:") ? (
                                <ListAltIcon
                                  className="mr-2 text-ds-success flex-shrink-0"
                                  fontSize="small"
                                />
                              ) : null}
                              <span className="text-sm font-medium whitespace-nowrap">
                                {tab.title}
                              </span>
                              {onTabClose && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onTabClose(tab.id);
                                  }}
                                  className="ml-2 text-ds-text-muted hover:text-ds-text rounded p-0.5 flex-shrink-0"
                                >
                                  <CloseIcon size={18} />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <h2 className="text-lg font-medium truncate px-4 py-2">
                        {title || "Details"}
                      </h2>
                    )}
                  </div>
                  <div className="flex gap-2 items-center px-4 py-2 flex-shrink-0 border-l border-ds-border bg-ds-surface">
                    {customActions && (
                      <div className="flex gap-2 items-center mr-2">
                        {customActions}
                      </div>
                    )}

                    <button
                      onClick={toggleMinimize}
                      className="flex items-center justify-center text-ds-text-muted hover:text-ds-text hover:bg-ds-surface-raised rounded p-1 w-6 h-6"
                    >
                      {minimized ? (
                        <MaximizeIcon size={18} />
                      ) : (
                        <MinimizeIcon size={18} />
                      )}
                    </button>

                    <button
                      onClick={handleCloseClick}
                      className="text-ds-text-muted hover:text-ds-text hover:bg-ds-surface-raised rounded p-1"
                    >
                      <XMarkIcon size={18} />
                    </button>
                  </div>
                </div>

                {/* Resource Information Bar */}
                {tabs && tabs.length > 0 && activeTabId && !minimized && (
                  <div className="px-4 py-2 bg-ds-surface border-b border-ds-border">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-ds-text-muted">
                          {(() => {
                            const activeTab = tabs.find(
                              (tab) => tab.id === activeTabId,
                            );
                            if (!activeTab) return "";
                            if (activeTab.title?.includes("Shell:")) {
                              const shellTarget = activeTab.title.replace(
                                /^.*Shell:\s*/,
                                "",
                              );
                              return `Shell into ${shellTarget}`;
                            } else if (
                              getTemplateFormKind(activeTab.title) ===
                              "application"
                            ) {
                              return `Deploying Application from ${activeTab.title.replace(`${APPLICATION_TEMPLATE_FORM_PREFIX} `, "")} Template`;
                            } else if (
                              getTemplateFormKind(activeTab.title) ===
                              "microservice"
                            ) {
                              return `Deploying Microservice from ${activeTab.title.replace(`${MICROSERVICE_TEMPLATE_FORM_PREFIX} `, "")} Template`;
                            } else if (activeTab.title?.includes("YAML:")) {
                              return `Editing ${activeTab.title.replace("YAML: ", "")} YAML`;
                            } else if (activeTab.title?.includes("Logs:")) {
                              const logTarget = activeTab.title.replace(
                                /^.*Logs:\s*/,
                                "",
                              );
                              return `Viewing logs for ${logTarget}`;
                            }
                            return "";
                          })()}
                        </span>
                      </div>
                      {tabs
                        .find((tab) => tab.id === activeTabId)
                        ?.title?.includes("YAML:") &&
                        isEdit && (
                          <button
                            onClick={onSave}
                            className="ds-btn ds-btn--primary ds-btn--sm"
                          >
                            Save Changes
                          </button>
                        )}
                      {getTemplateFormKind(
                        tabs.find((tab) => tab.id === activeTabId)?.title,
                      ) &&
                        isEdit && (
                          <button
                            onClick={onSave}
                            className="text-ds-text-on-brand bg-ds-success hover:bg-ds-success/90 rounded px-3 py-1 text-sm font-medium transition-colors"
                          >
                            Deploy
                          </button>
                        )}
                    </div>
                  </div>
                )}

                <div
                  className={`${minimized ? "h-10 overflow-hidden" : "flex-1 overflow-hidden"}`}
                >
                  {tabs && tabs.length > 0 ? (
                    <div className="h-full w-full relative">
                      {tabs.map((tab) => (
                        <div
                          key={tab.id}
                          className={`absolute inset-0 h-full w-full ${
                            tab.id === activeTabId ? "visible" : "invisible"
                          }`}
                        >
                          {tab.content}
                        </div>
                      ))}
                    </div>
                  ) : (
                    children
                  )}
                </div>
              </div>
            </div>
          </Transition.Child>
        </div>
      </Transition>

      {showUnsavedChangesModal && (
        <UnsavedChangesModal
          open={showConfirmModal}
          onCancel={() => setShowConfirmModal(false)}
          onConfirm={handleConfirmClose}
          title={unsavedModalTitle}
          message={unsavedModalMessage}
          cancelLabel={unsavedModalCancelLabel}
          confirmLabel={unsavedModalConfirmLabel}
        />
      )}
    </>
  );
};

export default ResizableBottomDrawer;
