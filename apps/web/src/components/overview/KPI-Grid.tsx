import { KpiCard } from "./KPI-Card";
import type { KpiMetric, RevenueChartData } from "@/lib/analytics/types";

type OverviewKpiGridProps = {
  metrics: KpiMetric[];
  revenueChart: RevenueChartData[];
};

export function OverviewKpiGrid({ metrics, revenueChart }: OverviewKpiGridProps) {
  return (
    <section
      aria-label="Key performance indicators"
      className="grid grid-cols-2 gap-3 xl:grid-cols-6"
    >
      {metrics.map((metric) => (
        <KpiCard
          key={metric.id}
          metric={metric}
          revenueTrend={
            metric.id === "revenue"
              ? revenueChart.map((point) => point.revenue)
              : undefined
          }
        />
      ))}
    </section>
  );
}

