import React from "react";
import ResponsiveApexChart from "@/components/ui/ResponsiveApexChart";
import { StatusColor, StatusType } from "@/lib/constants/Enums/StatusColor";
import { MiBFactor, prettyBytes } from "../../lib/formatting";
import {
  bubbleChartCpuAxisMaxMillicores,
  cpuUnitsToMillicores,
  formatMicroserviceCpuDisplay,
  formatMillicoreAxisLabel,
} from "@/lib/formatting/resourceMetrics";
import PlatformIcon from "@/components/ui/PlatformIcon";
import DashboardStateCard from "./DashboardState";
import { formatStatusLabel } from "@/lib/formatting/statusLabel";
import { chartUiColors } from "@/lib/theme/tokens";
import { useColorTheme } from "@/hooks/useColorTheme";

const RESOURCE_CHART_CPU_NOTE =
  "CPU axis in millicores (1000m = 1 core)";

interface MicroservicesDashboardProps {
  applications: any[];
  reducedAgents?: {
    byUUID?: Record<string, { name?: string }>;
  };
  title: string;
  /** True until the first load from the Controller has finished. */
  loading?: boolean;
}

const MicroservicesDashboard: React.FC<MicroservicesDashboardProps> = ({
  applications,
  reducedAgents,
  title,
  loading,
}) => {
  const [colorTheme] = useColorTheme();
  // Re-read dds tokens after a theme switch.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ui = React.useMemo(() => chartUiColors(), [colorTheme]);
  if (!applications || (loading && applications.length === 0)) {
    return (
      <DashboardStateCard
        icon="microservice"
        kind="loading"
        title="Loading microservices…"
      />
    );
  }

  const allMicroservices = applications.flatMap((app) =>
    (app.microservices || []).map((msvc: any) => ({
      ...msvc,
      applicationName: msvc.application ?? app.name,
      edgeNodeName:
        reducedAgents?.byUUID?.[msvc.iofogUuid]?.name ?? "—",
    })),
  );
  const totalMicroservices = allMicroservices.length;

  if (totalMicroservices === 0) {
    return (
      <DashboardStateCard
        icon="microservice"
        kind="empty"
        title="No microservices found"
        detail="No microservice data is available yet."
      />
    );
  }

  // Group microservices by their actual status
  const statusGroups: Record<string, typeof allMicroservices> = {};
  allMicroservices.forEach((msvc) => {
    const status = msvc.status?.status?.toUpperCase() || StatusType.UNKNOWN;
    if (!statusGroups[status]) {
      statusGroups[status] = [];
    }
    statusGroups[status].push(msvc);
  });

  const donutLabels = Object.keys(statusGroups);
  const donutColors = donutLabels.map(
    (status) =>
      StatusColor[status as keyof typeof StatusColor] || StatusColor.UNKNOWN,
  );

  const donutChartOptions = {
    chart: {
      type: "donut" as const,
      background: "transparent",
      fontFamily: "Inter, system-ui, sans-serif",
      toolbar: { show: false },
    },
    labels: donutLabels.map(formatStatusLabel),
    colors: donutColors,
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
              label: "Total Services",
              fontSize: "16px",
              fontWeight: "600",
              color: ui.text,
              formatter: function () {
                return totalMicroservices.toString();
              },
            },
          },
        },
      },
    },
    tooltip: {
      y: {
        formatter: function (_val: number, opts: any) {
          const status = donutLabels[opts.seriesIndex];
          const names = statusGroups[status]
            .map((msvc) => `• ${msvc.name}`)
            .join("<br />");
          return names || "No microservices";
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
  const donutChartSeries = donutLabels.map(
    (status) => statusGroups[status].length,
  );

  const uniqueStatuses = Array.from(
    new Set(
      allMicroservices.map((msvc) => {
        const s = msvc.status?.status?.toUpperCase() || "UNKNOWN";
        return Object.values(StatusType).includes(s as StatusType)
          ? s
          : "UNKNOWN";
      }),
    ),
  );

  const bubbleSeries = uniqueStatuses.map((status) => ({
    name: formatStatusLabel(status),
    color:
      StatusColor[status as keyof typeof StatusColor] || StatusColor.UNKNOWN,
    data: allMicroservices
      .filter((msvc) => {
        const s = msvc.status?.status?.toUpperCase() || "UNKNOWN";
        return s === status;
      })
      .map((msvc) => ({
        x: cpuUnitsToMillicores(msvc.status?.cpuUsage),
        cpuUsageUnits: msvc.status?.cpuUsage,
        cpus: msvc.cpus,
        y: msvc.status?.memoryUsage
          ? msvc.status.memoryUsage / (1024 * 1024)
          : 0,
        z: 10,
        name: msvc.name,
        applicationName: msvc.applicationName,
        edgeNodeName: msvc.edgeNodeName,
      })),
  }));

  const memoryValues = allMicroservices.map((msvc) =>
    msvc.status?.memoryUsage ? msvc.status.memoryUsage / (1024 * 1024) : 0,
  );
  const maxMemory = Math.max(...memoryValues, 100);
  const dynamicYMax = maxMemory > 0 ? Math.ceil(maxMemory * 1.2) : 100;

  const cpuUsageMillicores = allMicroservices.map((msvc) =>
    cpuUnitsToMillicores(msvc.status?.cpuUsage),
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
    colors: uniqueStatuses.map(
      (status) =>
        StatusColor[status as keyof typeof StatusColor] || StatusColor.UNKNOWN,
    ),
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
        const statusColor =
          StatusColor[
            uniqueStatuses[seriesIndex] as keyof typeof StatusColor
          ] || StatusColor.UNKNOWN;
        return `
          <div style="padding:12px; color:${ui.text}; font-family: Geist, system-ui, sans-serif; background: ${ui.raised}; border-radius: 8px; border: 1px solid ${ui.border};">
            <div style="font-weight: 600; font-size: 16px; margin-bottom: 8px; color: ${ui.text};">${point.name}</div>
            <div style="margin-bottom: 4px;"><span style="color: ${ui.muted};">Application:</span> <span style="color: ${ui.text}; font-weight: 500;">${point.applicationName ?? "—"}</span></div>
            <div style="margin-bottom: 4px;"><span style="color: ${ui.muted};">Edge node:</span> <span style="color: ${ui.text}; font-weight: 500;">${point.edgeNodeName ?? "—"}</span></div>
            <div style="margin-bottom: 4px;"><span style="color: ${ui.muted};">Status:</span> <span style="color: ${statusColor}; font-weight: 500;">${formatStatusLabel(uniqueStatuses[seriesIndex])}</span></div>
            <div style="margin-bottom: 4px;"><span style="color: ${ui.muted};">CPU:</span> <span style="color: ${ui.text}; font-weight: 500;">${formatMicroserviceCpuDisplay(point.cpuUsageUnits, point.cpus)}</span></div>
            <div><span style="color: ${ui.muted};">Memory:</span> <span style="color: ${ui.text}; font-weight: 500;">${memoryPretty}</span></div>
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
        formatter: (val: number) => val.toFixed(0) + " MB",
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
            <PlatformIcon name="microservice" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-ds-text">
              {`${title}${totalMicroservices !== 1 ? "s" : ""}`}
            </h2>
            <p className="text-ds-text-muted text-sm">
              Application microservices monitoring
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-ds-text">
            {totalMicroservices}
          </div>
          <div className="text-sm text-ds-text-muted">Total Services</div>
        </div>
      </div>

      {/* Status Summary */}
      <div
        className={`grid gap-3 sm:gap-4 mb-4 sm:mb-6 ${donutLabels.length <= 2 ? "grid-cols-2" : "grid-cols-3"}`}
      >
        {donutLabels.map((status, index) => {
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
              Microservices Status Distribution
            </h2>
            <div className="text-xs sm:text-sm text-ds-text-muted">Real-time</div>
          </div>
          <div className="bg-ds-surface/50 rounded-xl p-3 sm:p-4 border border-ds-border/50">
            <ResponsiveApexChart
              options={donutChartOptions}
              series={donutChartSeries}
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

export default MicroservicesDashboard;
