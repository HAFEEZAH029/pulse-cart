
import { prisma } from "../../lib/prisma.js";

import type { AnalyticsFilters } from "../../schemas/analytics.schema.js";

import type {
  OverviewAnalytics,
  KpiMetric,
  TelemetryEventType,
  IncidentSeverity,
  IncidentStatus,
} from "../../types/analytics.types.js";

import {
  getCommerceRecords,
  getBehaviorRecords,
  getActiveSessions,
} from "../../repositories/analytics.repository.js";

import {
  calculateCommerce,
  buildRevenueChart,
  buildTopProducts,
} from "./commerce.analytics.js";

import { calculateBehavior } from "./behavior.analytics.js";

import { resolveAnalyticsDates } from "../../utils/analytics-dates.js";

import { calculateMetric } from "../../utils/analytics-metrics.js";

export async function getOverviewAnalytics(
  filters: AnalyticsFilters,
): Promise<OverviewAnalytics> {
  const now = new Date();
  const updatedAt = now.toISOString();

  const { current, comparison } =
    resolveAnalyticsDates(filters, now);

  // Compare equivalent elapsed time for ongoing periods.
  const elapsed = Math.max(
  0,
  Math.min(
    current.end.getTime() - current.start.getTime(),
    now.getTime() - current.start.getTime(),
  ),
);

  const currentQuery = {
    start: current.start,
    end: new Date(current.start.getTime() + elapsed),
  };

  const comparisonQuery = {
    start: comparison.start,
    end: new Date(comparison.start.getTime() + elapsed),
  };

  const [
    currentRecords,
    previousRecords,
    currentSessions,
    previousSessions,
    activeSessions,
    incidents,
    telemetry,
  ] = await Promise.all([
    getCommerceRecords(filters, currentQuery),

    getCommerceRecords(filters, comparisonQuery),

    getBehaviorRecords(filters, currentQuery),

    getBehaviorRecords(filters, comparisonQuery),

    getActiveSessions(filters, now),

    prisma.operationalIncident.findMany({
      orderBy: { detectedAt: "desc" },
      take: 5,
    }),

    prisma.storeEvent.findMany({
      where: {
        type: {
          in: [
            "PAYMENT_SUCCEEDED",
            "PAYMENT_FAILED",
            "INVENTORY_UPDATED",
            "REFUND_COMPLETED",
          ],
        },
        occurredAt: {
          lte: now,
        },
      },
      include: {
        order: true,
        product: true,
      },
      orderBy: {
        occurredAt: "desc",
      },
      take: 10,
    }),
  ]);

  const commerce = calculateCommerce(
    currentRecords,
    currentQuery,
    filters.category,
  );

  const previousCommerce = calculateCommerce(
    previousRecords,
    comparisonQuery,
    filters.category,
  );

  const behavior = calculateBehavior(
    currentSessions,
    filters.category,
    currentQuery.end,
  );

  const previousBehavior = calculateBehavior(
    previousSessions,
    filters.category,
    comparisonQuery.end,
  );

  const metrics: KpiMetric[] = [
    {
      id: "revenue",
      label: "Net Revenue",
      unit: "currency",
      statusLabel: "Updated",
      metric: calculateMetric(
        commerce.revenue,
        previousCommerce.revenue,
        updatedAt,
      ),
    },
    {
      id: "orders",
      label: "Total Orders",
      unit: "number",
      statusLabel: "Updated",
      metric: calculateMetric(
        commerce.orders,
        previousCommerce.orders,
        updatedAt,
      ),
    },
    {
      id: "average-order-value",
      label: "Average Order Value",
      shortLabel: "AVG ORDER VA..",
      unit: "currency",
      statusLabel: "Updated",
      metric: calculateMetric(
        commerce.averageOrderValue,
        previousCommerce.averageOrderValue,
        updatedAt,
      ),
    },
    {
      id: "conversion",
      label: "Conversion Rate",
      shortLabel: "CONV. RATE",
      unit: "percentage",
      statusLabel: "Updated",
      metric: calculateMetric(
        behavior.conversionRate,
        previousBehavior.conversionRate,
        updatedAt,
      ),
    },
    {
      id: "active-shoppers",
      label: "Active Shoppers",
      shortLabel: "ACTIVE SHO..",
      unit: "number",
      statusLabel: "5m roll",
      metric: calculateMetric(
        activeSessions.length,
        null,
        updatedAt,
      ),
      breakdown: [
        {
          label: "Mobile",
          value: activeSessions.filter(
            (session) => session.device === "MOBILE",
          ).length,
        },
        {
          label: "Desktop",
          value: activeSessions.filter(
            (session) => session.device === "DESKTOP",
          ).length,
        },
        {
          label: "Other",
          value: activeSessions.filter(
            (session) =>
              !["MOBILE", "DESKTOP"].includes(
                session.device,
              ),
          ).length,
        },
      ],
    },
    {
      id: "cart-abandonment",
      label: "Cart Abandonment",
      shortLabel: "CART ABAND.",
      unit: "percentage",
      statusLabel: "Updated",
      metric: calculateMetric(
        behavior.cartAbandonment,
        previousBehavior.cartAbandonment,
        updatedAt,
        "lower",
      ),
    },
  ];

  const telemetryTypes: Record<
    string,
    TelemetryEventType
  > = {
    PAYMENT_SUCCEEDED: "order",
    PAYMENT_FAILED: "payment-error",
    INVENTORY_UPDATED: "inventory",
    REFUND_COMPLETED: "refund",
  };

  const telemetryTitles: Record<string, string> = {
    PAYMENT_SUCCEEDED: "Payment completed",
    PAYMENT_FAILED: "Payment failed",
    INVENTORY_UPDATED: "Inventory updated",
    REFUND_COMPLETED: "Refund completed",
  };

  return {
    metrics,

    revenueChart: buildRevenueChart(
      commerce,
      previousCommerce,
      currentQuery,
      comparisonQuery,
    ),

    categoryRevenue: commerce.categoryRevenue,

    conversionFunnel: behavior.conversionFunnel,

    topProducts: buildTopProducts(
      commerce,
      previousCommerce,
    ),

    incidents: incidents.map((incident) => ({
      id: incident.id,
      title: incident.title,
      description: incident.description,
      severity:
        incident.severity.toLowerCase() as IncidentSeverity,
      affectedArea: incident.affectedArea,
      impact: incident.impact,
      status:
        incident.status.toLowerCase() as IncidentStatus,
      detectedAt: incident.detectedAt.toISOString(),
    })),

    executiveInsight: null,

    liveTelemetry: telemetry.map((event) => ({
      id: event.id,
      timestamp: event.occurredAt.toISOString(),
      type: telemetryTypes[event.type]!,
      title: telemetryTitles[event.type]!,
      description: [
        event.order?.orderNumber,
        event.product?.name,
      ]
        .filter(Boolean)
        .join(" · ") || "Storefront activity",
    })),
  };
}

