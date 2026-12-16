import React, { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

import type { TopologyLayer, TopologyNodeBase } from "@/lib/networkTopology/types";
import { DEFAULT_ROUTER_ID } from "@/lib/networkTopology/constants";
import type { SemanticZoomLevel } from "@/lib/networkTopology/semanticZoom";

import {
  TopologyNodeIcon,
  getDefaultHubBadgeLabel,
  getDefaultHubPrimaryLabel,
  isDefaultHubNode,
} from "./topologyNodeIcon";
import { formatStatusLabel } from "@/lib/formatting/statusLabel";

export type TopologyFlowNodeData = {
  node: TopologyNodeBase;
  layer: TopologyLayer;
  selected: boolean;
  dimmed: boolean;
  highlighted: boolean;
  hovered: boolean;
  searchMatch: boolean;
  zoomLevel: SemanticZoomLevel;
  agentStatus?: string | null;
};

function roleBadgeClass(role: string, layer: TopologyLayer): string {
  if (layer === "router") {
    if (role === "default") return "bg-ds-accent/15 text-ds-accent-strong";
    if (role === "interior") return "bg-ds-warning-bg text-ds-warning";
    return "bg-ds-info-bg text-ds-info";
  }
  if (role === "hub") return "bg-ds-info-bg text-ds-info";
  if (role === "server") return "bg-ds-surface-raised text-ds-text-muted";
  return "bg-ds-success-bg text-ds-success";
}

function healthDotClass(status?: string | null): string {
  if (status === "RUNNING") {
    return "bg-ds-success";
  }
  if (status) {
    return "bg-ds-warning";
  }
  return "bg-ds-text-subtle";
}

function TopologyMeshNodeComponent({ data }: NodeProps) {
  const {
    node,
    layer,
    selected,
    dimmed,
    highlighted,
    hovered,
    searchMatch,
    zoomLevel,
    agentStatus,
  } = data as TopologyFlowNodeData;
  const isHub = isDefaultHubNode(node);
  const title = isHub ? getDefaultHubPrimaryLabel(node) : node.displayName;
  const badgeLabel = isHub ? getDefaultHubBadgeLabel(node) : node.role;
  const uppercaseBadge = node.id !== DEFAULT_ROUTER_ID;
  const showHealth = Boolean(node.iofogUuid);
  const isOverview = zoomLevel === "overview";
  const isDetail = zoomLevel === "detail";

  return (
    <div
      className={[
        "relative rounded-xl border shadow-lg transition-all duration-200",
        isOverview
          ? "min-w-[72px] max-w-[100px] px-2 py-1"
          : "min-w-[140px] max-w-[180px] px-3 py-2",
        isHub
          ? "border-ds-accent/60 bg-ds-surface-raised"
          : "border-ds-border-strong bg-ds-surface",
        selected ? "ring-2 ring-ds-focus scale-105" : "",
        searchMatch ? "ring-2 ring-ds-warning" : "",
        (highlighted || hovered) && !searchMatch ? "ring-2 ring-ds-accent/60" : "",
        dimmed ? "opacity-15" : "opacity-100",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Handle type="target" position={Position.Bottom} className="!bg-ds-accent !w-2 !h-2 !border-0" />
      <div className="flex items-start gap-2">
        {!isOverview ? (
          <div className="mt-0.5 shrink-0">
            <TopologyNodeIcon node={node} layer={layer} size={isHub ? 22 : 16} />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            {showHealth ? (
              <span
                className={`inline-block shrink-0 rounded-full ${isOverview ? "h-1.5 w-1.5" : "h-2 w-2"} ${healthDotClass(agentStatus)}`}
                title={formatStatusLabel(agentStatus)}
              />
            ) : null}
            <div
              className={`truncate font-semibold text-ds-text ${isOverview ? "text-[9px]" : "text-xs"}`}
              title={title}
            >
              {title}
            </div>
          </div>
          {!isOverview ? (
            <div className="mt-1 flex flex-wrap gap-1">
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] tracking-wide ${uppercaseBadge ? "uppercase" : ""} ${roleBadgeClass(node.role, layer)}`}
              >
                {badgeLabel}
              </span>
            </div>
          ) : null}
          {!isOverview && node.jsDomain && node.role === "leaf" ? (
            <div
              className="mt-1 truncate text-[10px] text-ds-success"
              title={`JetStream Domain: ${node.jsDomain}`}
            >
              JS Domain: {node.jsDomain}
            </div>
          ) : null}
          {isDetail && node.host ? (
            <div className="mt-1 truncate text-[10px] text-ds-text-muted" title={node.host}>
              {node.host}
            </div>
          ) : null}
        </div>
      </div>
      <Handle type="source" position={Position.Top} className="!bg-ds-accent !w-2 !h-2 !border-0" />
    </div>
  );
}

export default memo(TopologyMeshNodeComponent);
