import Link from "next/link";
import { ArrowUpRight, Clock3, Lightbulb, RefreshCw, Sparkles } from "lucide-react";
import type { InsightResponse } from "@/lib/analytics/types";

const severityStyles: Record<InsightResponse["findings"][number]["severity"], string> = {
  critical: "bg-destructive/10 text-destructive",
  high: "bg-destructive/10 text-destructive",
  medium: "bg-secondary/30 text-foreground",
  low: "bg-accent text-primary",
};

function generatedTime(isoDate: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(isoDate));
}

export function ExecutiveInsights({ insight }: { insight: InsightResponse | null }) {
  return (
    <section
      aria-labelledby="executive-insights-heading"
      className="flex min-h-105 min-w-0 flex-col rounded-lg border bg-card p-4 sm:p-5 xl:h-full xl:min-h-0"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Sparkles className="size-6 shrink-0 text-primary" />
          <h2 id="executive-insights-heading" className="truncate font-serif text-lg font-bold">
            PulseCart Executive Insight
          </h2>
        </div>
        <button
          type="button"
          disabled
          aria-label="Generate insight (not available yet)"
          title="Insight generation will be enabled in the AI phase"
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className="size-4" />
        </button>
      </div>

      {insight && (
        <div className="mt-1 flex flex-wrap items-center gap-x-1 gap-y-1 text-[11px] text-muted-foreground">
          <Clock3 className="size-3 shrink-0" />
          <time dateTime={insight.generatedAt}>Generated {generatedTime(insight.generatedAt)} UTC</time>
        </div>
      )}

      <div className="overview-insights-scroll mt-3 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        {!insight ? (
          <div className="rounded-md bg-accent/40 p-4 text-center">
            <Lightbulb className="mx-auto size-5 text-primary" />
            <p className="mt-2 text-sm font-medium">No executive insight generated yet</p>
            <p className="mt-1 text-xs text-muted-foreground">Insight generation is not available yet.</p>
          </div>
        ) : (
          <>
            <div className="rounded-md border border-border/70 p-3">
              <h3 className="text-sm font-semibold">{insight.headline}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{insight.summary}</p>
            </div>

            {insight.findings.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold">Key findings</h3>
                {insight.findings.map((finding, index) => (
                  <article key={`${index}-${finding.title}`} className="rounded-md border border-border/70 p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h4 className="text-xs font-semibold">{finding.title}</h4>
                      <span className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${severityStyles[finding.severity]}`}>
                        {finding.severity}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{finding.evidence}</p>
                  </article>
                ))}
              </div>
            )}

            {insight.recommendations.length > 0 && (
              <div className="rounded-md bg-accent/50 p-3">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold">
                  <ArrowUpRight className="size-3.5 text-primary" /> Recommended actions
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-foreground/80">
                  {insight.recommendations.map((recommendation, index) => <li key={index}>{recommendation}</li>)}
                </ul>
              </div>
            )}

            {insight.limitations.length > 0 && (
              <div className="text-[11px] leading-relaxed text-muted-foreground">
                <h3 className="font-semibold">Limitations</h3>
                <ul className="mt-1 list-disc space-y-1 pl-4">
                  {insight.limitations.map((limitation, index) => <li key={index}>{limitation}</li>)}
                </ul>
              </div>
            )}
          </>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <Link href="/dashboard/insights" className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">
          View Full Executive Brief <ArrowUpRight className="size-3.5" />
        </Link>
        {insight && (
          <span className="text-xs font-medium text-muted-foreground">Confidence: {insight.confidence}</span>
        )}
      </div>
    </section>
  );
}
