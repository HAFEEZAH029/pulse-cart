import type { AnalyticsFilters, ComparePeriod, DateRange } from "./types";

export type DatePeriod = {
  startDate: string;
  endDate: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;

function toUTCDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

export function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = toUTCDate(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDays(date: string, amount: number): string {
  const result = toUTCDate(date);
  result.setUTCDate(result.getUTCDate() + amount);
  return toDateKey(result);
}

function getDuration(period: DatePeriod): number {
  const start = toUTCDate(period.startDate).getTime();
  const end = toUTCDate(period.endDate).getTime();

  return Math.round((end - start) / DAY_MS) + 1;
}

function subtractMonths(date: string, amount: number): string {
  const original = toUTCDate(date);
  const day = original.getUTCDate();

  const target = new Date(
    Date.UTC(
      original.getUTCFullYear(),
      original.getUTCMonth() - amount + 1,
      0
    )
  );

  target.setUTCDate(Math.min(day, target.getUTCDate()));

  return toDateKey(target);
}

function shiftPeriod(
  period: DatePeriod,
  days: number
): DatePeriod {
  return {
    startDate: addDays(period.startDate, days),
    endDate: addDays(period.endDate, days),
  };
}

function shiftPeriodByMonth(
  period: DatePeriod
): DatePeriod {
  const duration = getDuration(period);
  const startDate = subtractMonths(period.startDate, 1);

  return {
    startDate,
    endDate: addDays(startDate, duration - 1),
  };
}

export function getMainPeriod(
  range: DateRange,
  customStart?: string,
  customEnd?: string,
  today = getTodayDateKey()
): DatePeriod | null {
  switch (range) {
    case "today":
      return { startDate: today, endDate: today };

    case "last10days":
      return {
        startDate: addDays(today, -9),
        endDate: today,
      };

    case "thisMonth": {
      const date = toUTCDate(today);

      return {
        startDate: toDateKey(
          new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1))
        ),
        endDate: today,
      };
    }

    case "lastWeek": {
      const date = toUTCDate(today);
      const day = date.getUTCDay();
      const daysSinceMonday = (day + 6) % 7;

      const thisMonday = addDays(today, -daysSinceMonday);

      return {
        startDate: addDays(thisMonday, -7),
        endDate: addDays(thisMonday, -1),
      };
    }

    case "custom":
      if (
        !customStart ||
        !customEnd ||
        !isDateKey(customStart) ||
        !isDateKey(customEnd) ||
        customStart > customEnd ||
        customEnd > today
      ) {
        return null;
      }

      return {
        startDate: customStart,
        endDate: customEnd,
      };
  }
}

export function getComparisonPeriod(
  comparison: ComparePeriod,
  mainPeriod: DatePeriod,
  customStart?: string,
  customEnd?: string
): DatePeriod | null {
  switch (comparison) {
    case "previous-period": {
      const duration = getDuration(mainPeriod);
      const endDate = addDays(mainPeriod.startDate, -1);

      return {
        startDate: addDays(endDate, -(duration - 1)),
        endDate,
      };
    }

    case "same-period-last-week":
      return shiftPeriod(mainPeriod, -7);

    case "same-period-last-month":
      return shiftPeriodByMonth(mainPeriod);

    case "custom":
      if (!customStart || !customEnd || !isDateKey(customStart) || !isDateKey(customEnd) || customStart > customEnd) {
        return null;
      }

      return {
        startDate: customStart,
        endDate: customEnd,
      };
  }
}

export function validateComparisonPeriod(
  mainPeriod: DatePeriod,
  comparisonPeriod: DatePeriod,
  today = getTodayDateKey()
): string | null {
  if (comparisonPeriod.startDate > comparisonPeriod.endDate) {
    return "The comparison end date must be on or after its start date.";
  }

  if (comparisonPeriod.endDate >= mainPeriod.startDate) {
    return "The comparison period must end before the selected date range begins.";
  }

  if (getDuration(mainPeriod) !== getDuration(comparisonPeriod)) {
    return "The comparison period must have the same duration as the selected date range.";
  }

  if (comparisonPeriod.endDate > today) {
    return "Comparison dates cannot be in the future.";
  }

  return null;
}

export function getAnalyticsFilterError(filters: AnalyticsFilters): string | null {
  const main = getMainPeriod(filters.dateRange, filters.startDate, filters.endDate);
  if (!main) return "Complete a valid main date range.";

  const comparison = getComparisonPeriod(
    filters.comparePeriod,
    main,
    filters.compareStartDate,
    filters.compareEndDate,
  );

  if (!comparison) return "Complete a valid comparison period.";

  return validateComparisonPeriod(main, comparison);
}
