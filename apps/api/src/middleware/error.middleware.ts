
import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

import { AnalyticsDateError } from "../utils/analytics-dates.js";

export const errorHandler: ErrorRequestHandler = (
  error,
  _request,
  response,
  next,
) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ZodError) {
    response.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid request parameters.",
        details: error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
    });

    return;
  }

  if (error instanceof AnalyticsDateError) {
    response.status(400).json({
      error: {
        code: "INVALID_DATE_RANGE",
        message: error.message,
      },
    });

    return;
  }

  console.error("Unhandled API error:", error);

  response.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred.",
    },
  });
};
