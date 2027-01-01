"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { OverviewHeader } from "./Overview-Header";
import { OverviewFilters } from "./Filters/Overview-Filters";
import { OverviewKpiGrid } from "./KPI-Grid";
import { RevenueOrdersChart } from "./Revenue-Orders-Chart";
import { OperationalIncidents } from "./Incidents/Operational-Incidents";
import { ExecutiveInsights } from "./Insights/Executive-Insight";
import { RevenueByCategory } from "./Revenue-By-Category";
import { ConversionFunnel } from "./Conversions/Conversion-Funnel";
import { TopVelocityMerchandise } from "./Commerce/Top-Velocity-Merchandise";
import { LiveStorefrontTelemetry } from "./Telemetry/Live-Storefront-Telemetry";
import { useOverviewFilters } from "@/lib/analytics/use-overview-filters";
import { getAnalyticsFilterError } from "@/lib/analytics/date-utils";
import { overviewQueryOptions } from "@/lib/analytics/queries";

export function OverviewClient() {
  const controls = useOverviewFilters();
  const [resetVersion, setResetVersion] = useState(0);
  const filterError = getAnalyticsFilterError(controls.filters);

  const {
    data,
    isPending,
    isError,
    isFetching,
    isPlaceholderData,
    isRefetchError,
    error,
    refetch,
  } = useQuery({
    ...overviewQueryOptions(controls.filters),
    enabled: filterError === null,
    placeholderData: keepPreviousData,
  });

  const resetControls = {
    ...controls,
    resetFilters: () => {
      controls.resetFilters();
      setResetVersion((version) => version + 1);
    },
  };

  const { filters } = controls;
  const mainKey = JSON.stringify([resetVersion, filters.dateRange, filters.startDate, filters.endDate]);
  const compareKey = JSON.stringify([resetVersion, filters.comparePeriod, filters.compareStartDate, filters.compareEndDate]);

  const syncLabel =
    filterError ? "Awaiting valid filters"
    : isRefetchError ? "Refresh failed"
    : isFetching ? "Syncing"
    : isError ? "Unavailable"
    : data ? "Snapshot loaded"
    : "Awaiting data";

  return (
    <div className="space-y-6">
      <OverviewHeader key={mainKey} controls={resetControls} syncLabel={syncLabel} />
      <OverviewFilters key={compareKey} controls={resetControls} />

      {filterError ? (
        <p role="status" className="rounded-lg border bg-accent/40 p-3 text-xs text-muted-foreground">
          {filterError} {data && "Showing the last available results."}
        </p>
      ) : isPlaceholderData ? (
        <p role="status" className="text-xs text-muted-foreground">
          Updating filters. Showing previous results until the new snapshot loads.
        </p>
      ) : isRefetchError && data ? (
        <p role="status" className="text-xs text-destructive">
          Refresh failed. Showing cached results.{" "}
          <button type="button" className="underline" onClick={() => void refetch()}>
            Retry
          </button>
        </p>
      ) : null}

      {data ? (
        <>
          <OverviewKpiGrid metrics={data.metrics} revenueChart={data.revenueChart} />
          <OperationalIncidents incidents={data.incidents} />
          <div className="grid min-h-0 items-stretch gap-4 xl:grid-cols-[1.35fr_1fr] xl:grid-rows-[480px]">
            <RevenueOrdersChart data={data.revenueChart} metrics={data.metrics} />
            <ExecutiveInsights insight={data.executiveInsight} />
          </div>
          <div className="grid items-stretch gap-4 xl:grid-cols-[1.35fr_1fr]">
            <ConversionFunnel data={data.conversionFunnel} />
            <RevenueByCategory
              data={data.categoryRevenue}
              selectedCategory={filters.category}
              onCategorySelect={(category) => controls.updateFilters({ category })}
            />
          </div>
          <div className="grid items-stretch gap-4 xl:grid-cols-[1.35fr_1fr] xl:grid-rows-[440px]">
            <TopVelocityMerchandise products={data.topProducts} />
            <LiveStorefrontTelemetry events={data.liveTelemetry} />
          </div>
        </>
      ) : filterError ? null : isPending ? (
        <div role="status" aria-label="Loading overview analytics" className="space-y-4">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-6">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-36 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
          <div className="h-32 animate-pulse rounded-lg bg-muted" />
          <div className="h-80 animate-pulse rounded-lg bg-muted" />
        </div>
      ) : isError ? (
        <div role="alert" className="rounded-lg border bg-card p-6">
          <h2 className="font-semibold">Unable to load analytics</h2>
          <p className="mt-2 text-sm text-muted-foreground">{error?.message ?? "Request failed."}</p>
          <button type="button" onClick={() => void refetch()} className="mt-4 rounded-md bg-primary px-4 py-2 text-primary-foreground">
            Try again
          </button>
        </div>
      ) : null}
    </div>
  );
}
