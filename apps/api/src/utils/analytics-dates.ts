
import type { AnalyticsFilters } from "../schemas/analytics.schema.js";

export type DateInterval = {
  start: Date;
  end: Date;
};

const DAY_MS = 86_400_000;

export class AnalyticsDateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AnalyticsDateError";
  }
}

function startOfDay(date: Date): Date {
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
    ),
  );
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

function parseDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function subtractMonth(date: Date): Date {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();

  const lastDayOfPreviousMonth = new Date(
    Date.UTC(year, month, 0),
  ).getUTCDate();

  return new Date(
    Date.UTC(
      year,
      month - 1,
      Math.min(date.getUTCDate(), lastDayOfPreviousMonth),
    ),
  );
}

function getCurrentInterval(
  filters: AnalyticsFilters,
  now: Date,
): DateInterval {
  const today = startOfDay(now);
  const tomorrow = addDays(today, 1);

  switch (filters.dateRange) {
    case "today":
      return {
        start: today,
        end: tomorrow,
      };

    case "last10days":
      return {
        start: addDays(today, -9),
        end: tomorrow,
      };

    case "thisMonth":
      return {
        start: new Date(
          Date.UTC(
            today.getUTCFullYear(),
            today.getUTCMonth(),
            1,
          ),
        ),
        end: tomorrow,
      };

    case "lastWeek": {
      const daysSinceMonday =
        (today.getUTCDay() + 6) % 7;

      const thisMonday = addDays(today, -daysSinceMonday);

      return {
        start: addDays(thisMonday, -7),
        end: thisMonday,
      };
    }

    case "custom":
      return {
        start: parseDate(filters.startDate!),
        end: addDays(parseDate(filters.endDate!), 1),
      };
  }
}

function getComparisonInterval(
  filters: AnalyticsFilters,
  current: DateInterval,
): DateInterval {
  const duration =
    current.end.getTime() - current.start.getTime();

  switch (filters.comparePeriod) {
    case "previous-period":
      return {
        start: new Date(current.start.getTime() - duration),
        end: new Date(current.start),
      };

    case "same-period-last-week":
      return {
        start: addDays(current.start, -7),
        end: addDays(current.end, -7),
      };

    case "same-period-last-month": {
      const start = subtractMonth(current.start);

      return {
        start,
        end: new Date(start.getTime() + duration),
      };
    }

    case "custom":
      return {
        start: parseDate(filters.compareStartDate!),
        end: addDays(
          parseDate(filters.compareEndDate!),
          1,
        ),
      };
  }
}

export function resolveAnalyticsDates(
  filters: AnalyticsFilters,
  now = new Date(),
) {
  const current = getCurrentInterval(filters, now);
  const comparison = getComparisonInterval(filters, current);

  const currentDuration =
    current.end.getTime() - current.start.getTime();

  const comparisonDuration =
    comparison.end.getTime() - comparison.start.getTime();

  if (current.start >= current.end) {
    throw new AnalyticsDateError("Invalid current date range.");
  }

  if (current.end > addDays(startOfDay(now), 1)) {
    throw new AnalyticsDateError(
      "Date range cannot extend into future calendar days.",
    );
  }

  if (currentDuration !== comparisonDuration) {
    throw new AnalyticsDateError(
      "Comparison period must have the same duration as the selected date range.",
    );
  }

  if (comparison.end > current.start) {
    throw new AnalyticsDateError(
      "Comparison period must precede and not overlap the selected date range.",
    );
  }

  return {
    current,
    comparison,
  };
}
