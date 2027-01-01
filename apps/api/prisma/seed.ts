
import "dotenv/config";

import { faker } from "@faker-js/faker";
import { prisma } from "../src/lib/prisma.js";
import { randomUUID } from "node:crypto";
import type { Prisma } from "../generated/prisma/client.js";

faker.seed(42);

const CONFIG = {
  historyDays: 90,
  customerCount: 250,
  sessionCount: 6000,
  currency: "USD",
  channels: ["web", "mobile",],
  regions: [
  "north-america",
  "europe",
  "asia-pacific",
  "latin-america",
  "middle-east-africa",
  ],
  viewProbability: 0.65,
  cartProbability: 0.25,
  checkoutProbability: 0.56,
  paymentProbability: 0.54,
  refundProbability: 0.03,
  batchSize: 500,
} as const;

function randomDate(days: number) {
  const now = new Date();

  return faker.date.between({
    from: new Date(
      now.getTime() - days * 24 * 60 * 60 * 1000,
    ),
    to: now,
  });
}

function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * 60_000);
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}


const catalog = [
  {
    category: "Electronics",
    products: [
      { name: "Wireless Headphones", price: 129 },
      { name: "Bluetooth Speaker", price: 79 },
      { name: "Mechanical Keyboard", price: 95 },
      { name: "Portable Charger", price: 39 },
      { name: "Wireless Mouse", price: 45 },
    ],
  },
  {
    category: "Home & Living",
    products: [
      { name: "Ceramic Vase", price: 60 },
      { name: "Cotton Throw Blanket", price: 49 },
      { name: "Minimalist Desk Lamp", price: 85 },
      { name: "Storage Basket", price: 32 },
      { name: "Scented Candle", price: 25 },
    ],
  },
  {
    category: "Fashion & Apparel",
    products: [
      { name: "Merino Wool Cardigan", price: 90 },
      { name: "Classic Cotton Shirt", price: 45 },
      { name: "Everyday Sneakers", price: 110 },
      { name: "Canvas Tote Bag", price: 28 },
      { name: "Relaxed Fit Trousers", price: 65 },
    ],
  },
  {
    category: "Beauty & Personal Care",
    products: [
      { name: "Facial Recovery Serum", price: 45 },
      { name: "Hydrating Cleanser", price: 24 },
      { name: "Daily Moisturizer", price: 35 },
      { name: "Body Care Set", price: 55 },
      { name: "Mineral Sunscreen", price: 29 },
    ],
  },
  {
    category: "Sports & Outdoors",
    products: [
      { name: "Exercise Mat", price: 40 },
      { name: "Resistance Band Set", price: 30 },
      { name: "Insulated Water Bottle", price: 35 },
      { name: "Training Backpack", price: 70 },
      { name: "Adjustable Dumbbell", price: 120 },
    ],
  },
];

async function seedCatalog() {
  for (const [categoryIndex, group] of catalog.entries()) {
    const category = await prisma.category.upsert({
      where: { name: group.category },
      update: {},
      create: { name: group.category },
    });

    const products = group.products.map(
      (product, productIndex) => ({
        sku: `SKU-${categoryIndex + 1}-${productIndex + 1}`,
        name: product.name,
        categoryId: category.id,
        price: product.price,
        cost: roundMoney(
          product.price *
            faker.number.float({ min: 0.35, max: 0.65 }),
        ),
        currency: CONFIG.currency,
        stockQuantity: faker.number.int({
          min: 0,
          max: 200,
        }),
        reorderThreshold: 15,
      }),
    );

    await prisma.product.createMany({
      data: products,
      skipDuplicates: true,
    });
  }

  console.log("Categories and products seeded.");
}


async function seedCustomers() {
  const customers = Array.from(
    { length: CONFIG.customerCount },
    (_, index) => ({
      name: faker.person.fullName(),
      email: `customer-${index + 1}@example.com`,
    }),
  );

  await prisma.customer.createMany({
    data: customers,
    skipDuplicates: true,
  });

  console.log("Customers seeded.");
}


function chance(probability: number) {
  return faker.number.float({ min: 0, max: 1 }) < probability;
}

async function insertInBatches<T>(
  records: T[],
  insert: (batch: T[]) => Promise<unknown>,
) {
  for (
    let index = 0;
    index < records.length;
    index += CONFIG.batchSize
  ) {
    await insert(
      records.slice(index, index + CONFIG.batchSize),
    );
  }
}


async function seedShoppingActivity() {
  const products = await prisma.product.findMany({
    where: { status: "ACTIVE" },
  });

  const customers = await prisma.customer.findMany();

  if (!products.length || !customers.length) {
    throw new Error("Seed catalog and customers first.");
  }

  const existingSession = await prisma.storeSession.findFirst();

  if (existingSession) {
    console.log("Shopping activity already exists. Skipping.");
    return;
  }

  const sessions: Prisma.StoreSessionCreateManyInput[] = [];
  const events: Prisma.StoreEventCreateManyInput[] = [];
  const orders: Prisma.OrderCreateManyInput[] = [];
  const orderItems: Prisma.OrderItemCreateManyInput[] = [];
  const payments: Prisma.PaymentCreateManyInput[] = [];
  const refunds: Prisma.RefundCreateManyInput[] = [];

  const now = new Date();

  for (let index = 0; index < CONFIG.sessionCount; index++) {
    const sessionId = randomUUID();

    // Reserve some sessions for recent activity.
    const isRecent = index >= CONFIG.sessionCount - 30;

    const startedAt = isRecent
      ? addMinutes(now, -faker.number.int({ min: 1, max: 4 }))
      : faker.date.between({
          from: addMinutes(now, -CONFIG.historyDays * 1440),
          to: addMinutes(now, -60),
        });

    const customer = chance(0.7)
      ? faker.helpers.arrayElement(customers)
      : null;

    const channel = faker.helpers.arrayElement(CONFIG.channels);
    const region = faker.helpers.arrayElement(CONFIG.regions);

    const device = faker.helpers.arrayElement(
      ["MOBILE", "DESKTOP", "TABLET"] as const,
    );

    const session: Prisma.StoreSessionCreateManyInput = {
      id: sessionId,
      customerId: customer?.id ?? null,
      channel,
      region,
      device,
      startedAt,
      lastActivityAt: startedAt,
    };

    sessions.push(session);

    let cursor = startedAt;

    function recordEvent(
      type: Prisma.StoreEventCreateManyInput["type"],
      details: Partial<Prisma.StoreEventCreateManyInput> = {},
    ) {
      events.push({
        id: randomUUID(),
        type,
        sessionId,
        aggregateId: sessionId,
        occurredAt: cursor,
        ...details,
      });

      session.lastActivityAt = cursor;
    }

    function advanceTime() {
      cursor = addMinutes(
        cursor,
        faker.number.int({ min: 1, max: 3 }),
      );
    }

    function endSession() {
      session.endedAt = cursor;
      recordEvent("SESSION_ENDED");
    }

    recordEvent("SESSION_STARTED");

    // Recent sessions remain open for active shopper analytics.
    if (isRecent) {
      continue;
    }

    if (!chance(CONFIG.viewProbability)) {
      endSession();
      continue;
    }

    const product = faker.helpers.arrayElement(products);

    advanceTime();

    recordEvent("PRODUCT_VIEWED", {
      productId: product.id,
    });

    if (!chance(CONFIG.cartProbability)) {
      endSession();
      continue;
    }

    const quantity = faker.number.int({ min: 1, max: 3 });

    advanceTime();

    recordEvent("CART_ITEM_ADDED", {
      productId: product.id,
      payload: { quantity },
    });

    if (!chance(CONFIG.checkoutProbability)) {
      endSession();
      continue;
    }

    advanceTime();

    recordEvent("CHECKOUT_STARTED", {
      productId: product.id,
    });

    const orderId = randomUUID();
    const paymentId = randomUUID();

    const subtotal = roundMoney(
      Number(product.price) * quantity,
    );

    const discount = chance(0.2)
      ? roundMoney(subtotal * 0.1)
      : 0;

    const total = roundMoney(subtotal - discount);

    const paymentSucceeded = chance(CONFIG.paymentProbability);

    advanceTime();

    orders.push({
      id: orderId,
      orderNumber: `SEED-${String(index + 1).padStart(6, "0")}`,
      customerId: customer?.id ?? null,
      sessionId,
      status: paymentSucceeded ? "DELIVERED" : "CANCELLED",
      channel,
      region,
      subtotal,
      discount,
      shipping: 0,
      tax: 0,
      total,
      currency: CONFIG.currency,
      createdAt: cursor,
    });

    orderItems.push({
      id: randomUUID(),
      orderId,
      productId: product.id,
      quantity,
      unitPrice: product.price,
      unitCostAtPurchase: product.cost,
      createdAt: cursor,
    });

    recordEvent("ORDER_CREATED", {
      orderId,
      productId: product.id,
      aggregateId: orderId,
    });

    const paymentCreatedAt = cursor;

    advanceTime();

    payments.push({
      id: paymentId,
      orderId,
      amount: total,
      status: paymentSucceeded ? "SUCCEEDED" : "FAILED",
      provider: faker.helpers.arrayElement(["stripe", "paypal"]),
      providerRef: `PAY-${paymentId}`,
      createdAt: paymentCreatedAt,
      paidAt: paymentSucceeded ? cursor : null,
    });

    recordEvent(
      paymentSucceeded ? "PAYMENT_SUCCEEDED" : "PAYMENT_FAILED",
      {
        orderId,
        productId: product.id,
        aggregateId: paymentId,
        payload: {
          paymentId,
          amount: total,
          currency: CONFIG.currency,
        },
      },
    );

    if (paymentSucceeded && chance(CONFIG.refundProbability)) {
      const refundedAt = addMinutes(cursor, 30);

      if (refundedAt <= now) {
        const refundId = randomUUID();
        const amount = roundMoney(total * 0.5);

        refunds.push({
          id: refundId,
          paymentId,
          amount,
          status: "SUCCEEDED",
          reason: "Customer return",
          refundedAt,
          createdAt: refundedAt,
        });

        events.push({
          id: randomUUID(),
          type: "REFUND_COMPLETED",
          orderId,
          productId: product.id,
          aggregateId: refundId,
          occurredAt: refundedAt,
          payload: {
            refundId,
            amount,
            currency: CONFIG.currency,
          },
        });
      }
    }

    endSession();
  }

  await prisma.$transaction(
    async (tx) => {
      await insertInBatches(sessions, (data) =>
        tx.storeSession.createMany({ data }),
      );

      await insertInBatches(orders, (data) =>
        tx.order.createMany({ data }),
      );

      await insertInBatches(orderItems, (data) =>
        tx.orderItem.createMany({ data }),
      );

      await insertInBatches(payments, (data) =>
        tx.payment.createMany({ data }),
      );

      await insertInBatches(refunds, (data) =>
        tx.refund.createMany({ data }),
      );

      await insertInBatches(events, (data) =>
        tx.storeEvent.createMany({ data }),
      );
    },
    { timeout: 120_000 },
  );

  console.table({
    sessions: sessions.length,
    events: events.length,
    orders: orders.length,
    orderItems: orderItems.length,
    payments: payments.length,
    refunds: refunds.length,
  });

  console.log("Historical shopping activity seeded.");
}


async function seedOperationalData() {
  const now = new Date();

  const incidentCount = await prisma.operationalIncident.count();

  if (incidentCount === 0) {
    await prisma.operationalIncident.createMany({
      data: [
        {
          title: "Payment gateway degradation",
          description:
            "Simulated payment gateway reliability incident.",
          severity: "WARNING",
          affectedArea: "Checkout",
          impact: "Payment reliability affected",
          status: "MONITORING",
          detectedAt: addMinutes(now, -25),
        },
        {
          title: "Inventory threshold reached",
          description:
            "Selected products require inventory review.",
          severity: "WARNING",
          affectedArea: "Inventory",
          impact: "Potential stock availability risk",
          status: "INVESTIGATING",
          detectedAt: addMinutes(now, -12),
        },
        {
          title: "Inventory synchronization recovered",
          description:
            "Simulated inventory synchronization restored.",
          severity: "INFO",
          affectedArea: "Inventory",
          impact: "Synchronization restored",
          status: "RESOLVED",
          detectedAt: addMinutes(now, -120),
          resolvedAt: addMinutes(now, -90),
        },
      ],
    });
  }

  const inventoryEvent = await prisma.storeEvent.findFirst({
    where: { type: "INVENTORY_UPDATED" },
  });

  if (!inventoryEvent) {
    const products = await prisma.product.findMany({
      take: 5,
      orderBy: { stockQuantity: "asc" },
    });

    await prisma.storeEvent.createMany({
      data: products.map((product, index) => ({
        type: "INVENTORY_UPDATED",
        productId: product.id,
        aggregateId: product.id,
        occurredAt: addMinutes(now, -(index + 1)),
        payload: {
          sku: product.sku,
          stockQuantity: product.stockQuantity,
          reorderThreshold: product.reorderThreshold,
        },
      })),
    });
  }

  console.log("Operational data seeded.");
}


async function main() {
  console.log("Starting PulseCart database seed...");

  await seedCatalog();
  await seedCustomers();
  await seedShoppingActivity();
  await seedOperationalData();

  console.log("Database seed completed.");
};

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

