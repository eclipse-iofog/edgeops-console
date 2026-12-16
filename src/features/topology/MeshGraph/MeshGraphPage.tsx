import React, { useState } from "react";
import { RefreshCw } from "lucide-react";

import {
  useNetworkTopology,
  useNetworkTopologyStore,
} from "@/lib/networkTopology/useNetworkTopology";
import type { TopologyLayer } from "@/lib/networkTopology/types";

import MeshGraphLayerTab from "./MeshGraphLayerTab";
import PlatformIcon from "@/components/ui/PlatformIcon";

const TABS: { id: TopologyLayer; label: string }[] = [
  { id: "router", label: "Router" },
  { id: "nats", label: "Message Fabric" },
];

function tabClass(active: boolean): string {
  return [
    "rounded-ds-sm px-3 py-1.5 text-sm font-medium transition-colors",
    active
      ? "bg-ds-surface text-ds-text shadow-sm ring-1 ring-ds-border"
      : "text-ds-text-muted hover:text-ds-text",
  ].join(" ");
}

export default function MeshGraphPage() {
  const snapshot = useNetworkTopology();
  const store = useNetworkTopologyStore();
  const [activeLayer, setActiveLayer] = useState<TopologyLayer>("router");

  const summary = snapshot.summary;
  const layerStats =
    activeLayer === "router" ? summary?.router : summary?.nats;

  const handleRefresh = () => {
    void store.fetchSummary({ silent: true });
    void store.fetchLayer(activeLayer, { silent: true });
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-ds-bg text-ds-text">
      <div className="border-b border-ds-border bg-ds-surface px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-ds-md border border-ds-border bg-ds-surface-raised">
              <PlatformIcon name={activeLayer === "router" ? "router" : "nats"} size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-semibold">Mesh Graph</h1>
              <p className="mt-1 text-sm text-ds-text-muted">
                {snapshot.summaryLoading
                  ? "Loading summary…"
                  : layerStats
                    ? `${layerStats.totalNodes} nodes · ${layerStats.totalConnections} connections`
                    : "Network topology visualization"}
                {summary?.controlPlane
                  ? ` · Control plane: ${summary.controlPlane}`
                  : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="ds-label-sm" id="mesh-layer-label">
                Layer
              </span>
              <div
                role="tablist"
                aria-labelledby="mesh-layer-label"
                className="inline-flex gap-1 rounded-ds-md border border-ds-border bg-ds-bg-subtle p-1"
              >
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeLayer === tab.id}
                    className={tabClass(activeLayer === tab.id)}
                    onClick={() => setActiveLayer(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              className="ds-btn ds-btn--secondary ds-btn--sm inline-flex items-center gap-2"
              onClick={handleRefresh}
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        {activeLayer === "router" ? (
          <MeshGraphLayerTab layer="router" layerData={snapshot.router} />
        ) : (
          <MeshGraphLayerTab layer="nats" layerData={snapshot.nats} />
        )}
      </div>
    </div>
  );
}
