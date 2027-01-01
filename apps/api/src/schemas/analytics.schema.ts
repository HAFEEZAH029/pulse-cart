
import { z } from "zod";

export const analyticsFiltersSchema = z
  .object({
    dateRange: z
      .enum([
        "today",
        "last10days",
        "thisMonth",
        "lastWeek",
        "custom",
      ])
      .default("today"),

    comparePeriod: z
      .enum([
        "previous-period",
        "same-period-last-week",
        "same-period-last-month",
        "custom",
      ])
      .default("previous-period"),

    startDate: z.iso.date().optional(),
    endDate: z.iso.date().optional(),
    compareStartDate: z.iso.date().optional(),
    compareEndDate: z.iso.date().optional(),

    region: z.string().trim().min(1).max(100).default("all"),
    channel: z.string().trim().min(1).max(100).default("all"),
    category: z.string().trim().min(1).max(100).default("all"),
  })
  .superRefine((filters, ctx) => {
    if (filters.dateRange === "custom") {
      if (!filters.startDate || !filters.endDate) {
        ctx.addIssue({
          code: "custom",
          path: ["startDate"],
          message: "Custom date range requires start and end dates.",
        });
      } else if (filters.startDate > filters.endDate) {
        ctx.addIssue({
          code: "custom",
          path: ["endDate"],
          message: "End date cannot precede start date.",
        });
      }
    }

    if (filters.comparePeriod === "custom") {
      if (filters.dateRange === "today") {
        ctx.addIssue({
          code: "custom",
          path: ["comparePeriod"],
          message: "Custom comparison is unavailable for today.",
        });
      }

      if (!filters.compareStartDate || !filters.compareEndDate) {
        ctx.addIssue({
          code: "custom",
          path: ["compareStartDate"],
          message: "Custom comparison requires start and end dates.",
        });
      } else if (
        filters.compareStartDate > filters.compareEndDate
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["compareEndDate"],
          message: "Comparison end date cannot precede start date.",
        });
      }
    }
  });

export type AnalyticsFilters = z.infer<
  typeof analyticsFiltersSchema
>;
