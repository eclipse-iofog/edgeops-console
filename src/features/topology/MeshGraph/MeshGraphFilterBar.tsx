import React from "react";
import { Crosshair, RotateCcw, X } from "lucide-react";

import {
  NATS_ROLE_OPTIONS,
  ROUTER_ROLE_OPTIONS,
} from "@/lib/networkTopology/constants";
import {
  EDGE_PALETTE,
  NATS_EDGE_LEGEND,
  ROUTER_EDGE_LEGEND,
} from "@/lib/networkTopology/edgeStyles";
import {
  EMPTY_MESH_FILTERS,
  hasActiveFilters,
  type MeshGraphFilters,
} from "@/lib/networkTopology/filters";
import type { TopologyLayer } from "@/lib/networkTopology/types";

import FogNameFilterInput from "./FogNameFilterInput";

type MeshGraphFilterBarProps = {
  layer: TopologyLayer;
  filters: MeshGraphFilters;
  onChange: (filters: MeshGraphFilters) => void;
  visibleCount: number;
  totalCount: number;
  visibleConnectionCount: number;
  degradedCount: number;
  roleStats: Record<string, number>;
  isFocused: boolean;
  onResetView: () => void;
  onSearchFocus: () => void;
  canSearchFocus: boolean;
};

function toggleValue(values: string[], value: string): string[] {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}

function chipClass(active: boolean): string {
  return [
    "rounded-full border px-2.5 py-1 text-xs transition-colors",
    active
      ? "border-ds-accent bg-ds-accent/15 text-ds-accent-strong"
      : "border-ds-border-strong bg-ds-surface/80 text-ds-text-muted hover:bg-ds-surface-raised/80",
  ].join(" ");
}

function EdgeLegend({ layer }: { layer: TopologyLayer }) {
  const kinds = layer === "router" ? ROUTER_EDGE_LEGEND : NATS_EDGE_LEGEND;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-xs font-medium uppercase tracking-wide text-ds-text-muted">
        Links
      </span>
      {kinds.map((kind) => (
        <span
          key={kind}
          className="inline-flex items-center gap-1.5 text-xs text-ds-text-muted"
        >
          <span
            className="inline-block h-0.5 w-5 rounded-full"
            style={{ backgroundColor: EDGE_PALETTE[kind].normal }}
          />
          {EDGE_PALETTE[kind].label}
        </span>
      ))}
    </div>
  );
}

export default function MeshGraphFilterBar({
  layer,
  filters,
  onChange,
  visibleCount,
  totalCount,
  visibleConnectionCount,
  degradedCount,
  roleStats,
  isFocused,
  onResetView,
  onSearchFocus,
  canSearchFocus,
}: MeshGraphFilterBarProps) {
  const roleOptions =
    layer === "router" ? ROUTER_ROLE_OPTIONS : NATS_ROLE_OPTIONS;

  return (
    <div className="flex flex-col gap-3 border-b border-ds-border/50 bg-ds-bg/40 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3 text-xs text-ds-text-muted">
        <span className="font-medium uppercase tracking-wide text-ds-text-muted">
          Ops
        </span>
        {Object.entries(roleStats).map(([role, count]) => (
          <span key={role}>
            {role}: {count}
          </span>
        ))}
        {degradedCount > 0 ? (
          <span className="rounded bg-ds-warning-bg px-2 py-0.5 text-ds-warning">
            {degradedCount} degraded
          </span>
        ) : (
          <span className="text-ds-text-subtle">All Edgelets running</span>
        )}
        {isFocused ? (
          <span className="rounded bg-ds-accent/15 px-2 py-0.5 text-ds-accent-strong">
            Neighborhood focus
          </span>
        ) : (
          <span className="text-ds-text-subtle">Survey mode · select a node to focus</span>
        )}
      </div>

      <EdgeLegend layer={layer} />

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-ds-text-muted">
          Role
        </span>
        {roleOptions.map((role) => (
          <button
            key={role}
            type="button"
            className={chipClass(filters.roles.includes(role))}
            onClick={() =>
              onChange({
                ...filters,
                roles: toggleValue(filters.roles, role),
              })
            }
          >
            {role}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <FogNameFilterInput
          fogNames={filters.fogNames}
          onChange={(fogNames) => onChange({ ...filters, fogNames })}
        />
        {canSearchFocus ? (
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-ds-accent/50 bg-ds-accent/10 px-2.5 py-1.5 text-xs text-ds-accent-strong hover:bg-ds-accent/20"
            onClick={onSearchFocus}
            title="Focus graph on the first matching node"
          >
            <Crosshair size={12} />
            Focus
          </button>
        ) : null}
        {isFocused || hasActiveFilters(filters) ? (
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-ds-border-strong px-2.5 py-1.5 text-xs text-ds-text-muted hover:bg-ds-surface-raised"
            onClick={() => {
              onResetView();
              onChange(EMPTY_MESH_FILTERS);
            }}
          >
            <RotateCcw size={12} />
            Reset view
          </button>
        ) : null}
        {hasActiveFilters(filters) ? (
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-ds-border-strong px-2.5 py-1.5 text-xs text-ds-text-muted hover:bg-ds-surface-raised"
            onClick={() => onChange(EMPTY_MESH_FILTERS)}
          >
            <X size={12} />
            Clear filters
          </button>
        ) : null}
        <span className="text-xs text-ds-text-muted">
          Showing {visibleCount} / {totalCount} nodes · {visibleConnectionCount}{" "}
          connections
        </span>
      </div>
    </div>
  );
}
