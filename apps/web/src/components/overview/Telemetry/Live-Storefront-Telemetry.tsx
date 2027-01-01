"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  CreditCard,
  Package,
  Pause,
  Play,
  ShoppingBag,
} from "lucide-react";
import type { TelemetryEvent, TelemetryEventType } from "@/lib/analytics/types";

const eventStyles: Record<
  TelemetryEventType,
  { icon: typeof ShoppingBag; style: string; label: string }
> = {
  order: {
    icon: ShoppingBag,
    style: "bg-accent text-primary",
    label: "Order",
  },
  "payment-error": {
    icon: CreditCard,
    style: "bg-destructive/10 text-destructive",
    label: "Payment Error",
  },
  inventory: {
    icon: Package,
    style: "bg-secondary/30 text-foreground",
    label: "Inventory Sync",
  },
  refund: {
    icon: CheckCircle2,
    style: "bg-accent text-primary",
    label: "Refund Processed",
  },
};

function formatEventTime(timestamp: string) {
  return new Date(timestamp).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "UTC",
  });
}

export function LiveStorefrontTelemetry({ events }: { events: TelemetryEvent[] }) {
  const [pausedEvents, setPausedEvents] = useState<TelemetryEvent[] | null>(null);
  const isPaused = pausedEvents !== null;
  const displayedEvents = pausedEvents ?? events;

  return (
    <section
      aria-labelledby="live-telemetry-heading"
      className="flex min-h-0 min-w-0 flex-col rounded-lg border bg-card p-4 sm:p-5 xl:h-full xl:pr-2"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`size-2 shrink-0 rounded-full ${
              isPaused ? "bg-muted-foreground" : "bg-primary"
            }`}
          />
          <h2
            id="live-telemetry-heading"
            className="truncate font-serif text-lg font-bold"
          >
            Recent Storefront Telemetry
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPausedEvents((previous) => previous === null ? [...events] : null)}
          aria-pressed={isPaused}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
        >
          {isPaused ? (
            <Play className="size-3" />
          ) : (
            <Pause className="size-3" />
          )}
          {isPaused ? "Resume" : "Pause display"}
        </button>
      </div>

      {isPaused && (
        <p className="mb-3 rounded-md bg-accent/50 px-3 py-2 text-[10px] font-medium text-muted-foreground">
          Showing the paused event snapshot.
        </p>
      )}

      <div className="overview-insights-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain pr-3">
      {displayedEvents.length === 0 ? (
        <div className="rounded-md bg-accent/40 p-4 text-center">
          <CircleAlert className="mx-auto size-5 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium">
            No recent activity
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Storefront events will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayedEvents.map((event) => {
            const config = eventStyles[event.type];
            const Icon = config.icon;

            return (
              <article
                key={event.id}
                className={`flex gap-2.5 border-b border-border/60 pb-3 last:border-0 last:pb-0 ${
                  isPaused ? "opacity-50" : ""
                }`}
              >
                <time
                  dateTime={event.timestamp}
                  className="shrink-0 pt-0.5 font-mono text-[10.5px] text-muted-foreground"
                >
                  {formatEventTime(event.timestamp)}
                </time>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-bold ${config.style}`}
                    >
                      <Icon className="size-3" />
                      {config.label}
                    </span>
                    <h3 className="min-w-0 text-right text-[10px] font-bold">
                      {event.title}
                    </h3>
                  </div>

                  <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                    {event.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <span className="text-[11px] font-medium text-muted-foreground">
          Latest recorded events · UTC
        </span>

        <Link
          href="/dashboard/orders"
          className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
        >
          View order ledger
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </section>
  );
}
