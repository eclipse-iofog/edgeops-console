import React from "react";
import ResponsiveApexChart from "@/components/ui/ResponsiveApexChart";
import { StatusColor, StatusType } from "@/lib/constants/Enums/StatusColor";
import {
  formatAgentDiskUsage,
  MiBFactor,
  prettyBytes,
} from "../../lib/formatting";
import {
  bubbleChartCpuAxisMaxMillicores,
  cpuUnitsToMillicores,
  formatCpuCoresWithLimit,
  formatMillicoreAxisLabel,
} from "@/lib/formatting/resourceMetrics";
import { formatStatusLabel } from "@/lib/formatting/statusLabel";
import PlatformIcon from "@/components/ui/PlatformIcon";
import DashboardStateCard from "./DashboardState";
import { chartUiColors } from "@/lib/theme/tokens";
import { useColorTheme } from "@/hooks/useColorTheme";

const RESOURCE_CHART_CPU_NOTE =
  "CPU axis in millicores (1000m = 1 core)";

interface AgentData {
  uuid: string;
  name: string;
  daemonStatus: string;
  memoryUsage: number;
  diskUsage: number;
  cpuUsage: number;
  cpuLimit?: number;
}

interface AgentDashboardProps {
  agentData: Record<string, AgentData> | undefined;
  /** True until the first load from the Controller has finished. */
  loading?: boolean;
}

const AgentDashboard: React.FC<AgentDashboardProps> = ({ agentData, loading }) => {
  const [colorTheme] = useColorTheme();
  // Re-read dds tokens after a theme switch.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ui = React.useMemo(() => chartUiColors(), [colorTheme]);
  if (!agentData || (loading && Object.keys(agentData).length === 0)) {
    return (
      <DashboardStateCard
        icon="edgelet-node"
        kind="loading"
        title="Loading Edgelets…"
      />
    );
  }

  if (Object.keys(agentData).length === 0) {
    return (
      <DashboardStateCard
        icon="edgelet-node"
        kind="empty"
        title="No Edgelets found"
        detail="No Edgelet data is available yet."
      />
    );
  }

  const agentArray = Object.values(agentData);

  // Group agents by their actual status
  const statusGroups: Record<string, typeof agentArray> = {};
  agentArray.forEach((agent) => {
    const status = agent.daemonStatus || StatusType.UNKNOWN;
    if (!statusGroups[status]) {
      statusGroups[status] = [];
    }
    statusGroups[status].push(agent);
  });

  const daemonStatusLabels = Object.keys(statusGroups);
  const daemonStatusColors = daemonStatusLabels.map(
    (status) =>
      StatusColor[status as keyof typeof StatusColor] || StatusColor.UNKNOWN,
  );
  const daemonStatusChartSeries = daemonStatusLabels.map(
    (status) => statusGroups[status].length,
  );

  const daemonStatusChartOptions = {
    chart: {
      type: "donut" as const,
      background: "transparent",
      fontFamily: "Inter, system-ui, sans-serif",
      toolbar: { show: false },
    },
    labels: daemonStatusLabels.map(formatStatusLabel),
    colors: daemonStatusColors,
    dataLabels: {
      enabled: true,
      style: {
        fontSize: "14px",
        fontWeight: "600",
        colors: ["#ffffff"],
      },
      formatter: function (val: string) {
        return Math.round(parseFloat(val)) + "%";
      },
    },
    plotOptions: {
      pie: {
        donut: {
          size: "70%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Total Edgelets",
              fontSize: "16px",
              fontWeight: "600",
              color: ui.text,
              formatter: function () {
                return agentArray.length.toString();
              },
            },
          },
        },
      },
    },
    tooltip: {
      y: {
        formatter: function (_val: number, opts: any) {
          const status = daemonStatusLabels[opts.seriesIndex];
          const agentNames = statusGroups[status]
            .map((agent) => `• ${agent.name}`)
            .join("<br />");
          return agentNames || "No Edgelets";
        },
      },
      style: {
        fontSize: "14px",
        fontFamily: "Inter, system-ui, sans-serif",
      },
    },
    legend: {
      labels: {
        colors: ui.text,
        fontSize: "14px",
        fontWeight: "500",
      },
      position: "bottom" as const,
      horizontalAlign: "center" as const,
      itemMargin: {
        horizontal: 20,
        vertical: 5,
      },
    },
    theme: { mode: "dark" as const },
    stroke: {
      show: true,
      width: 2,
      colors: [ui.surface],
    },
  };

  const bubbleSeries = Object.keys(statusGroups).map((status) => ({
    name: formatStatusLabel(status),
    color: StatusColor[status as keyof typeof StatusColor] || ui.text,
    data: statusGroups[status].map((agent) => ({
      x: cpuUnitsToMillicores(agent.cpuUsage),
      cpuUsageUnits: agent.cpuUsage,
      cpuLimitUnits: agent.cpuLimit,
      y: agent.memoryUsage
        ? (agent.memoryUsage * MiBFactor) / (1024 * 1024)
        : 0,
      z: (agent.diskUsage || 0) * 1024,
      diskUsageGiB: agent.diskUsage || 0,
      daemonStatus: agent.daemonStatus,
      name: agent.name,
    })),
  }));

  const memoryValues = agentArray.map((agent) =>
    agent.memoryUsage ? (agent.memoryUsage * MiBFactor) / (1024 * 1024) : 0,
  );
  const maxMemory = Math.max(...memoryValues);
  const dynamicYMax = maxMemory > 0 ? Math.ceil(maxMemory * 1.2) : 1000;

  const cpuUsageMillicores = agentArray.map((agent) =>
    cpuUnitsToMillicores(agent.cpuUsage),
  );
  const dynamicXMax = bubbleChartCpuAxisMaxMillicores({
    usageMillicores: cpuUsageMillicores,
  });

  const bubbleChartOptions = {
    chart: {
      type: "bubble" as const,
      background: "transparent",
      fontFamily: "Inter, system-ui, sans-serif",
      toolbar: { show: false },
      animations: {
        enabled: true,
        easing: "easeinout" as const,
        speed: 800,
      },
    },
    legend: {
      show: true,
      labels: {
        colors: ui.text,
        fontSize: "14px",
        fontWeight: "500",
      },
      itemMargin: {
        horizontal: 15,
        vertical: 5,
      },
    },
    dataLabels: { enabled: false },
    fill: {
      opacity: 0.8,
      gradient: {
        enabled: true,
        shade: "dark",
        type: "vertical",
        shadeIntensity: 0.5,
        gradientToColors: undefined,
        inverseColors: false,
        opacityFrom: 0.8,
        opacityTo: 0.6,
        stops: [0, 100],
      },
    },
    plotOptions: {
      bubble: {
        minBubbleRadius: 6,
        maxBubbleRadius: 25,
        zScaling: true,
      },
    },
    tooltip: {
      custom: function ({
        seriesIndex,
        dataPointIndex,
      }: {
        seriesIndex: number;
        dataPointIndex: number;
      }) {
        const point = bubbleSeries[seriesIndex].data[dataPointIndex];
        if (!point)
          return `<div style="padding:12px; color:${ui.text}; font-family: Geist, system-ui, sans-serif;">No data available</div>`;

        const memoryPretty = prettyBytes(point.y * MiBFactor);
        const diskPretty = formatAgentDiskUsage(point.diskUsageGiB);
        const statusColor =
          StatusColor[point.daemonStatus as keyof typeof StatusColor] ||
          StatusColor.UNKNOWN;

        return `
              <div style="padding:12px; color:${ui.text}; font-family: Geist, system-ui, sans-serif; background: ${ui.raised}; border-radius: 8px; border: 1px solid ${ui.border};">
                <div style="font-weight: 600; font-size: 16px; margin-bottom: 8px; color: ${ui.text};">${point.name}</div>
                <div style="margin-bottom: 4px;"><span style="color: ${ui.muted};">Status:</span> <span style="color: ${statusColor}; font-weight: 500;">${formatStatusLabel(point.daemonStatus)}</span></div>
                <div style="margin-bottom: 4px;"><span style="color: ${ui.muted};">CPU:</span> <span style="color: ${ui.text}; font-weight: 500;">${formatCpuCoresWithLimit(point.cpuUsageUnits, point.cpuLimitUnits)}</span></div>
                <div style="margin-bottom: 4px;"><span style="color: ${ui.muted};">Memory:</span> <span style="color: ${ui.text}; font-weight: 500;">${memoryPretty}</span></div>
                <div><span style="color: ${ui.muted};">Disk:</span> <span style="color: ${ui.text}; font-weight: 500;">${diskPretty}</span></div>
              </div>
            `;
      },
    },
    xaxis: {
      min: 0,
      max: dynamicXMax,
      tickAmount: 5,
      decimalsInFloat: 0,
      title: {
        text: "CPU usage (millicores)",
        style: {
          color: ui.text,
          fontSize: "14px",
          fontWeight: "600",
        },
        offsetY: -10,
      },
      labels: {
        style: {
          colors: ui.muted,
          fontSize: "12px",
          fontWeight: "500",
        },
        formatter: (val: string) => formatMillicoreAxisLabel(val),
      },
      axisBorder: {
        show: true,
        color: ui.border,
      },
      axisTicks: {
        show: true,
        color: ui.border,
      },
    },
    yaxis: {
      min: 0,
      max: dynamicYMax,
      tickAmount: 5,
      title: {
        text: "Memory Usage (MB)",
        style: {
          color: ui.text,
          fontSize: "14px",
          fontWeight: "600",
        },
      },
      labels: {
        style: {
          colors: ui.muted,
          fontSize: "12px",
          fontWeight: "500",
        },
        formatter: (val: number) => val?.toFixed(0) + " MB",
      },
      axisBorder: {
        show: true,
        color: ui.border,
      },
      axisTicks: {
        show: true,
        color: ui.border,
      },
    },
    theme: { mode: "dark" as const },
    grid: {
      show: true,
      borderColor: ui.border,
      strokeDashArray: 3,
      xaxis: {
        lines: {
          show: true,
        },
      },
      yaxis: {
        lines: {
          show: true,
        },
      },
    },
  };

  return (
    <div className="rounded-ds-lg border border-ds-border bg-ds-surface p-6 w-full h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-ds-md border border-ds-border bg-ds-surface-raised">
            <PlatformIcon name="edgelet-node" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-ds-text">Edgelets</h2>
            <p className="text-ds-text-muted text-sm">
              Edgelet status and resource use
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-ds-text">
            {agentArray.length}
          </div>
          <div className="text-sm text-ds-text-muted">Total Edgelets</div>
        </div>
      </div>

      {/* Status Summary */}
      <div
        className={`grid gap-3 sm:gap-4 mb-4 sm:mb-6 ${daemonStatusLabels.length <= 2 ? "grid-cols-2" : "grid-cols-3"}`}
      >
        {daemonStatusLabels.map((status, index) => {
          const count = statusGroups[status].length;
          const color =
            StatusColor[status as keyof typeof StatusColor] ||
            StatusColor.UNKNOWN;
          return (
            <div
              key={status}
              className="border rounded-lg p-3 sm:p-4"
              style={{
                backgroundColor: `${color}20`,
                borderColor: `${color}30`,
              }}
            >
              <div
                className="text-xl sm:text-2xl font-bold"
                style={{ color: color }}
              >
                {count}
              </div>
              <div className="text-xs sm:text-sm" style={{ color: color }}>
                {formatStatusLabel(status)}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-2 3xl:grid-cols-2 gap-6 sm:gap-8 xl:gap-10 2xl:gap-12 w-full flex-1">
        <div className="w-full">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h2 className="text-ds-text text-base sm:text-lg xl:text-xl 2xl:text-2xl font-semibold">
              Edgelets by status
            </h2>
            <div className="text-xs sm:text-sm text-ds-text-muted">Real-time</div>
          </div>
          <div className="bg-ds-surface/50 rounded-xl p-3 sm:p-4 border border-ds-border/50">
            <ResponsiveApexChart
              options={daemonStatusChartOptions}
              series={daemonStatusChartSeries}
              type="donut"
              height={
                window.innerWidth >= 1920
                  ? 350
                  : window.innerWidth >= 1536
                    ? 300
                    : 250
              }
            />
          </div>
        </div>

        <div className="w-full">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h2 className="text-ds-text text-base sm:text-lg xl:text-xl 2xl:text-2xl font-semibold">
              Resource Utilization
            </h2>
            <div className="text-xs sm:text-sm text-ds-text-muted text-right max-w-xs">
              CPU vs Memory · {RESOURCE_CHART_CPU_NOTE}
            </div>
          </div>
          <div className="bg-ds-surface/50 rounded-xl p-3 sm:p-4 border border-ds-border/50">
            <ResponsiveApexChart
              options={bubbleChartOptions}
              series={bubbleSeries}
              type="bubble"
              height={
                window.innerWidth >= 1920
                  ? 350
                  : window.innerWidth >= 1536
                    ? 300
                    : 250
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;
