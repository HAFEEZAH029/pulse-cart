"use client";

import { useCallback, useMemo } from "react";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

import type {
  AnalyticsFilters,
  ComparePeriod,
  DateRange,
} from "./types";

import {
  getMainPeriod,
  isDateKey,
  getComparisonPeriod,
  validateComparisonPeriod,
} from "./date-utils";

const defaults: AnalyticsFilters = {
  dateRange: "today",
  comparePeriod: "previous-period",
  region: "all",
  channel: "all",
  category: "all",
};

const validDateRanges: DateRange[] = [
  "today",
  "last10days",
  "thisMonth",
  "lastWeek",
  "custom",
];

const validComparePeriods: ComparePeriod[] = [
  "previous-period",
  "same-period-last-week",
  "same-period-last-month",
  "custom",
];

function validDate(value: string | null): string | undefined {
  return value && isDateKey(value) ? value : undefined;
}

export function useOverviewFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawRange = searchParams.get("range") as DateRange | null;
  const rawCompare = searchParams.get("compare") as ComparePeriod | null;

  const filters = useMemo<AnalyticsFilters>(() => ({
    dateRange:
      rawRange && validDateRanges.includes(rawRange)
        ? rawRange
        : defaults.dateRange,

    comparePeriod:
      rawCompare && validComparePeriods.includes(rawCompare)
        ? rawCompare
        : defaults.comparePeriod,

    startDate: validDate(searchParams.get("start")),
    endDate: validDate(searchParams.get("end")),
    compareStartDate: validDate(searchParams.get("compareStart")),
    compareEndDate: validDate(searchParams.get("compareEnd")),

    region: searchParams.get("region") || defaults.region,
    channel: searchParams.get("channel") === "mobile-app" ? "mobile" : searchParams.get("channel") || defaults.channel,
    category: searchParams.get("category") || defaults.category,
  }), [rawRange, rawCompare, searchParams]);

  const updateFilters = useCallback(
    (updates: Partial<AnalyticsFilters>) => {
      const params = new URLSearchParams(searchParams.toString());
      const next = { ...filters, ...updates };

      // A predefined comparison may no longer fit after a main-range change.
      // Keep user-entered comparison dates, but normalize invalid presets.
      const main = getMainPeriod(next.dateRange, next.startDate, next.endDate);
      if (main && next.comparePeriod !== "custom") {
        const comparison = getComparisonPeriod(next.comparePeriod, main);
        if (!comparison || validateComparisonPeriod(main, comparison)) {
          next.comparePeriod = "previous-period";
          next.compareStartDate = undefined;
          next.compareEndDate = undefined;
        }
      }

      params.set("range", next.dateRange);
      params.set("compare", next.comparePeriod);
      params.set("region", next.region);
      params.set("channel", next.channel);
      params.set("category", next.category);

      const dateParams = [
        ["start", next.dateRange === "custom" ? next.startDate : undefined],
        ["end", next.dateRange === "custom" ? next.endDate : undefined],
        [
          "compareStart",
          next.comparePeriod === "custom"
            ? next.compareStartDate
            : undefined,
        ],
        [
          "compareEnd",
          next.comparePeriod === "custom"
            ? next.compareEndDate
            : undefined,
        ],
      ] as const;

      dateParams.forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });

      router.replace(`${pathname}?${params.toString()}`, {
        scroll: false,
      });
    },
    [filters, pathname, router, searchParams]
  );

 const applyMainRange = useCallback(
  (startDate: string, endDate: string): string | null => {
    const mainPeriod = getMainPeriod(
      "custom",
      startDate,
      endDate
    );

    if (!mainPeriod) {
      return "Choose a valid date range that does not extend into the future.";
    }

    updateFilters({
      dateRange: "custom",
      startDate,
      endDate,
    });

    return null;
  },
  [updateFilters]
 );

  const applyCompareRange = useCallback(
    (startDate: string, endDate: string): string | null => {
      const mainPeriod = getMainPeriod(
        filters.dateRange,
        filters.startDate,
        filters.endDate
      );

      if (!mainPeriod) {
        return "Complete your main date range first.";
      }

      const comparisonPeriod = getComparisonPeriod(
        "custom",
        mainPeriod,
        startDate,
        endDate
      );

      if (!comparisonPeriod) {
        return "Choose valid comparison dates.";
      }

      const error = validateComparisonPeriod(
        mainPeriod,
        comparisonPeriod
      );

      if (error) return error;

      updateFilters({
        comparePeriod: "custom",
        compareStartDate: startDate,
        compareEndDate: endDate,
      });

      return null;
    },
    [filters, updateFilters]
  );

  const resetFilters = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  return {
    filters,
    updateFilters,
    applyMainRange,
    applyCompareRange,
    resetFilters,
  };
}

export type OverviewFilterControls = ReturnType<typeof useOverviewFilters>;