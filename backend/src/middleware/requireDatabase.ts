import { Request, Response, NextFunction } from "express";
import { isMongoConnected } from "../db/mongo";

/** Answer straight away instead of letting Mongoose buffer queries until they time out. */
export function requireDatabase(
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!isMongoConnected()) {
    res.status(503).json({ error: "The database is unavailable. Please try again shortly." });
    return;
  }
  next();
}
