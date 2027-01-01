
import type { CommerceRecords } from "../../repositories/analytics.repository.js";
import type { DateInterval } from "../../utils/analytics-dates.js";

import { round, percentage } from "../../utils/analytics-metrics.js";

type ProductAggregate = {
  id: string;
  name: string;
  sku: string;
  category: string;
  revenue: number;
  units: number;
  stockCount: number;
  reorderThreshold: number;
};

type CategoryAggregate = {
  category: string;
  revenue: number;
  orderIds: Set<string>;
};

function isWithin(
  date: Date | null,
  interval: DateInterval,
) {
  return (
    date !== null &&
    date >= interval.start &&
    date < interval.end
  );
}

export function calculateCommerce(
  records: CommerceRecords,
  interval: DateInterval,
  categoryFilter = "all",
) {
  let revenue = 0;
  let orderCount = 0;

  const products = new Map<string, ProductAggregate>();
  const categories = new Map<string, CategoryAggregate>();

  const transactions: {
    timestamp: Date;
    revenue: number;
    orders: number;
  }[] = [];

  for (const order of records) {
    const selectedItems = order.items.filter(
      (item) =>
        categoryFilter === "all" ||
        item.product.category.name.toLowerCase() ===
          categoryFilter.toLowerCase(),
    );

    const subtotal = order.items.reduce(
      (sum, item) =>
        sum + Number(item.unitPrice) * item.quantity,
      0,
    );

    if (subtotal <= 0 || !selectedItems.length) {
      continue;
    }

    const selectedSubtotal = selectedItems.reduce(
      (sum, item) =>
        sum + Number(item.unitPrice) * item.quantity,
      0,
    );

    const scopeShare = selectedSubtotal / subtotal;

    let orderRevenue = 0;
    let paidInPeriod = false;

    for (const payment of order.payments) {
      if (
        ["SUCCEEDED", "REFUNDED"].includes(payment.status) &&
        isWithin(payment.paidAt, interval)
      ) {
        const amount = Number(payment.amount);

        transactions.push({
          timestamp: payment.paidAt!,
          revenue: amount * scopeShare,
          orders: paidInPeriod ? 0 : 1,
        });

        paidInPeriod = true;
        orderRevenue += amount;
      }

      for (const refund of payment.refunds) {
        const amount = Number(refund.amount);

        orderRevenue -= amount;

        if (refund.refundedAt) {
          transactions.push({
            timestamp: refund.refundedAt,
            revenue: -amount * scopeShare,
            orders: 0,
          });
        }
      }
    }

    revenue += orderRevenue * scopeShare;

    if (paidInPeriod) {
      orderCount++;
    }

    for (const item of selectedItems) {
      const product = item.product;

      const itemShare =
        (Number(item.unitPrice) * item.quantity) /
        subtotal;

      const itemRevenue = orderRevenue * itemShare;

      const productAggregate =
        products.get(product.id) ?? {
          id: product.id,
          name: product.name,
          sku: product.sku,
          category: product.category.name,
          revenue: 0,
          units: 0,
          stockCount: product.stockQuantity,
          reorderThreshold: product.reorderThreshold,
        };

      productAggregate.revenue += itemRevenue;

      if (paidInPeriod) {
        productAggregate.units += item.quantity;
      }

      products.set(product.id, productAggregate);

      const categoryName = product.category.name;

      const categoryAggregate =
        categories.get(categoryName) ?? {
          category: categoryName,
          revenue: 0,
          orderIds: new Set<string>(),
        };

      categoryAggregate.revenue += itemRevenue;

      if (paidInPeriod) {
        categoryAggregate.orderIds.add(order.id);
      }

      categories.set(categoryName, categoryAggregate);
    }
  }

  return {
    revenue: round(revenue),
    orders: orderCount,

    averageOrderValue:
      orderCount > 0
        ? round(revenue / orderCount)
        : null,

    products,
    transactions,

    categoryRevenue: Array.from(categories.values())
      .map((category) => ({
        category: category.category,
        revenue: round(category.revenue),
        percentage:
          percentage(category.revenue, revenue) ?? 0,
        orders: category.orderIds.size,
      }))
      .sort((a, b) => b.revenue - a.revenue),
  };
}

export type CommerceAnalytics = ReturnType<
  typeof calculateCommerce
>;


export function buildRevenueChart(
  current: CommerceAnalytics,
  previous: CommerceAnalytics,
  currentInterval: DateInterval,
  previousInterval: DateInterval,
) {
  const duration =
    currentInterval.end.getTime() -
    currentInterval.start.getTime();

  const dayMs = 86_400_000;

  const bucketSize =
    duration <= dayMs
      ? 3 * 60 * 60_000
      : Math.max(
          dayMs,
          Math.ceil(duration / dayMs / 31) * dayMs,
        );

  const bucketCount = Math.ceil(duration / bucketSize);

  const buckets = Array.from(
    { length: bucketCount },
    (_, index) => {
      const date = new Date(
        currentInterval.start.getTime() +
          index * bucketSize,
      );

      return {
        time:
          duration <= dayMs
            ? date.toISOString().slice(11, 16)
            : date.toISOString().slice(0, 10),

        revenue: 0,
        orders: 0,
        previousRevenue: 0,
        previousOrders: 0,
      };
    },
  );

  function populate(
    analytics: CommerceAnalytics,
    interval: DateInterval,
    comparison: boolean,
  ) {
    for (const transaction of analytics.transactions) {
      const index = Math.floor(
        (transaction.timestamp.getTime() -
          interval.start.getTime()) /
          bucketSize,
      );

      const bucket = buckets[index];

      if (!bucket) continue;

      if (comparison) {
        bucket.previousRevenue += transaction.revenue;
        bucket.previousOrders += transaction.orders;
      } else {
        bucket.revenue += transaction.revenue;
        bucket.orders += transaction.orders;
      }
    }
  }

  populate(current, currentInterval, false);
  populate(previous, previousInterval, true);

  return buckets.map((bucket) => ({
    ...bucket,
    revenue: round(bucket.revenue),
    previousRevenue: round(bucket.previousRevenue),
  }));
}

export function buildTopProducts(
  current: CommerceAnalytics,
  previous: CommerceAnalytics,
) {
  return Array.from(current.products.values())
    .filter((product) => product.units > 0)
    .sort((a, b) => b.units - a.units)
    .slice(0, 5)
    .map((product) => {
      const previousRevenue =
        previous.products.get(product.id)?.revenue ?? 0;

      const stockStatus =
        product.stockCount <=
        Math.floor(product.reorderThreshold / 2)
          ? ("critical" as const)
          : product.stockCount <= product.reorderThreshold
            ? ("low" as const)
            : ("healthy" as const);

      return {
        id: product.id,
        name: product.name,
        sku: product.sku,
        category: product.category,
        netRevenue: round(product.revenue),
        units: product.units,
        stockCount: product.stockCount,
        stockStatus,

        revenueChange:
          previousRevenue !== 0
            ? round(
                ((product.revenue - previousRevenue) /
                  Math.abs(previousRevenue)) *
                  100,
              )
            : null,
      };
    });
}
