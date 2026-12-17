import React, { useState, useEffect, Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import {
  X as CloseOutlinedIcon,
  ArrowUpCircle,
  ArrowDownCircle,
} from "lucide-react";
import {
  CRITICAL_AGENT_VERSION_WARNING,
  VersionCommand,
  VersionCommandConfig,
} from "@/lib/agentCritical";

type VersionCommandModalProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: (config: VersionCommandConfig) => void;
  nodeName?: string;
  currentVersion?: string;
  isReadyToUpgrade?: boolean;
  isReadyToRollback?: boolean;
  isCriticalAgent?: boolean;
};

const VersionCommandModal: React.FC<VersionCommandModalProps> = ({
  open,
  onClose,
  onConfirm,
  nodeName = "Node",
  currentVersion,
  isReadyToUpgrade = false,
  isReadyToRollback = false,
  isCriticalAgent = false,
}) => {
  const [versionCommand, setVersionCommand] =
    useState<VersionCommand>("upgrade");
  const [semver, setSemver] = useState("");

  const canSubmit =
    versionCommand === "upgrade" ? isReadyToUpgrade : isReadyToRollback;

  useEffect(() => {
    if (open) {
      setSemver("");
      if (isReadyToUpgrade) {
        setVersionCommand("upgrade");
      } else if (isReadyToRollback) {
        setVersionCommand("rollback");
      } else {
        setVersionCommand("upgrade");
      }
    }
  }, [open, isReadyToUpgrade, isReadyToRollback]);

  const handleConfirm = () => {
    if (!canSubmit) return;

    const config: VersionCommandConfig = {
      versionCommand,
      ...(semver.trim() ? { semver: semver.trim() } : {}),
    };
    onConfirm(config);
  };

  return (
    <Transition show={open} as={Fragment}>
      <Dialog as="div" className="relative z-[110]" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-[var(--console-scrim)] z-[110]" />
        </Transition.Child>

        <div className="fixed inset-0 flex items-center justify-center p-4 z-[110]">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="scale-95 opacity-0"
            enterTo="scale-100 opacity-100"
            leave="ease-in duration-200"
            leaveFrom="scale-100 opacity-100"
            leaveTo="scale-95 opacity-0"
          >
            <Dialog.Panel className="w-full max-w-md rounded bg-ds-surface-raised text-ds-text shadow-xl p-6 relative">
              <div className="flex justify-between items-start mb-4">
                <Dialog.Title className="text-xl font-semibold">
                  Version Change
                </Dialog.Title>
                <button
                  onClick={onClose}
                  type="button"
                  aria-label="Close"
                  className="text-ds-text-subtle hover:text-ds-text transition"
                >
                  <CloseOutlinedIcon size={20} />
                </button>
              </div>

              <div className="mb-4 text-sm text-ds-text-subtle">
                Edgelet: <strong>{nodeName}</strong>
                {currentVersion ? (
                  <>
                    {" "}
                    · Current version: <strong>{currentVersion}</strong>
                  </>
                ) : null}
              </div>

              {isCriticalAgent && (
                <div className="mb-4 rounded border border-ds-warning bg-ds-warning-bg px-3 py-2 text-sm font-semibold text-ds-text">
                  {CRITICAL_AGENT_VERSION_WARNING}
                </div>
              )}

              {!isReadyToUpgrade && !isReadyToRollback && (
                <div className="mb-4 rounded border border-ds-border-input bg-ds-surface-raised px-3 py-2 text-sm text-ds-text">
                  This agent is not ready to upgrade or rollback. Check the
                  readiness flags on the Edgelet details panel.
                </div>
              )}

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Command
                  </label>
                  <div className="space-y-2">
                    <label
                      className={`flex items-center gap-2 ${
                        !isReadyToUpgrade ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="versionCommand"
                        value="upgrade"
                        checked={versionCommand === "upgrade"}
                        onChange={() => setVersionCommand("upgrade")}
                        disabled={!isReadyToUpgrade}
                        className="mr-1"
                      />
                      <ArrowUpCircle size={18} className="text-ds-link" />
                      <span className="text-sm">Upgrade</span>
                      {!isReadyToUpgrade && (
                        <span className="text-xs text-ds-text-subtle">
                          (not ready)
                        </span>
                      )}
                    </label>
                    <label
                      className={`flex items-center gap-2 ${
                        !isReadyToRollback ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="versionCommand"
                        value="rollback"
                        checked={versionCommand === "rollback"}
                        onChange={() => setVersionCommand("rollback")}
                        disabled={!isReadyToRollback}
                        className="mr-1"
                      />
                      <ArrowDownCircle size={18} className="text-ds-warning" />
                      <span className="text-sm">Rollback</span>
                      {!isReadyToRollback && (
                        <span className="text-xs text-ds-text-subtle">
                          (not ready)
                        </span>
                      )}
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Target version (optional)
                  </label>
                  <input
                    type="text"
                    value={semver}
                    onChange={(e) => setSemver(e.target.value)}
                    placeholder="e.g. v1.0.0"
                    className="w-full px-3 py-2 border border-ds-border-input rounded"
                  />
                  <p className="text-ds-text-subtle text-xs mt-1">
                    Leave empty to let the controller choose the target version.
                  </p>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  onClick={onClose}
                  type="button"
                  aria-label="Close"
                  className="px-4 py-2 border border-ds-border-strong bg-transparent text-ds-text hover:bg-ds-surface-raised rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={!canSubmit}
                  className={`px-4 py-2 rounded ${
                    canSubmit
                      ? versionCommand === "upgrade"
                        ? "bg-ds-brand hover:bg-ds-brand/90 text-ds-text-on-brand"
                        : "bg-ds-warning hover:bg-ds-warning/90 text-ds-text-on-brand"
                      : "bg-ds-bg-subtle border border-ds-border text-ds-text-subtle cursor-not-allowed"
                  }`}
                >
                  Continue
                </button>
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition>
  );
};

export default VersionCommandModal;
