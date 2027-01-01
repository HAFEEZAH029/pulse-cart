
import type { MetricValue } from "../types/analytics.types.js";

export function round(value: number, precision = 2) {
  const factor = 10 ** precision;

  return Math.round(value * factor) / factor;
}

export function percentage(
  numerator: number,
  denominator: number,
): number | null {
  return denominator > 0
    ? round((numerator / denominator) * 100)
    : null;
}

export function calculateMetric(
  value: number | null,
  previousValue: number | null,
  updatedAt: string,
  preference: "higher" | "lower" | "neutral" = "higher",
): MetricValue {
  const absoluteChange =
    value !== null && previousValue !== null
      ? round(value - previousValue)
      : null;

  const percentageChange =
    absoluteChange !== null &&
    previousValue !== null &&
    previousValue !== 0
      ? round(
          (absoluteChange / Math.abs(previousValue)) * 100,
        )
      : null;

  const direction: MetricValue["direction"] =
    value !== null &&
    (previousValue === null ||
      (previousValue === 0 && value !== 0))
      ? "new"
      : absoluteChange === null || absoluteChange === 0
        ? "flat"
        : absoluteChange > 0
          ? "up"
          : "down";

  let sentiment: MetricValue["sentiment"] = "neutral";

  if (
    absoluteChange !== null &&
    absoluteChange !== 0 &&
    preference !== "neutral"
  ) {
    const improved =
      preference === "higher"
        ? absoluteChange > 0
        : absoluteChange < 0;

    sentiment = improved ? "positive" : "negative";
  }

  return {
    value,
    previousValue,
    absoluteChange,
    percentageChange,
    direction,
    sentiment,
    updatedAt,
  };
}