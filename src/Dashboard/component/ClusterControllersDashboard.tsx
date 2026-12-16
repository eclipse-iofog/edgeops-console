import React from "react";
import { formatDistanceToNow } from "date-fns";
import {
  getControllerDisplayStatus,
  type ClusterController,
} from "@/lib/clusterControllerStatus";
import PlatformIcon from "@/components/ui/PlatformIcon";
import { DashboardStateMessage } from "./DashboardState";

interface ClusterControllersDashboardProps {
  controllers: ClusterController[];
}

const STATUS_STYLES = {
  active: {
    label: "Active",
    className: "bg-ds-success-bg text-ds-success border-ds-success/40",
  },
  standby: {
    label: "Standby",
    className: "bg-ds-brand/20 text-ds-link border-ds-focus/30",
  },
  stale: {
    label: "Stale",
    className: "bg-amber-500/20 text-ds-warning border-amber-500/30",
  },
} as const;

function formatHeartbeat(lastHeartbeat: string | null): string {
  if (!lastHeartbeat) {
    return "Never";
  }

  const date = new Date(lastHeartbeat);
  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }

  return formatDistanceToNow(date, { addSuffix: true });
}

const ClusterControllersDashboard: React.FC<ClusterControllersDashboardProps> = ({
  controllers,
}) => {
  const activeCount = controllers.filter((controller) => controller.isActive)
    .length;

  if (controllers.length === 0) {
    return (
      <div className="rounded-ds-lg border border-ds-border bg-ds-surface p-6 w-full h-full flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-ds-md border border-ds-border bg-ds-surface-raised">
            <PlatformIcon name="controller" size={24} />
            </div>
            <h2 className="text-xl font-semibold text-ds-text">
              Cluster Controllers
            </h2>
          </div>
        </div>
        <DashboardStateMessage
          icon="controller"
          kind="empty"
          title="No cluster controllers registered"
          detail="No Controller instances are registered in the cluster yet."
          heightClass="h-48"
        />
      </div>
    );
  }

  return (
    <div className="rounded-ds-lg border border-ds-border bg-ds-surface p-6 w-full h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-ds-md border border-ds-border bg-ds-surface-raised">
            <PlatformIcon name="controller" size={24} />
          </div>
          <h2 className="text-xl font-semibold text-ds-text">
            Cluster Controllers
          </h2>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-ds-text">
            {controllers.length}
          </div>
          <div className="text-sm text-ds-text-muted">
            {activeCount} active
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-ds-border/50 text-left text-ds-text-muted">
              <th className="py-3 pr-4 font-medium">Host</th>
              <th className="py-3 pr-4 font-medium">Status</th>
              <th className="py-3 font-medium">Last Heartbeat</th>
            </tr>
          </thead>
          <tbody>
            {controllers.map((controller) => {
              const status = getControllerDisplayStatus(controller);
              const statusStyle = STATUS_STYLES[status];

              return (
                <tr
                  key={controller.uuid}
                  className="border-b border-ds-border/30 last:border-b-0"
                >
                  <td className="py-3 pr-4 text-ds-text">
                    {controller.host || "—"}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyle.className}`}
                    >
                      {statusStyle.label}
                    </span>
                  </td>
                  <td className="py-3 text-ds-text-muted">
                    {formatHeartbeat(controller.lastHeartbeat)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ClusterControllersDashboard;
