import React, { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

export type TopologyClusterNodeData = {
  jsDomain: string | null;
  dimmed: boolean;
};

function TopologyClusterNodeComponent({ data }: NodeProps) {
  const cluster = data as TopologyClusterNodeData;

  return (
    <div
      className={[
        "relative h-full w-full rounded-2xl border border-ds-info/50 bg-ds-info-bg/40",
        cluster.dimmed ? "opacity-20" : "opacity-100",
      ].join(" ")}
      style={{ pointerEvents: "none" }}
    >
      <div className="absolute left-3 right-3 top-2 truncate text-[11px] font-semibold tracking-wide text-ds-text">
        <span className="mr-2 text-[10px] uppercase tracking-wider text-ds-text-muted">
          Cluster
        </span>
        {cluster.jsDomain ? `JetStream Domain: ${cluster.jsDomain}` : null}
      </div>
      <Handle
        type="target"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-0 !bg-ds-info !opacity-0"
      />
    </div>
  );
}

export default memo(TopologyClusterNodeComponent);
