"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { OverviewFilterControls } from "@/lib/analytics/use-overview-filters";
import {
  getMainPeriod,
  getComparisonPeriod,
  getTodayDateKey,
  validateComparisonPeriod,
} from "@/lib/analytics/date-utils";

import type { AnalyticsFilters, ComparePeriod } from "@/lib/analytics/types";

const regions = [
  { label: "All Regions (Global)", value: "all" },
  { label: "North America", value: "north-america" },
  { label: "Europe", value: "europe" },
  { label: "Asia-Pacific", value: "asia-pacific" },
  { label: "Latin America", value: "latin-america" },
  { label: "Middle East & Africa", value: "middle-east-africa" },
];

const channels = [
  { label: "All Channels", value: "all" },
  { label: "Web", value: "web" },
  { label: "Mobile App", value: "mobile" },
];

const categories = [
  { label: "All Categories", value: "all" },
  { label: "Electronics", value: "electronics" },
  { label: "Home & Living", value: "home-living" },
  { label: "Fashion & Apparel", value: "fashion-apparel" },
  { label: "Beauty & Personal Care", value: "beauty-personal-care" },
  { label: "Sports & Outdoors", value: "sports-outdoors" },
];

type FilterOption = {
  label: string;
  value: string;
};

function compareOptions(filters: AnalyticsFilters): FilterOption[] {
  const main = getMainPeriod(filters.dateRange, filters.startDate, filters.endDate);

  const previousLabel =
    filters.dateRange === "today" ? "Yesterday"
    : filters.dateRange === "last10days" ? "Previous 10 days"
    : filters.dateRange === "lastWeek" ? "Week before last"
    : "Previous period";

  const candidates: { label: string; value: ComparePeriod }[] = [
    { label: previousLabel, value: "previous-period" },
    { label: filters.dateRange === "today" ? "Same day last week" : "1 week earlier", value: "same-period-last-week" },
    { label: filters.dateRange === "today" ? "Same day last month" : "1 month earlier", value: "same-period-last-month" },
  ];

  const seen = new Set<string>();
  const available = candidates.filter((option) => {
    if (!main) return option.value === "previous-period";
    const period = getComparisonPeriod(option.value, main);
    if (!period || validateComparisonPeriod(main, period)) return false;
    const key = `${period.startDate}/${period.endDate}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return [...available, { label: "Custom comparison", value: "custom" }];
}

const optionLabel = (options: FilterOption[], value: string) =>
  options.find((option) => option.value === value)?.label ?? value;

const dateInputClass =
  "h-9 min-w-0 w-full rounded-md border border-input bg-background px-2.5 text-xs font-medium text-foreground shadow-sm accent-primary focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring";

export function OverviewFilters({ controls }: { controls: OverviewFilterControls }) {
  const [expanded, setExpanded] = useState(true);

  const {
    filters,
    updateFilters,
    applyCompareRange,
    resetFilters,
  } = controls;
  const [customOpen, setCustomOpen] = useState(filters.comparePeriod === "custom");

  const [draftStart, setDraftStart] = useState(
    filters.compareStartDate ?? ""
  );
  const [draftEnd, setDraftEnd] = useState(
    filters.compareEndDate ?? ""
  );
  const [compareError, setCompareError] = useState<string | null>(null);

  const today = getTodayDateKey();
  const comparisonOptions = compareOptions(filters);
  const committedOption = comparisonOptions.some(
    (option) => option.value === filters.comparePeriod
  ) ? filters.comparePeriod : "previous-period";
  const selectedCompare = customOpen ? "custom" : committedOption;

  const mainPeriod = getMainPeriod(
    filters.dateRange,
    filters.startDate,
    filters.endDate
  );

  const appliedComparison = mainPeriod
    ? getComparisonPeriod(
        filters.comparePeriod,
        mainPeriod,
        filters.compareStartDate,
        filters.compareEndDate,
      )
    : null;

  const appliedComparisonError = mainPeriod
    ? appliedComparison
      ? validateComparisonPeriod(mainPeriod, appliedComparison)
      : "Choose valid comparison dates."
    : null;

  function updateCompare(value: string) {
    setCompareError(null);

    if (value === "custom") {
      setCustomOpen(true);
      setDraftStart(filters.compareStartDate ?? "");
      setDraftEnd(filters.compareEndDate ?? "");
      return;
    }

    setCustomOpen(false);
    setDraftStart("");
    setDraftEnd("");

    updateFilters({
      comparePeriod: value as ComparePeriod,
      compareStartDate: undefined,
      compareEndDate: undefined,
    });
  }

  function handleApplyComparison() {
    if (!mainPeriod) {
      setCompareError("Complete your main date range first.");
      return;
    }

    if (!draftStart || !draftEnd) {
      setCompareError("Please complete the comparison date selection.");
      return;
    }

    const error = applyCompareRange(draftStart, draftEnd);
    setCompareError(error);
  }

  function handleTodayComparison() {
    if (!draftStart) {
      setCompareError("Please select a comparison date.");
      return;
    }

    const error = applyCompareRange(draftStart, draftStart);
    setCompareError(error);
  }

  const activeScopes = [
    filters.region !== "all" && {
      label: `Region: ${optionLabel(regions, filters.region)}`,
      clear: () => updateFilters({ region: "all" }),
    },
    filters.channel !== "all" && {
      label: `Channel: ${optionLabel(channels, filters.channel)}`,
      clear: () => updateFilters({ channel: "all" }),
    },
    filters.category !== "all" && {
      label: `Category: ${optionLabel(categories, filters.category)}`,
      clear: () => updateFilters({ category: "all" }),
    },
  ].filter(
    (scope): scope is { label: string; clear: () => void } =>
      Boolean(scope)
  );

  const visibleCompareError = compareError ?? appliedComparisonError;

  return (
    <section
      aria-label="Overview filters"
      className="rounded-lg border bg-card p-3 sm:p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-primary" />
          <h2 className="text-[17px] font-extrabold">Filters</h2>
        </div>

        <button
          type="button"
          aria-expanded={expanded}
          aria-controls="overview-filter-controls"
          aria-label={expanded ? "Collapse filters" : "Expand filters"}
          onClick={() => setExpanded((current) => !current)}
          className="flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
        >
          <ChevronDown
            className={`size-4 transition-transform duration-300 ease-in-out ${expanded ? "rotate-180" : "rotate-0"}`}
          />
        </button>
      </div>

      {/* Filter controls */}
      <div
        id="overview-filter-controls"
        aria-hidden={!expanded}
        inert={!expanded}
        className={`grid min-h-0 overflow-hidden transition-[grid-template-rows,margin,padding,border-color] duration-300 ease-in-out ${
          expanded
            ? "mt-3 grid-rows-[1fr] border-t border-border pt-3"
            : "mt-0 grid-rows-[0fr] border-t border-transparent pt-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={`transition-opacity duration-200 ease-in-out ${
              expanded ? "opacity-100 delay-100" : "opacity-0"
            }`}
          >
          <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 xl:grid-cols-[1.45fr_1fr_1.1fr_1fr_auto] xl:items-start">
            <FilterRow
              label="Compare"
              value={selectedCompare}
              options={comparisonOptions}
              onChange={updateCompare}
            >
              {customOpen && (
                <div className="rounded-md border border-border bg-accent/40 p-2">
                  {filters.dateRange === "today" ? (
                    <div className="flex items-end gap-2">
                      <label className="flex min-w-0 flex-1 flex-col gap-1 text-[10px] font-semibold text-muted-foreground">
                        Compare date
                        <input
                          type="date"
                          value={draftStart}
                          max={today}
                          onChange={(event) => {
                            setDraftStart(event.target.value);
                            setCompareError(null);
                          }}
                          className={dateInputClass}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={handleTodayComparison}
                        aria-label="Apply comparison date"
                        title="Apply"
                        className="inline-flex mb-1 cursor-pointer shrink-0 items-center gap-1.5 rounded-md bg-primary px-1 py-1 text-xs font-semibold text-primary-foreground"
                      >
                        <Check size={13} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-end gap-2">
                      <label className="flex min-w-0 flex-1 flex-col gap-1 text-[10px] font-semibold text-muted-foreground">
                        from
                        <input
                          type="date"
                          value={draftStart}
                          max={today}
                          onChange={(event) => {
                            setDraftStart(event.target.value);
                            setCompareError(null);
                          }}
                          className={dateInputClass}
                        />
                      </label>

                      <label className="flex min-w-0 flex-1 flex-col gap-1 text-[10px] font-semibold text-muted-foreground">
                        to
                        <input
                          type="date"
                          value={draftEnd}
                          min={draftStart || undefined}
                          max={today}
                          onChange={(event) => {
                            setDraftEnd(event.target.value);
                            setCompareError(null);
                          }}
                          className={dateInputClass}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={handleApplyComparison}
                        aria-label="Apply comparison range"
                        title="Apply"
                        className="inline-flex mb-1 cursor-pointer shrink-0 items-center gap-1.5 rounded-md bg-primary px-1 py-1 text-xs font-semibold text-primary-foreground"
                      >
                        <Check size={13} />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {customOpen && !visibleCompareError && (filters.comparePeriod !== "custom" || draftStart !== filters.compareStartDate || (filters.dateRange !== "today" && draftEnd !== filters.compareEndDate)) && (
                <p className="mt-1 text-[10px] text-muted-foreground">Apply to update the comparison.</p>
              )}
              {visibleCompareError && (
                <p
                  role="alert"
                  className="mt-2 text-[10px] font-medium text-destructive"
                >
                  {visibleCompareError}
                </p>
              )}
            </FilterRow>

            <FilterRow
              label="Region"
              value={filters.region}
              options={regions}
              onChange={(value) => updateFilters({ region: value })}
            />

            <FilterRow
              label="Channel"
              value={filters.channel}
              options={channels}
              onChange={(value) => updateFilters({ channel: value })}
            />

            <FilterRow
              label="Category"
              value={filters.category}
              options={categories}
              onChange={(value) => updateFilters({ category: value })}
            />

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 justify-self-start rounded-md px-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-primary xl:justify-self-end"
            >
              <RotateCcw className="size-3.5" />
              Reset filters
            </button>
          </div>

          {activeScopes.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
              <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                Active scopes:
              </span>

              {activeScopes.map((scope) => (
                <button
                  key={scope.label}
                  type="button"
                  onClick={scope.clear}
                  aria-label={`Remove ${scope.label}`}
                  className="inline-flex items-center gap-1 rounded-sm bg-accent px-2 py-1 text-[10px] font-semibold text-foreground transition-colors hover:bg-secondary/60"
                >
                  {scope.label}
                  <X className="size-3 text-muted-foreground" />
                </button>
              ))}
            </div>
          )}
          </div>
        </div>
        </div>
    </section>
  );
}

function FilterRow({
  label,
  value,
  options,
  onChange,
  children,
}: {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  children?: React.ReactNode;
}) {
  const selectedLabel = optionLabel(options, value);

  return (
    <div className="grid min-w-0 grid-cols-[max-content_8px_minmax(0,1fr)] items-start gap-x-1.5">
      <span className="pt-2 text-xs font-semibold text-foreground">
        {label}
      </span>

      <span
        aria-hidden="true"
        className="pt-2 text-xs font-medium text-muted-foreground"
      >
        :
      </span>

      <div className="min-w-0">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`${label}: ${selectedLabel}`}
              className="inline-flex h-9 w-full min-w-0 items-center justify-between gap-2 rounded-md border border-input bg-accent/70 px-2.5 text-left text-xs font-semibold text-foreground shadow-sm transition-colors hover:border-primary/40 hover:bg-accent focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="truncate">{selectedLabel}</span>
              <ChevronDown className="size-3.5 shrink-0 text-primary" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="start" className="min-w-48">
            {options.map((option) => (
              <DropdownMenuItem
                key={option.value}
                onSelect={() => onChange(option.value)}
                className="min-h-9 cursor-pointer px-2.5 text-xs data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
              >
                {option.label}
                {value === option.value && (
                  <Check className="ml-auto size-3.5 text-primary" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {children && <div className="mt-2">{children}</div>}
      </div>
    </div>
  );
}
