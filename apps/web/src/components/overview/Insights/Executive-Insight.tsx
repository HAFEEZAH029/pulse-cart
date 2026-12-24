"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Clock3,
  Lightbulb,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { overviewQueryOptions } from "@/lib/analytics/queries";

const priorityStyles = {
  high: "bg-destructive/10 text-destructive",
  medium: "bg-secondary/30 text-foreground",
  low: "bg-accent text-primary",
};

function generatedTime(isoDate: string) {
  return new Date(isoDate).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ExecutiveInsights() {
  const { data, isPending, isError } = useQuery(overviewQueryOptions());

  if (isPending) {
    return (
      <section className="flex min-h-105 flex-col rounded-lg border bg-card p-4 sm:p-5 xl:h-full xl:min-h-0">
        <div className="mb-4 h-6 w-48 animate-pulse rounded bg-muted" />
        <div className="min-h-0 flex-1 space-y-3 overflow-hidden">
          {[1, 2, 3].map((item) => <div key={item} className="h-28 animate-pulse rounded-md bg-muted" />)}
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="flex min-h-105 flex-col rounded-lg border bg-card p-4 sm:p-5 xl:h-full xl:min-h-0">
        <h2 className="font-serif text-lg font-bold">PulseCart Executive Insight</h2>
        <p className="mt-3 text-sm text-destructive">Unable to load executive insights.</p>
      </section>
    );
  }

  const insights = data.executiveInsights;
  const generatedAt = insights[0]?.generatedAt;
  const confidence = insights[0]?.confidence;

  return (
    <section
      aria-labelledby="executive-insights-heading"
      className="flex min-h-105 min-w-0 flex-col rounded-lg border bg-card p-4 sm:p-5 xl:h-full xl:min-h-0"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Sparkles className="size-5 shrink-0 text-primary" />
          <h2 id="executive-insights-heading" className="truncate font-serif text-lg font-bold">
            PulseCart Executive Insight
          </h2>
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Regenerate insight"
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
            >
              <RefreshCw className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">Regenerate insight</TooltipContent>
        </Tooltip>
      </div>

      {generatedAt && (
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[11px] text-muted-foreground">
          <Clock3 className="size-3 shrink-0" />
          <span>Generated today at {generatedTime(generatedAt)}</span>
          <span className="hidden sm:inline">(Analyzed: Today vs Yesterday)</span>
          <span className="sm:hidden">(Today vs Yesterday)</span>
        </div>
      )}

      <div className="overview-insights-scroll mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {insights.length === 0 ? (
          <div className="rounded-md bg-accent/40 p-4 text-center">
            <Lightbulb className="mx-auto size-5 text-primary" />
            <p className="mt-2 text-sm font-medium">No insights available yet</p>
            <p className="mt-1 text-xs text-muted-foreground">Insights will appear as store activity is analyzed.</p>
          </div>
        ) : (
          insights.map((insight) => (
            <article key={insight.id} className="rounded-md border border-border/70 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wide text-primary">{insight.category}</span>
                <span className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${priorityStyles[insight.priority]}`}>
                  {insight.priority} priority
                </span>
              </div>
              <h3 className="mt-1.5 text-sm font-semibold">{insight.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{insight.summary}</p>
              <div className="mt-2 rounded-md bg-accent/50 p-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <ArrowUpRight className="size-3.5 text-primary" />
                  Recommended action
                </div>
                <p className="mt-1 text-xs leading-relaxed text-foreground/80">{insight.recommendation}</p>
              </div>
              {insight.limitations && (
                <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                  <span className="font-semibold">Limitation: </span>{insight.limitations}
                </p>
              )}
            </article>
          ))
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <Link href="/dashboard/insights" className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">
          View Full Executive Brief <ArrowUpRight className="size-3.5" />
        </Link>
        {confidence !== undefined && (
          <span className="text-[12px] font-medium text-muted-foreground">Confidence: {confidence.toFixed(1)}%</span>
        )}
      </div>
    </section>
  );
}
