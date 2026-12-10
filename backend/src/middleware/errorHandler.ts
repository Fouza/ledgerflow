import { Request, Response, NextFunction } from "express";

export interface HttpError extends Error {
  statusCode?: number;
}

// Express recognises error handlers by their four parameters.
export function errorHandler(
  err: HttpError,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  const statusCode = err.statusCode ?? 500;
  if (statusCode >= 500) console.error(err);
  res
    .status(statusCode)
    .json({ error: statusCode >= 500 ? "Internal Server Error" : err.message });
}
