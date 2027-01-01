
import { Router } from "express";

import { getOverview } from "../controllers/overview.controller.js";

const analyticsRouter = Router();

analyticsRouter.get("/overview", getOverview);

export default analyticsRouter;
