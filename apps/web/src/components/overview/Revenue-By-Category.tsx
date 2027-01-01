"use client";

import Link from "next/link";
import type { CategoryRevenueData } from "@/lib/analytics/types";
import {
  Dumbbell,
  Flower2,
  Home,
  Shirt,
  Smartphone,
} from "lucide-react";

const categoryIcons = {
  Electronics: Smartphone,
  "Home & Living": Home,
  "Fashion & Apparel": Shirt,
  "Beauty & Personal Care": Flower2,
  "Sports & Outdoors": Dumbbell,
};

const categoryBarColors = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-5",
  "bg-chart-4",
  "bg-chart-3",
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

const categorySlugs: Record<string, string> = {
  Electronics: "electronics",
  "Home & Living": "home-living",
  "Fashion & Apparel": "fashion-apparel",
  "Beauty & Personal Care": "beauty-personal-care",
  "Sports & Outdoors": "sports-outdoors",
};

export function RevenueByCategory({
  data: categories,
  selectedCategory,
  onCategorySelect,
}: {
  data: CategoryRevenueData[];
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
}) {
  // Net revenue can be negative because of refunds. A proportion bar is
  // meaningful only when every category is non-negative and total > 0.
  const canShowShares =
    categories.every((category) => category.revenue >= 0) &&
    categories.reduce((total, category) => total + category.revenue, 0) > 0;

  return (
    <section
      aria-labelledby="revenue-category-heading"
      className="rounded-lg border bg-card p-4 sm:p-5 xl:flex xl:h-full xl:flex-col"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2
            id="revenue-category-heading"
            className="font-serif text-lg font-bold"
          >
            Revenue by Category
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Select a category to filter the Overview
          </p>
        </div>

        <Link
          href="/dashboard/products"
          className="shrink-0 text-xs font-bold text-primary hover:underline"
        >
          Manage
        </Link>
      </div>

      {categories.length === 0 ? (
        <p className="rounded-md bg-accent/40 p-4 text-center text-sm text-muted-foreground">
          No category revenue for the selected period.
        </p>
      ) : (
      <div className="space-y-4 xl:flex xl:flex-1 xl:flex-col xl:justify-between xl:space-y-0">
        {categories.map((category, index) => {
          const Icon =
            categoryIcons[
              category.category as keyof typeof categoryIcons
            ] ?? Smartphone;

          const slug = categorySlugs[category.category];
          const selected = slug === selectedCategory;
          const share = Math.max(0, Math.min(100, category.percentage));

          return (
            <button
              key={category.category}
              type="button"
              disabled={!slug}
              aria-pressed={selected}
              onClick={() => { if (slug) onCategorySelect(selected ? "all" : slug); }}
              className="w-full rounded-sm text-left enabled:cursor-pointer enabled:hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
            >
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate text-xs font-semibold">
                    {category.category}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-2 text-[10px]">
                  <span className="font-bold text-[13px] text-foreground">
                    {formatCurrency(category.revenue)}
                  </span>
                  {canShowShares && (
                    <span className="font-medium text-muted-foreground">({category.percentage}%)</span>
                  )}
                </div>
              </div>

              {canShowShares && (
              <div
                className="h-2 overflow-hidden rounded-full bg-secondary/30"
                role="img"
                aria-label={`${category.category}: ${category.percentage}% of revenue`}
              >
                <div
                  className={`h-full rounded-full ${categoryBarColors[index % categoryBarColors.length]}`}
                  style={{ width: `${share}%` }}
                />
              </div>
              )}
            </button>
          );
        })}
      </div>
      )}
      {categories.length > 0 && !canShowShares && (
        <p className="mt-3 text-[11px] text-muted-foreground">
          Revenue shares are unavailable when net revenue is non-positive or includes negative categories.
        </p>
      )}
    </section>
  );
}
