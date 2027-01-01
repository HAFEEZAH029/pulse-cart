import { Suspense } from "react";
import { OverviewHeader } from "@/components/overview/Overview-Header";
import { OverviewFilters } from "@/components/overview/Filters/Overview-Filters";
import { OverviewKpiGrid } from "@/components/overview/KPI-Grid";
import { RevenueOrdersChart } from "@/components/overview/Revenue-Orders-Chart";
import { OperationalIncidents } from "@/components/overview/Incidents/Operational-Incidents";
import { ExecutiveInsights } from "@/components/overview/Insights/Executive-Insight";
import { RevenueByCategory } from "@/components/overview/Revenue-By-Category";
import { ConversionFunnel } from "@/components/overview/Conversions/Conversion-Funnel";
import { TopVelocityMerchandise } from "@/components/overview/Commerce/Top-Velocity-Merchandise";
import { LiveStorefrontTelemetry } from "@/components/overview/Telemetry/Live-Storefront-Telemetry";

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <OverviewHeader />
        <OverviewFilters />
      </Suspense>

      <OverviewKpiGrid />

      <OperationalIncidents />

      <div className="grid min-h-0 items-stretch gap-4 xl:grid-cols-[1.35fr_1fr] xl:grid-rows-[480px]">
        <RevenueOrdersChart />
        <ExecutiveInsights />
      </div>

      <div className="grid items-stretch gap-4 xl:grid-cols-[1.35fr_1fr]">
        <ConversionFunnel />
        <RevenueByCategory />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[1.35fr_1fr]">
        <TopVelocityMerchandise />
        <LiveStorefrontTelemetry />
      </div>
    </div>
  );
}

