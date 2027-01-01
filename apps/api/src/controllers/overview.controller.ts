
import type { Request, Response } from "express";

import { analyticsFiltersSchema } from "../schemas/analytics.schema.js";
import { getOverviewAnalytics } from "../services/analytics/overview.service.js";

export async function getOverview(
  request: Request,
  response: Response,
) {
  const filters = analyticsFiltersSchema.parse(
    request.query,
  );

  const analytics = await getOverviewAnalytics(filters);

  response.status(200).json(analytics);
}
