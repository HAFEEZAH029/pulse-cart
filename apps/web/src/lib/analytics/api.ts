
import { apiFetch } from "@/lib/api/client";

import type {
  AnalyticsFilters,
  OverviewAnalytics,
} from "./types";

export function serializeAnalyticsFilters(
  filters: AnalyticsFilters,
) {
  const params = new URLSearchParams({
    dateRange: filters.dateRange,
    comparePeriod: filters.comparePeriod,
    region: filters.region,
    channel: filters.channel,
    category: filters.category,
  });

  if (filters.dateRange === "custom") {
    if (filters.startDate) {
      params.set("startDate", filters.startDate);
    }

    if (filters.endDate) {
      params.set("endDate", filters.endDate);
    }
  }

  if (filters.comparePeriod === "custom") {
    if (filters.compareStartDate) {
      params.set("compareStartDate", filters.compareStartDate);
    }

    if (filters.compareEndDate) {
      params.set("compareEndDate", filters.compareEndDate);
    }
  }

  return params.toString();
}

export function fetchOverviewAnalytics(
  filters: AnalyticsFilters,
  signal?: AbortSignal,
) {
  const query = serializeAnalyticsFilters(filters);

  return apiFetch<OverviewAnalytics>(
    `/analytics/overview?${query}`,
    { signal },
  );
}
