
"use client";

import { useQuery } from "@tanstack/react-query";
import { overviewQueryOptions } from "@/lib/analytics/queries";
import { KpiCard } from "./KPI-Card";

export function OverviewKpiGrid() {
  const { data, isPending, isError } = useQuery(
    overviewQueryOptions()
  );

  if (isPending) {
    return (
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-36 animate-pulse rounded-lg bg-muted"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Unable to load overview metrics.
      </p>
    );
  }

  return (
    <section
      aria-label="Key performance indicators"
      className="grid grid-cols-2 gap-3 xl:grid-cols-6"
    >
      {data.metrics.map((metric) => (
        <KpiCard
          key={metric.id}
          metric={metric}
          revenueTrend={
            metric.id === "revenue"
              ? data.revenueChart.map((point) => point.revenue)
              : undefined
          }
        />
      ))}
    </section>
  );
}
