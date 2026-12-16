import React from "react";

import PlatformIcon, { type PlatformIconName } from "@/components/ui/PlatformIcon";
import {
  DEFAULT_NATS_HUB_ID,
  DEFAULT_ROUTER_ID,
} from "@/lib/networkTopology/constants";
import type { TopologyLayer, TopologyNodeBase } from "@/lib/networkTopology/types";

export type TopologyIconId =
  | "kubernetes"
  | "container"
  | "router-spoke"
  | "router-interior"
  | "nats-spoke"
  | "nats-server";

export function isDefaultHubNode(node: TopologyNodeBase): boolean {
  return node.id === DEFAULT_ROUTER_ID || node.id === DEFAULT_NATS_HUB_ID;
}

/** Primary graph title for default router / NATS hub nodes. */
export function getDefaultHubPrimaryLabel(node: TopologyNodeBase): string {
  const fogName = node.fogName?.trim();
  if (fogName) return fogName;
  if (node.deploymentTarget === "kubernetes") return "Kubernetes";
  return "Remote";
}

/** Role badge text for default hub nodes (differs from raw API role). */
export function getDefaultHubBadgeLabel(node: TopologyNodeBase): string {
  if (node.id === DEFAULT_ROUTER_ID) return "Default Router";
  return node.role;
}

export function getTopologyNodeIcon(
  node: TopologyNodeBase,
  layer: TopologyLayer,
): TopologyIconId {
  if (isDefaultHubNode(node)) {
    return node.deploymentTarget === "kubernetes" ? "kubernetes" : "container";
  }

  if (layer === "router") {
    return node.role === "interior" ? "router-interior" : "router-spoke";
  }

  return node.role === "server" ? "nats-server" : "nats-spoke";
}

type TopologyNodeIconProps = {
  node: TopologyNodeBase;
  layer: TopologyLayer;
  size?: number;
  className?: string;
};

const PLATFORM_ICON_FOR: Record<TopologyIconId, PlatformIconName> = {
  kubernetes: "control-plane",
  container: "control-plane",
  "router-interior": "router",
  "router-spoke": "edgelet-node",
  "nats-server": "nats",
  "nats-spoke": "edgelet-node",
};

/** dds platform icon for a graph node (dds has no third-party logos). */
export function TopologyNodeIcon({
  node,
  layer,
  size = 16,
  className,
}: TopologyNodeIconProps) {
  const iconId = getTopologyNodeIcon(node, layer);
  const name: PlatformIconName = isDefaultHubNode(node)
    ? layer === "router"
      ? "router"
      : "nats"
    : PLATFORM_ICON_FOR[iconId];
  return (
    <PlatformIcon name={name} size={size >= 20 ? 24 : 16} className={className} />
  );
}

export function shouldOpenAgentSlideOver(node: TopologyNodeBase): boolean {
  return Boolean(node.iofogUuid);
}
