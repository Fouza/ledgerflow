import express from "express";
import cors from "cors";
import { config } from "./config/env";
import { requestLogger } from "./middleware/requestLogger";
import { errorHandler } from "./middleware/errorHandler";
import { authMiddleware } from "./middleware/auth";
import { requireDatabase } from "./middleware/requireDatabase";
import healthRoutes from "./api/routes/health";
import authRoutes from "./api/routes/auth";
import companiesRoutes from "./api/routes/companies";
import debugRoutes from "./api/routes/debug";
import analyzeRoutes from "./api/routes/analyze";
import jobsRoutes from "./api/routes/jobs";
import overviewRoutes from "./api/routes/overview";

const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(requestLogger);

app.use("/api/health", healthRoutes);
app.use("/api", requireDatabase);
app.use("/api/auth", authRoutes);
app.use("/api/companies", authMiddleware, companiesRoutes);
app.use("/api/analyze_call", authMiddleware, analyzeRoutes);
app.use("/api/jobs", authMiddleware, jobsRoutes);
app.use("/api/overview", authMiddleware, overviewRoutes);

if (config.nodeEnv !== "production") {
  app.use("/api/debug", authMiddleware, debugRoutes);
}

app.use(errorHandler);

export default app;
