
"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Dumbbell,
  Flower2,
  Home,
  Shirt,
  Smartphone,
} from "lucide-react";
import { overviewQueryOptions } from "@/lib/analytics/queries";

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

export function RevenueByCategory() {
  const { data, isPending, isError } = useQuery(
    overviewQueryOptions()
  );

  if (isPending) {
    return (
      <section className="rounded-lg border bg-card p-4 sm:p-5">
        <div className="mb-5 h-6 w-40 animate-pulse rounded bg-muted" />
        <div className="space-y-5">
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="space-y-2">
              <div className="h-3 w-full animate-pulse rounded bg-muted" />
              <div className="h-2 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="rounded-lg border bg-card p-4 sm:p-5">
        <h2 className="font-serif text-lg font-bold">
          Revenue by Category
        </h2>
        <p className="mt-3 text-sm text-destructive">
          Unable to load category revenue.
        </p>
      </section>
    );
  }

  const categories = data.categoryRevenue;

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
            Click a category to filter overview telemetry
          </p>
        </div>

        <Link
          href="/dashboard/products"
          className="shrink-0 text-xs font-bold text-primary hover:underline"
        >
          Manage
        </Link>
      </div>

      <div className="space-y-4 xl:flex xl:flex-1 xl:flex-col xl:justify-between xl:space-y-0">
        {categories.map((category, index) => {
          const Icon =
            categoryIcons[
              category.category as keyof typeof categoryIcons
            ] ?? Smartphone;

          return (
            <div key={category.category} className="cursor-pointer">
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
                  <span className="font-medium text-muted-foreground">
                    ({category.percentage}%)
                  </span>
                </div>
              </div>

              <div
                className="h-2 overflow-hidden rounded-full bg-secondary/30"
                role="img"
                aria-label={`${category.category}: ${category.percentage}% of revenue`}
              >
                <div
                  className={`h-full rounded-full ${categoryBarColors[index % categoryBarColors.length]}`}
                  style={{ width: `${category.percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
