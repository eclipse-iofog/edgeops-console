import React from "react";
import ApexCharts from "react-apexcharts";
import type { Props as ApexChartProps } from "react-apexcharts";
import { merge } from "lodash";
import {
  chartSeriesColors,
  currentThemeMode,
  readToken,
} from "@/lib/theme/tokens";
import { useColorTheme } from "@/hooks/useColorTheme";

/** dds defaults under every chart; a chart's own options win. */
export function ddsChartDefaults(): ApexChartProps["options"] {
  const mode = currentThemeMode();
  return {
    colors: chartSeriesColors(),
    chart: {
      background: "transparent",
      foreColor: readToken("--ds-text-muted", "#C3C7CC"),
      fontFamily: "Geist, system-ui, sans-serif",
      toolbar: { show: false },
    },
    grid: { borderColor: readToken("--ds-border", "#22344A") },
    title: { style: { color: readToken("--ds-text", "#F4F6F8"), fontWeight: 600 } },
    tooltip: { theme: mode },
    theme: { mode },
    legend: { labels: { colors: readToken("--ds-text-muted", "#C3C7CC") } },
  };
}

type ResponsiveApexChartProps = Omit<ApexChartProps, "width"> & {
  className?: string;
};

export default function ResponsiveApexChart({
  className,
  options,
  ...chartProps
}: ResponsiveApexChartProps) {
  const [theme] = useColorTheme();
  const mergedOptions = React.useMemo(
    () => merge({}, ddsChartDefaults(), options),
    // theme: re-read the dds tokens after a theme switch
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [options, theme],
  );
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);

  React.useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const updateWidth = () => {
      const nextWidth = element.getBoundingClientRect().width;
      setWidth(nextWidth > 0 ? nextWidth : 0);
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={className ?? "w-full"}>
      {width > 0 && <ApexCharts {...chartProps} options={mergedOptions} width={width} />}
    </div>
  );
}
