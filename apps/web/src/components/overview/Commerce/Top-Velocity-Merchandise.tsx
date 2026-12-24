
"use client";

import Link from "next/link";
import { ArrowUpRight, Package } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { overviewQueryOptions } from "@/lib/analytics/queries";
import type { ProductStockStatus } from "@/lib/analytics/types";

const stockStyles: Record<ProductStockStatus, string> = {
  healthy: "bg-accent text-primary",
  low: "bg-secondary/30 text-foreground",
  critical: "bg-destructive/10 text-destructive",
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function stockLabel(count: number, status: ProductStockStatus) {
  if (status === "healthy") return `${count} in stock`;
  return `${count} left`;
}

export function TopVelocityMerchandise() {
  const { data, isPending, isError } = useQuery(
    overviewQueryOptions()
  );

  if (isPending) {
    return (
      <section className="rounded-lg border bg-card p-4 sm:p-5">
        <div className="mb-5 h-6 w-48 animate-pulse rounded bg-muted" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-14 animate-pulse rounded bg-muted" />
          ))}
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="rounded-lg border bg-card p-4 sm:p-5">
        <h2 className="font-serif text-lg font-bold">
          Top Velocity Merchandise
        </h2>
        <p className="mt-3 text-sm text-destructive">
          Unable to load product performance.
        </p>
      </section>
    );
  }

  const products = data.topProducts;

  return (
    <section
      aria-labelledby="top-velocity-heading"
      className="min-w-0 rounded-lg border bg-card p-4 sm:p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2
            id="top-velocity-heading"
            className="font-serif text-lg font-bold"
          >
            Top Velocity Merchandise
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Real-time revenue generators ranked by SKU sales volume
          </p>
        </div>

        <Link
          href="/dashboard/products"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary hover:underline"
        >
          All Products
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="rounded-md bg-accent/40 p-4 text-center text-sm text-muted-foreground">
          No product performance data available.
        </p>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-130 text-left">
              <thead>
                <tr className="bg-accent/50 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                  <th className="rounded-l-md px-3 py-2">
                    Product & Category
                  </th>
                  <th className="px-3 py-2 text-right">
                    Net Revenue
                  </th>
                  <th className="px-3 py-2 text-right">
                    Units
                  </th>
                  <th className="rounded-r-md px-3 py-2 text-right">
                    Stock State
                  </th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-border/60 last:border-0"
                  >
                    <td className="px-3 py-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent text-primary">
                          <Package className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold">
                            {product.name}
                          </p>
                          <p className="mt-0.5 text-[10px] text-muted-foreground">
                            {product.category} · {product.sku}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-2.5 text-right text-xs font-bold">
                      {formatCurrency(product.netRevenue)}
                    </td>

                    <td className="px-3 py-2.5 text-right text-xs">
                      {product.units}
                    </td>

                    <td className="px-3 py-2.5 text-right">
                      <span
                        className={`inline-flex rounded-md px-2 py-1 text-[10px] font-semibold ${stockStyles[product.stockStatus]}`}
                      >
                        {stockLabel(product.stockCount, product.stockStatus)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile product cards */}
          <div className="space-y-3 sm:hidden">
            {products.map((product) => (
              <article
                key={product.id}
                className="flex items-center gap-3 border-b border-border/60 pb-3 last:border-0 last:pb-0"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-accent text-primary">
                  <Package className="size-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-xs font-semibold">
                    {product.name}
                  </h3>

                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {product.sku} · {product.units} units
                  </p>

                  <span
                    className={`mt-1 inline-flex rounded px-1.5 py-0.5 text-[9px] font-semibold ${stockStyles[product.stockStatus]}`}
                  >
                    Stock: {product.stockCount} left
                  </span>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-xs font-bold">
                    {formatCurrency(product.netRevenue)}
                  </p>

                  <p
                    className={`mt-1 text-[10px] font-semibold ${
                      product.revenueChange === null
                        ? "text-muted-foreground"
                        : product.revenueChange >= 0
                          ? "text-primary"
                          : "text-destructive"
                    }`}
                  >
                    {product.revenueChange === null
                      ? "Flat"
                      : `${product.revenueChange > 0 ? "+" : ""}${product.revenueChange}%`}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
