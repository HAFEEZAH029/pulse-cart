"use client";

import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { KpiMetric } from "@/lib/analytics/types";

type KpiCardProps = {
  metric: KpiMetric;
  revenueTrend?: number[];
};

function formatValue(value: number | null, unit: KpiMetric["unit"]) {
  if (value === null) return "—";
  if (unit === "currency") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    }).format(value);
  }
  if (unit === "percentage") return `${value.toFixed(1)}%`;
  return new Intl.NumberFormat("en-US").format(value);
}

function RevenueSparkline({ values }: { values: number[] }) {
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const points = values.map((value, index) => {
    const x = (index / Math.max(values.length - 1, 1)) * 100;
    const progress = (value - min) / range;
    const y = 20 - progress * 16;
    return { x, y };
  });
  const path = points.reduce((result, point, index) => {
    if (index === 0) return `M ${point.x},${point.y}`;
    const previous = points[index - 1];
    const middleX = (previous.x + point.x) / 2;
    return `${result} Q ${middleX},${previous.y} ${middleX},${(previous.y + point.y) / 2} T ${point.x},${point.y}`;
  }, "");

  return (
    <svg
      aria-label="Revenue trend"
      role="img"
      viewBox="0 0 100 22"
      preserveAspectRatio="none"
      className="h-5 w-full overflow-visible"
    >
      <path
        d={path}
        fill="none"
        stroke="var(--primary)"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function OrdersBars({ current, previous }: { current: number; previous: number }) {
  const width = current / Math.max(current, previous, 1) * 100;

  return (
    <div aria-label={`Orders comparison bar: ${current} orders, previous period ${previous}`} className="h-1.5 overflow-hidden rounded-full bg-accent">
      <div className="h-full rounded-full bg-secondary" style={{ width: `${width}%` }} />
    </div>
  );
}

export function KpiCard({ metric, revenueTrend }: KpiCardProps) {
  const { metric: value } = metric;
  const shopperBreakdown = metric.breakdown?.filter(
    (item) => item.label === "Mobile" || item.label === "Desktop",
  );
  const shopperDeviceTotal =
    shopperBreakdown?.reduce((total, item) => total + item.value, 0) ?? 0;
  const isNegative = value.sentiment === "negative";
  const shortened = Boolean(metric.shortLabel);
  const comparisonValue = formatValue(value.previousValue, metric.unit);
  const hasComparison = value.value !== null && value.previousValue !== null;
  const change =
    metric.unit === "percentage" && value.absoluteChange !== null
      ? `${Math.abs(value.absoluteChange).toFixed(1)} pp`
      : value.percentageChange !== null
        ? `${Math.abs(value.percentageChange).toFixed(1)}%`
        : null;
  const isDown = value.direction === "down";
  const isUp = value.direction === "up";
  const isNeutral = value.sentiment === "neutral";

  return (
    <article className="flex min-h-[132px] flex-col rounded-lg border border-border/70 bg-card p-3 text-card-foreground shadow-sm">
      <div className="flex min-w-0 items-center justify-between gap-1">
        {shortened ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <span
                tabIndex={0}
                className="min-w-0 truncate text-[11px] font-semibold uppercase leading-tight tracking-wide text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {metric.shortLabel}
              </span>
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={4}>
              {metric.label}
            </TooltipContent>
          </Tooltip>
        ) : (
          <span className="min-w-0 truncate text-[11px] font-semibold uppercase leading-tight tracking-wide text-muted-foreground">
            {metric.label}
          </span>
        )}
        {metric.statusLabel === "5m roll" ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-accent px-1.5 py-0.5 text-[9px] font-semibold text-primary">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            {metric.statusLabel}
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1 text-[9px] font-medium text-primary">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            {metric.statusLabel}
          </span>
        )}
      </div>

      <div className="mt-2.5 text-[25px] font-bold leading-none tracking-tight text-foreground">
        {formatValue(value.value, metric.unit)}
      </div>

      {metric.id === "active-shoppers" && shopperBreakdown ? (
        <div className="mt-auto pt-2.5">
          <div className="grid grid-cols-2 gap-2">
            {shopperBreakdown.map((item) => (
              <div key={item.label} className="min-w-0">
                <div className="text-[9px] font-medium leading-tight text-muted-foreground">
                  {item.label}
                </div>
                <div className="text-xs font-bold leading-tight text-foreground">
                  {new Intl.NumberFormat("en-US").format(item.value)}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-accent" aria-label="Shopper device share">
            {shopperBreakdown.map((item, index) => (
              <span key={item.label} className={["bg-primary", "bg-secondary"][index]} style={{width: `${item.value / Math.max(shopperDeviceTotal, 1) * 100}%`}} />
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-auto pt-2">
          {hasComparison && (
            <div className="flex items-start justify-between gap-1.5">
              <span className={`inline-flex shrink-0 items-center gap-0.5 rounded-sm px-1.5 py-0.5 text-[10px] font-semibold leading-tight ${isNegative ? "bg-destructive/10 text-destructive" : isNeutral ? "bg-muted text-muted-foreground" : "bg-accent text-primary"}`}>
                {isDown ? <TrendingDown className="size-3" /> : isUp ? <TrendingUp className="size-3" /> : <Minus className="size-3" />}
                {value.direction === "new"
                  ? "New"
                  : change === null
                    ? "—"
                    : `${isDown ? "−" : isUp ? "+" : ""}${change}`}
                {metric.changeCaption ? ` ${metric.changeCaption}` : ""}
              </span>
              <span className="text-right text-[10px] leading-tight text-muted-foreground">
                {metric.comparisonLabel ?? "vs comparison"}<br />
                <span className="font-medium text-foreground">({comparisonValue})</span>
              </span>
            </div>
          )}

          {revenueTrend && revenueTrend.length > 1 ? (
            <div className="mt-1.5"><RevenueSparkline values={revenueTrend} /></div>
          ) : metric.id === "orders" && value.value !== null && value.previousValue !== null ? (
            <div className="mt-1.5"><OrdersBars current={value.value} previous={value.previousValue} /></div>
          ) : metric.supportingText ? (
            <p className={`mt-1.5 line-clamp-1 text-[10px] leading-tight ${isNegative ? "font-semibold text-destructive" : "font-semibold text-foreground"}`}>
              {metric.supportingText}
            </p>
          ) : null}
        </div>
      )}
    </article>
  );
}
