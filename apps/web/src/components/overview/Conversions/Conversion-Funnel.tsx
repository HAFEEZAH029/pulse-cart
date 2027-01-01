import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ConversionFunnelData } from "@/lib/analytics/types";

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export function ConversionFunnel({ data: funnel }: { data: ConversionFunnelData }) {
  const hasSessions = (funnel.stages[0]?.value ?? 0) > 0;

  return (
    <section
      aria-labelledby="conversion-funnel-heading"
      className="rounded-lg border bg-card p-4 sm:p-5"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2
            id="conversion-funnel-heading"
            className="font-serif text-lg font-bold"
          >
            Storefront Conversion Funnel
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Visitor progression and friction drop-offs
          </p>
        </div>

        <div className="text-right">
          <p className="text-lg font-bold text-primary">
            {hasSessions ? `${funnel.overallConversion}%` : "—"}
          </p>
          <p className="text-[10px] text-muted-foreground font-semibold">
            Overall conversion
          </p>
        </div>
      </div>

      {!hasSessions ? (
        <p className="rounded-md bg-accent/40 p-4 text-center text-sm text-muted-foreground">
          No qualifying storefront sessions for the selected period.
        </p>
      ) : (
      <div className="space-y-3">
        {funnel.stages.map((stage, index) => (
          <div key={stage.id} className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="text-xs font-semibold">
                {index + 1}. {stage.name}
              </span>

              <div className="flex items-center gap-2 text-[10px]">
                <span className="font-bold text-[13px] text-foreground">
                  {formatNumber(stage.value)}
                </span>
                <span className="font-medium text-muted-foreground">
                  {stage.percentageLabel}
                </span>
              </div>
            </div>

            <div
              className="h-2.5 overflow-hidden rounded-full bg-secondary/30"
              role="img"
              aria-label={`${stage.name}: ${stage.percentageLabel}`}
            >
              <div
                className={`h-full rounded-full ${
                  index === 0 || index === 4
                    ? "bg-primary"
                    : index === 1
                      ? "bg-primary/85"
                      : index === 2
                        ? "bg-primary/65"
                        : "bg-secondary"
                }`}
                style={{
                  width: `${Math.max(0, Math.min(100, stage.percentageOfPrevious))}%`,
                }}
              />
            </div>

            {stage.dropoff && (
              <div className="mt-1.5 flex flex-wrap items-start gap-1.5 pl-2 text-[11px] text-muted-foreground">
                <span aria-hidden="true">↓</span>
                <span>
                  Drop-off:{" "}
                  <span className="font-semibold text-destructive">
                    {stage.dropoff.percentage}%
                  </span>{" "}
                  ({formatNumber(stage.dropoff.count)}{" "}
                  {stage.dropoff.description})
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
        <p className="max-w-xs text-[12px] leading-tight text-muted-foreground font-semibold">
          Each stage shows the share of sessions progressing from the preceding stage.
        </p>

        <Link
          href="/dashboard/insights"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary hover:underline"
        >
          View Insights
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </section>
  );
}
