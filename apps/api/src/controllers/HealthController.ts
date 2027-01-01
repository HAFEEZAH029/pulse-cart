import type { Request, Response } from "express";

import { checkDataBaseConnection } from "../services/HealthService.js";


export async function getDatabaseHealth(_request: Request, response: Response) {
  try {
      await checkDataBaseConnection();

      response.status(200).json({
        service: 'pulsecart-api',
        status: 'ok',
        database: 'connected'
      });

  } catch (err) {
    console.error("DB Health Check Failed:", err);

    response.status(503).json({
        service: 'pulsecart-api',
        status: 'error',
        database: 'unavailable'
      });
  }
}
