export type DateRange =
  | "today"
  | "last10days"
  | "thisMonth"
  | "lastWeek"
  | "custom";

export type ComparePeriod =
  | "previous-period"
  | "same-period-last-week"
  | "same-period-last-month"
  | "custom";

export type AnalyticsFilters = {
  dateRange: DateRange;
  comparePeriod: ComparePeriod;
  startDate?: string;
  endDate?: string;
  compareStartDate?: string;
  compareEndDate?: string;
  region: string;
  channel: string;
  category: string;
};

export type MetricValue = {
  value: number | null;
  previousValue: number | null;
  absoluteChange: number | null;
  percentageChange: number | null;
  direction: "up" | "down" | "flat" | "new";
  sentiment: "positive" | "negative" | "neutral";
  updatedAt: string;
};

export type KpiBreakdown = {
  label: string;
  value: number;
};

export type KpiMetric = {
  id: string;
  label: string;
  shortLabel?: string;
  unit: "currency" | "percentage" | "number";
  statusLabel: string;
  supportingText?: string;
  changeCaption?: string;
  comparisonLabel?: string;
  metric: MetricValue;
  breakdown?: KpiBreakdown[];
};

export type RevenueChartData = {
  time: string;
  revenue: number;
  orders: number;
  previousRevenue: number;
  previousOrders: number;
};

export type OverviewAnalytics = {
  metrics: KpiMetric[];
  revenueChart: RevenueChartData[];
  incidents: OperationalIncident[];
  executiveInsight: InsightResponse | null;
  categoryRevenue: CategoryRevenueData[];
  conversionFunnel: ConversionFunnelData;
  topProducts: TopVelocityProduct[];
  liveTelemetry: TelemetryEvent[];
};

export type IncidentSeverity = "critical" | "warning" | "info";

export type IncidentStatus =
  | "investigating"
  | "monitoring"
  | "resolved";

export type OperationalIncident = {
  id: string;
  title: string;
  description: string;
  severity: IncidentSeverity;
  affectedArea: string;
  impact: string;
  status: IncidentStatus;
  detectedAt: string;
};

export type InsightResponse = {
  headline: string;
  summary: string;
  findings: Array<{
    title: string;
    evidence: string;
    severity: "low" | "medium" | "high" | "critical";
  }>;
  recommendations: string[];
  limitations: string[];
  generatedAt: string;
  confidence: string;
};

export type CategoryRevenueData = {
  category: string;
  revenue: number;
  percentage: number;
  orders: number;
};

export type ConversionFunnelStage = {
  id: string;
  name: string;
  value: number;
  percentageOfPrevious: number;
  percentageLabel: string;
  dropoff?: {
    percentage: number;
    count: number;
    description: string;
  };
};

export type ConversionFunnelData = {
  overallConversion: number;
  stages: ConversionFunnelStage[];
};


export type ProductStockStatus = "healthy" | "low" | "critical";

export type TopVelocityProduct = {
  id: string;
  name: string;
  category: string;
  sku: string;
  netRevenue: number;
  units: number;
  stockCount: number;
  stockStatus: ProductStockStatus;
  revenueChange: number | null;
};

export type TelemetryEventType =
  | "order"
  | "payment-error"
  | "inventory"
  | "refund";

export type TelemetryEvent = {
  id: string;
  timestamp: string;
  type: TelemetryEventType;
  title: string;
  description: string;
};