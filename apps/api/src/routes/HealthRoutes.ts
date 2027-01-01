import { Router } from "express";
import { getDatabaseHealth } from "../controllers/HealthController.js";

const healthRoutes = Router();

healthRoutes.get("/db", getDatabaseHealth);

export default healthRoutes;
