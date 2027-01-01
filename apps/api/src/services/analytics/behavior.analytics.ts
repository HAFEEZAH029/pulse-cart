
import type { BehaviorRecords } from "../../repositories/analytics.repository.js";

import { percentage } from "../../utils/analytics-metrics.js";

export function calculateBehavior(
  sessions: BehaviorRecords,
  categoryFilter = "all",
  asOf = new Date(),
) {
  let totalSessions = 0;
  let productViews = 0;
  let addedToCart = 0;
  let checkoutStarted = 0;
  let paidOrders = 0;

  let eligibleCarts = 0;
  let abandonedCarts = 0;

  for (const session of sessions) {
    const events = session.events.filter(
      (event) =>
        categoryFilter === "all" ||
        event.product?.category.name.toLowerCase() ===
          categoryFilter.toLowerCase(),
    );

    if (
      categoryFilter !== "all" &&
      !events.some(
        (event) => event.type === "PRODUCT_VIEWED",
      )
    ) {
      continue;
    }

    totalSessions++;

    const viewed = events.some(
      (event) => event.type === "PRODUCT_VIEWED",
    );

    const added =
      viewed &&
      events.some(
        (event) => event.type === "CART_ITEM_ADDED",
      );

    const checkout =
      added &&
      events.some(
        (event) => event.type === "CHECKOUT_STARTED",
      );

    const paid =
      checkout &&
      events.some(
        (event) => event.type === "PAYMENT_SUCCEEDED",
      );

    if (viewed) productViews++;
    if (added) addedToCart++;
    if (checkout) checkoutStarted++;
    if (paid) paidOrders++;

    const lastActivity = events.reduce(
      (latest, event) =>
        event.occurredAt > latest
          ? event.occurredAt
          : latest,
      session.startedAt,
    );

    const inactive =
      asOf.getTime() - lastActivity.getTime() >=
      30 * 60_000;

    const ended =
      session.endedAt !== null &&
      session.endedAt <= asOf;

    if (added && (paid || ended || inactive)) {
      eligibleCarts++;

      if (!paid) {
        abandonedCarts++;
      }
    }
  }

  const conversionRate = percentage(
    paidOrders,
    totalSessions,
  );

  const cartAbandonment = percentage(
    abandonedCarts,
    eligibleCarts,
  );

  const stages = [
    {
      id: "sessions",
      name: "Total Store Sessions",
      value: totalSessions,
    },
    {
      id: "product-views",
      name: "Product Page Views",
      value: productViews,
    },
    {
      id: "added-to-cart",
      name: "Added to Cart",
      value: addedToCart,
    },
    {
      id: "checkout",
      name: "Checkout Initiated",
      value: checkoutStarted,
    },
    {
      id: "paid-orders",
      name: "Completed & Paid Orders",
      value: paidOrders,
    },
  ];

  return {
    conversionRate,
    cartAbandonment,

    conversionFunnel: {
      overallConversion: conversionRate ?? 0,

      stages: stages.map((stage, index) => {
        const previous =
          index === 0
            ? totalSessions
            : stages[index - 1]!.value;

        const rate =
          percentage(stage.value, previous) ?? 0;

        const next = stages[index + 1];

        const dropoffCount = next
          ? stage.value - next.value
          : 0;

        return {
          ...stage,
          percentageOfPrevious: rate,
          percentageLabel: `${rate.toFixed(1)}%`,

          ...(next && {
            dropoff: {
              count: dropoffCount,
              percentage:
                percentage(
                  dropoffCount,
                  stage.value,
                ) ?? 0,
              description: `Did not reach ${next.name}`,
            },
          }),
        };
      }),
    },
  };
}
