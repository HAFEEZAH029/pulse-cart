import { z } from "zod";

// The public API accepts stable category slugs; normalize once at its boundary
// because the current database stores category names, not slugs.
const categoryNames: Record<string, string> = {
  all: "all",
  electronics: "Electronics",
  "home-living": "Home & Living",
  "fashion-apparel": "Fashion & Apparel",
  "beauty-personal-care": "Beauty & Personal Care",
  "sports-outdoors": "Sports & Outdoors",
};

export const analyticsFiltersSchema = z
  .object({
    dateRange: z
      .enum(["today", "last10days", "thisMonth", "lastWeek", "custom"])
      .default("today"),
    comparePeriod: z
      .enum(["previous-period", "same-period-last-week", "same-period-last-month", "custom"])
      .default("previous-period"),

    startDate: z.iso.date().optional(),
    endDate: z.iso.date().optional(),
    compareStartDate: z.iso.date().optional(),
    compareEndDate: z.iso.date().optional(),

    region: z
      .enum(["all", "north-america", "europe", "asia-pacific", "latin-america", "middle-east-africa"])
      .default("all"),
    channel: z.enum(["all", "web", "mobile"]).default("all"),
    category: z
      .enum(["all", "electronics", "home-living", "fashion-apparel", "beauty-personal-care", "sports-outdoors"])
      .default("all")
      .transform((slug) => categoryNames[slug]!),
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
      if (!filters.compareStartDate || !filters.compareEndDate) {
        ctx.addIssue({
          code: "custom",
          path: ["compareStartDate"],
          message: "Custom comparison requires start and end dates.",
        });
      } else if (filters.compareStartDate > filters.compareEndDate) {
        ctx.addIssue({
          code: "custom",
          path: ["compareEndDate"],
          message: "Comparison end date cannot precede start date.",
        });
      }
    }
    // resolveAnalyticsDates independently checks duration, overlap and future dates,
    // including today's one-day comparison (identical start and end dates).
  });

export type AnalyticsFilters = z.infer<typeof analyticsFiltersSchema>;
