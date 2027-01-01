
import { prisma } from "../lib/prisma.js";

import type { Prisma } from "../../generated/prisma/client.js";
import type { AnalyticsFilters } from "../schemas/analytics.schema.js";
import type { DateInterval } from "../utils/analytics-dates.js";

function getOrderScope(
  filters: AnalyticsFilters,
): Prisma.OrderWhereInput {
  return {
    currency: "USD",

    ...(filters.region !== "all" && {
      region: filters.region,
    }),

    ...(filters.channel !== "all" && {
      channel: filters.channel,
    }),

    ...(filters.category !== "all" && {
      items: {
        some: {
          product: {
            category: {
              name: {
                equals: filters.category,
                mode: "insensitive",
              },
            },
          },
        },
      },
    }),
  };
}

export function getSessionScope(
  filters: AnalyticsFilters,
): Prisma.StoreSessionWhereInput {
  return {
    ...(filters.region !== "all" && {
      region: filters.region,
    }),

    ...(filters.channel !== "all" && {
      channel: filters.channel,
    }),
  };
}

export async function getCommerceRecords(
  filters: AnalyticsFilters,
  interval: DateInterval,
) {
  const timeFilter = {
    gte: interval.start,
    lt: interval.end,
  };

  return prisma.order.findMany({
    where: {
      ...getOrderScope(filters),

      payments: {
        some: {
          OR: [
            {
              paidAt: timeFilter,
              status: {
                in: ["SUCCEEDED", "REFUNDED"],
              },
            },
            {
              refunds: {
                some: {
                  status: "SUCCEEDED",
                  refundedAt: timeFilter,
                },
              },
            },
          ],
        },
      },
    },

    include: {
      items: {
        include: {
          product: {
            include: {
              category: true,
            },
          },
        },
      },

      payments: {
        include: {
          refunds: {
            where: {
              status: "SUCCEEDED",
              refundedAt: timeFilter,
            },
          },
        },
      },
    },
  });
}

export async function getBehaviorRecords(
  filters: AnalyticsFilters,
  interval: DateInterval,
) {
  return prisma.storeSession.findMany({
    where: {
      ...getSessionScope(filters),

      startedAt: {
        gte: interval.start,
        lt: interval.end,
      },
    },

    include: {
      events: {
        where: {
          occurredAt: {
            lt: interval.end,
          },
        },
        include: {
          product: {
            include: {
              category: true,
            },
          },
        },
        orderBy: {
          occurredAt: "asc",
        },
      },
    },
  });
}

export async function getActiveSessions(
  filters: AnalyticsFilters,
  now: Date,
) {
  return prisma.storeSession.findMany({
    where: {
      ...getSessionScope(filters),

      startedAt: {
        lte: now,
      },

      lastActivityAt: {
        gte: new Date(now.getTime() - 5 * 60_000),
        lte: now,
      },

      endedAt: null,

      ...(filters.category !== "all" && {
        events: {
          some: {
            product: {
              category: {
                name: {
                  equals: filters.category,
                  mode: "insensitive",
                },
              },
            },
          },
        },
      }),
    },

    select: {
      id: true,
      device: true,
    },
  });
}

export type CommerceRecords = Awaited<
  ReturnType<typeof getCommerceRecords>
>;

export type BehaviorRecords = Awaited<
  ReturnType<typeof getBehaviorRecords>
>;
