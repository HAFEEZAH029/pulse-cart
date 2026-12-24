
"use client";

import { useCallback } from "react";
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
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return undefined;
  }

  const date = new Date(`${value}T00:00:00`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return undefined;
  }

  return value;
}

export function useOverviewFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawRange = searchParams.get("range") as DateRange | null;
  const rawCompare = searchParams.get("compare") as ComparePeriod | null;

  const filters: AnalyticsFilters = {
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
    channel: searchParams.get("channel") || defaults.channel,
    category: searchParams.get("category") || defaults.category,
  };

  const updateFilters = useCallback(
    (updates: Partial<AnalyticsFilters>) => {
      const params = new URLSearchParams(searchParams.toString());
      const next = { ...filters, ...updates };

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


