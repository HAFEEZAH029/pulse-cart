-- CreateEnum
CREATE TYPE "DeviceType" AS ENUM ('MOBILE', 'DESKTOP', 'TABLET', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "StoreEventType" AS ENUM ('SESSION_STARTED', 'PRODUCT_VIEWED', 'CART_ITEM_ADDED', 'CART_ITEM_REMOVED', 'CHECKOUT_STARTED', 'ORDER_CREATED', 'PAYMENT_SUCCEEDED', 'PAYMENT_FAILED', 'INVENTORY_UPDATED', 'REFUND_COMPLETED', 'SESSION_ENDED');

-- CreateEnum
CREATE TYPE "IncidentSeverity" AS ENUM ('CRITICAL', 'WARNING', 'INFO');

-- CreateEnum
CREATE TYPE "IncidentStatus" AS ENUM ('INVESTIGATING', 'MONITORING', 'RESOLVED');

-- CreateEnum
CREATE TYPE "RefundStatus" AS ENUM ('PENDING', 'SUCCEEDED', 'FAILED');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "sessionId" UUID;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "paidAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "StoreSession" (
    "id" UUID NOT NULL,
    "customerId" UUID,
    "device" "DeviceType" NOT NULL DEFAULT 'UNKNOWN',
    "channel" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastActivityAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),

    CONSTRAINT "StoreSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StoreEvent" (
    "id" UUID NOT NULL,
    "type" "StoreEventType" NOT NULL,
    "sessionId" UUID,
    "productId" UUID,
    "orderId" UUID,
    "aggregateId" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "payload" JSONB,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoreEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Refund" (
    "id" UUID NOT NULL,
    "paymentId" UUID NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "status" "RefundStatus" NOT NULL DEFAULT 'PENDING',
    "reason" TEXT,
    "providerRef" TEXT,
    "refundedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Refund_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OperationalIncident" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "severity" "IncidentSeverity" NOT NULL,
    "affectedArea" TEXT NOT NULL,
    "impact" TEXT NOT NULL,
    "status" "IncidentStatus" NOT NULL DEFAULT 'INVESTIGATING',
    "detectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OperationalIncident_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StoreSession_startedAt_idx" ON "StoreSession"("startedAt");

-- CreateIndex
CREATE INDEX "StoreSession_lastActivityAt_idx" ON "StoreSession"("lastActivityAt");

-- CreateIndex
CREATE INDEX "StoreSession_channel_startedAt_idx" ON "StoreSession"("channel", "startedAt");

-- CreateIndex
CREATE INDEX "StoreSession_region_startedAt_idx" ON "StoreSession"("region", "startedAt");

-- CreateIndex
CREATE INDEX "StoreSession_customerId_idx" ON "StoreSession"("customerId");

-- CreateIndex
CREATE INDEX "StoreEvent_type_occurredAt_idx" ON "StoreEvent"("type", "occurredAt");

-- CreateIndex
CREATE INDEX "StoreEvent_sessionId_occurredAt_idx" ON "StoreEvent"("sessionId", "occurredAt");

-- CreateIndex
CREATE INDEX "StoreEvent_productId_occurredAt_idx" ON "StoreEvent"("productId", "occurredAt");

-- CreateIndex
CREATE INDEX "StoreEvent_orderId_idx" ON "StoreEvent"("orderId");

-- CreateIndex
CREATE INDEX "StoreEvent_occurredAt_idx" ON "StoreEvent"("occurredAt");

-- CreateIndex
CREATE UNIQUE INDEX "Refund_providerRef_key" ON "Refund"("providerRef");

-- CreateIndex
CREATE INDEX "Refund_paymentId_idx" ON "Refund"("paymentId");

-- CreateIndex
CREATE INDEX "Refund_status_refundedAt_idx" ON "Refund"("status", "refundedAt");

-- CreateIndex
CREATE INDEX "OperationalIncident_status_detectedAt_idx" ON "OperationalIncident"("status", "detectedAt");

-- CreateIndex
CREATE INDEX "OperationalIncident_severity_detectedAt_idx" ON "OperationalIncident"("severity", "detectedAt");

-- CreateIndex
CREATE INDEX "Order_sessionId_idx" ON "Order"("sessionId");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "StoreSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StoreSession" ADD CONSTRAINT "StoreSession_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StoreEvent" ADD CONSTRAINT "StoreEvent_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "StoreSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StoreEvent" ADD CONSTRAINT "StoreEvent_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StoreEvent" ADD CONSTRAINT "StoreEvent_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
