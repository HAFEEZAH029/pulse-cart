"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight, TableProperties } from "lucide-react";
import type { RevenueChartData, KpiMetric } from "@/lib/analytics/types";

type ChartMode = "revenue" | "orders";

type ChartPoint = {
  time: string;
  current: number;
  previous: number;
};

function formatValue(value: number, mode: ChartMode) {
  return mode === "revenue"
    ? `$${value.toLocaleString("en-US")}`
    : value.toLocaleString("en-US");
}

function CustomTooltip({
  active,
  payload,
  label,
  mode,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
  label?: string;
  mode: ChartMode;
}) {
  if (!active || !payload?.length) return null;

  const { current, previous } = payload[0].payload;
  const difference = current - previous;
  const percentage =
    previous !== 0 ? (difference / Math.abs(previous)) * 100 : null;

  return (
    <div className="min-w-48 rounded-md border border-border bg-foreground p-3 text-background shadow-lg">
      <p className="mb-2 border-b border-background/20 pb-2 text-xs font-bold text-secondary">
        {label} — {percentage === null ? "No percentage comparison" : `${percentage >= 0 ? "+" : ""}${percentage.toFixed(1)}% change`}
      </p>

      <div className="space-y-2 text-xs">
        <div className="flex justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-background/70"><span aria-hidden="true" className="size-1.5 rounded-full bg-secondary" />Current:</span>
          <span className="font-semibold">
            {formatValue(current, mode)}
          </span>
        </div>

        <div className="flex justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-background/70"><span aria-hidden="true" className="size-1.5 rounded-full bg-background/50" />Comparison:</span>
          <span className="font-semibold">
            {formatValue(previous, mode)}
          </span>
        </div>

      </div>
    </div>
  );
}

export function RevenueOrdersChart({
  data,
  metrics,
}: {
  data: RevenueChartData[];
  metrics: KpiMetric[];
}) {
  const [mode, setMode] = useState<ChartMode>("revenue");

  const chartData: ChartPoint[] = data.map((item) => ({
    time: item.time,
    current: mode === "revenue" ? item.revenue : item.orders,
    previous: mode === "revenue" ? item.previousRevenue : item.previousOrders,
  }));

  const metric = metrics.find((item) => item.id === mode)?.metric;
  const currentTotal = metric?.value ?? null;
  const previousTotal = metric?.previousValue ?? null;

  return (
    <section className="h-full rounded-lg border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-lg font-bold">
            Revenue and Orders Over Time
          </h2>

          <p className="text-xs text-muted-foreground">
            Current period compared with the selected comparison period
          </p>
        </div>

        <div className="flex rounded-md bg-secondary/25 p-1">
          {(["revenue", "orders"] as const).map((item) => (
            <button
              key={item}
              onClick={() => setMode(item)}
              aria-pressed={mode === item}
              className={`cursor-pointer rounded px-3 py-1.5 text-xs font-bold ${
                mode === item
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground"
              }`}
            >
              {item === "revenue" ? "Revenue ($)" : "Orders"}
            </button>
          ))}
        </div>
      </div>

      {/* Comparison banner */}
      <div className="mt-4 rounded-md bg-accent px-3 py-2.5 text-xs">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <span className="inline-flex items-center gap-2 font-semibold text-foreground">
            <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-primary" />
            Current <span className="text-muted-foreground">({currentTotal === null ? "—" : formatValue(currentTotal, mode)})</span>
          </span>
          <span className="inline-flex items-center gap-2 font-medium text-muted-foreground">
            <span aria-hidden="true" className="w-4 border-t-2 border-dashed border-muted-foreground" />
            Comparison ({previousTotal === null ? "—" : formatValue(previousTotal, mode)})
          </span>
        </div>
        <button type="button" disabled title="Tabular view is not available yet" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60">
          <TableProperties size={13} />
          View tabular data
        </button>
      </div>

      <div className="mt-3 h-[220px] w-full sm:h-[260px]">
        {chartData.length === 0 ? (
          <p className="text-sm text-muted-foreground">No chart data for this period.</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 12, left: 4, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--border)"
              />

              <XAxis
                dataKey="time"
                tick={{ fontSize: 10 }}
                interval="preserveStartEnd"
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                tickFormatter={(value) =>
                  mode === "revenue"
                    ? `$${value / 1000}k`
                    : value.toLocaleString()
                }
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={48}
              />

              <Tooltip
                content={<CustomTooltip mode={mode} />}
                cursor={{ stroke: "var(--primary)", strokeDasharray: "3 3" }}
              />

              <Line
                type="monotone"
                dataKey="current"
                name="Current"
                stroke="var(--primary)"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5 }}
              />

              <Line
                type="monotone"
                dataKey="previous"
                name="Comparison"
                stroke="var(--muted-foreground)"
                strokeWidth={1.5}
                strokeDasharray="5 5"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Chart footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
        <p className="max-w-xs text-xs text-muted-foreground">
          Values reflect the selected periods and filters.
        </p>

        <Link
          href="/dashboard/sales"
          className="inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline"
        >
          View full Sales analytics
          <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  );
}