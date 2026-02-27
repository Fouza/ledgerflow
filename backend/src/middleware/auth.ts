import { Request, Response, NextFunction } from "express";

export interface AuthPayload {
  userId: string;
  email?: string;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthPayload;
    }
  }
}

const FAKE_VALID_TOKENS = new Set(["fake-token-1", "fake-token-2", "bearer-fake-token"]);

function parseBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  return authHeader.slice(7).trim() || null;
}

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const token = parseBearerToken(req.headers.authorization);

  if (!token) {
    res.status(401).json({ error: "Missing or invalid Authorization header" });
    return;
  }

  if (!FAKE_VALID_TOKENS.has(token)) {
    res.status(401).json({ error: "Invalid token" });
    return;
  }

  const payload = decodeFakeToken(token);
  req.auth = payload;
  next();
}

function decodeFakeToken(token: string): AuthPayload {
  if (token === "bearer-fake-token" || token === "fake-token-1") {
    return { userId: "user-1", email: "user1@example.com" };
  }
  return { userId: "user-2", email: "user2@example.com" };
}
