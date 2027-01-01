"use client";

import { useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  CircleDot,
  Download,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { OverviewFilterControls } from "@/lib/analytics/use-overview-filters";
import { getTodayDateKey } from "@/lib/analytics/date-utils";
import type { DateRange } from "@/lib/analytics/types";

const dateOptions: { label: string; value: DateRange }[] = [
  { label: "Today", value: "today" },
  { label: "Last 10 days", value: "last10days" },
  { label: "This month", value: "thisMonth" },
  { label: "Last week", value: "lastWeek" },
  { label: "Custom range", value: "custom" },
];

const controlClass =
  "h-9 rounded-md border border-input bg-background px-3 text-xs font-medium text-foreground shadow-sm transition-colors hover:border-primary/40 hover:bg-accent/50 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring";

const dateInputClass =
  "h-9 min-w-0 w-full rounded-md border border-input bg-background px-2.5 text-xs font-medium text-foreground shadow-sm accent-primary focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring";

export function OverviewHeader({
  controls,
  syncLabel,
}: {
  controls: OverviewFilterControls;
  syncLabel: string;
}) {
  const { filters, updateFilters, applyMainRange } = controls;
  const [customOpen, setCustomOpen] = useState(filters.dateRange === "custom");

  const [draftStart, setDraftStart] = useState(filters.startDate ?? "");
  const [draftEnd, setDraftEnd] = useState(filters.endDate ?? "");
  const [error, setError] = useState<string | null>(null);

  const today = getTodayDateKey();

  const selectedRange = customOpen ? "custom" : filters.dateRange;
  const selectedLabel =
    dateOptions.find((item) => item.value === selectedRange)?.label ??
    "Today";

  function updateDateRange(value: DateRange) {
    setError(null);

    if (value === "custom") {
      setCustomOpen(true);
      setDraftStart(filters.startDate ?? "");
      setDraftEnd(filters.endDate ?? "");

      return;
    }

    setCustomOpen(false);
    setDraftStart("");
    setDraftEnd("");

    updateFilters({
      dateRange: value,
      startDate: undefined,
      endDate: undefined,
    });
  }

  function handleApply() {
    if (!draftStart || !draftEnd) {
      setError("Please select both start and end dates.");
      return;
    }

    const result = applyMainRange(draftStart, draftEnd);
    setError(result);
  }

  return (
    <section className="flex flex-col gap-4 rounded-lg border bg-card p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-serif text-3xl font-extrabold text-primary">
            Overview
          </h1>

          <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-1 text-[10px] font-semibold text-muted-foreground">
            <CircleDot size={10} />
            {syncLabel}
          </span>
        </div>

        <p className="mt-1 max-w-xl text-sm text-muted-foreground">
          Monitor multi-channel store telemetry, cross-domain anomalies, and
          operational throughput.
        </p>
      </div>

      <div className="flex min-w-0 flex-col gap-2 sm:shrink-0 sm:items-end">
        <div className="flex flex-wrap items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`Date range: ${selectedLabel}`}
                className={`${controlClass} inline-flex max-w-full cursor-pointer items-center gap-2`}
              >
                <CalendarDays size={14} className="shrink-0 text-primary" />
                <span>
                  {selectedRange === "today"
                    ? "Date Range: Today"
                    : selectedLabel}
                </span>
                <ChevronDown
                  size={13}
                  className="shrink-0 text-muted-foreground"
                />
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="min-w-48">
              {dateOptions.map((option) => (
                <DropdownMenuItem
                  key={option.value}
                  onSelect={() => updateDateRange(option.value)}
                  className="min-h-9 cursor-pointer px-2.5 text-xs data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
                >
                  {option.value === "today"
                    ? "Date Range: Today"
                    : option.label}

                  {selectedRange === option.value && (
                    <Check className="ml-auto size-3.5 text-primary" />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            type="button"
            disabled
            title="Export will be available in a later phase"
            className="inline-flex h-9 disabled:cursor-not-allowed disabled:opacity-50 items-center gap-2 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
          >
            <Download size={14} />
            Export Brief
          </button>
        </div>

        {customOpen && (
          <div className="w-full rounded-md border border-border bg-accent/40 p-2 sm:w-auto">
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex min-w-0 flex-1 flex-col gap-1 text-[10px] font-semibold text-muted-foreground">
                From
                <input
                  type="date"
                  value={draftStart}
                  max={today}
                  onChange={(event) => {
                    setDraftStart(event.target.value);
                    setError(null);
                  }}
                  className={dateInputClass}
                />
              </label>

              <label className="flex min-w-0 flex-1 flex-col gap-1 text-[10px] font-semibold text-muted-foreground">
                To
                <input
                  type="date"
                  value={draftEnd}
                  min={draftStart || undefined}
                  max={today}
                  onChange={(event) => {
                    setDraftEnd(event.target.value);
                    setError(null);
                  }}
                  className={dateInputClass}
                />
              </label>

              <button
                type="button"
                onClick={handleApply}
                className="inline-flex h-9 shrink-0 items-center cursor-pointer justify-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
              >
                <Check size={13} />
                Apply
              </button>
            </div>

            {!error && (filters.dateRange !== "custom" || draftStart !== filters.startDate || draftEnd !== filters.endDate) && (
              <p className="mt-2 text-[10px] text-muted-foreground">Apply to update the selected period.</p>
            )}
            {error && (
              <p role="alert" className="mt-2 text-xs font-medium text-destructive">
                {error}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
