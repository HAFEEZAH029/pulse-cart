
import { queryOptions } from "@tanstack/react-query";
import {AnalyticsFilters} from "./types";
import {serializeAnalyticsFilters, fetchOverviewAnalytics} from "./api";
import { ApiError } from "../api/client";

export const overviewQueryOptions = (filters: AnalyticsFilters) =>
  queryOptions({
    queryKey: ["analytics", "overview", serializeAnalyticsFilters(filters)],
    queryFn: async ({signal}) => fetchOverviewAnalytics(filters, signal),
    staleTime: 30_000,

    gcTime: 5 * 60_000,

    refetchOnWindowFocus: true,

    retry: (failureCount, error) => {
      if (
        error instanceof ApiError &&
        error.status >= 400 &&
        error.status < 500
      ) {
        return false;
      }

      return failureCount < 2;
    },
  });
