import { Router, Request, Response } from "express";
import { isMongoConnected } from "../../db/mongo";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  const connected = isMongoConnected();
  res.json({
    status: connected ? "ok" : "degraded",
    database: connected ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

export default router;
