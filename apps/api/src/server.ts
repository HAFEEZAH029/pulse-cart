import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import {prisma} from "./lib/prisma.js";
import healthRoutes from "./routes/HealthRoutes.js";
import analyticsRouter from "./routes/analytics.routes.js";
import { errorHandler } from "./middleware/error.middleware.js";
import "dotenv/config";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.disable("x-powered-by");

app.use(helmet());
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.get("/api/v1/health", (_request, response) => {
  response.status(200).json({
    service: "pulsecart-api",
    status: "ok"
  });
});

app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/analytics", analyticsRouter);

app.use(errorHandler);

async function startServer () {
    try{
      await prisma.$connect();

      const server = app.listen(port, () => {
        console.log(`PulseCart API running at http://localhost:${port}`);
      });

      const shutdown = () => {
        server.close(async () => {
          await prisma.$disconnect()
          process.exit(0);
        });
      };
       process.on("SIGINT", shutdown);
       process.on("SIGTERM", shutdown);
    } catch (err) {
       console.error("Failed to start PulseCart API:", err);
       await prisma.$disconnect();
       process.exit(1);
    }
};

startServer();
