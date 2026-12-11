import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config/env";
import { User, type IUser } from "../db/models/User";
import { DEMO_USER_ID } from "../db/ownership";

export interface AuthPayload {
  userId: string;
  email: string;
}

export interface Session {
  token: string;
  user: { id: string; email: string };
}

/** Public on purpose: the demo account only sees seeded sample data. */
export const DEMO_USER = {
  publicId: DEMO_USER_ID,
  email: "demo@ledgerflow.example",
  password: "ledgerflow-demo",
} as const;

const TOKEN_TTL = "12h";

/** Every demo sign-in gets its own id, so visitors never see what other visitors add. */
function createSession(user: Pick<IUser, "publicId" | "email">): Session {
  const userId =
    user.publicId === DEMO_USER_ID
      ? `${DEMO_USER_ID}-${randomBytes(8).toString("hex")}`
      : user.publicId;
  const token = jwt.sign({ email: user.email }, config.jwtSecret, {
    subject: userId,
    expiresIn: TOKEN_TTL,
  });
  return { token, user: { id: userId, email: user.email } };
}

/** Returns null when the token is missing, expired, or not signed by this server. */
export function verifyToken(token: string | null | undefined): AuthPayload | null {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
    if (typeof payload === "string" || !payload.sub) return null;
    return { userId: payload.sub, email: String(payload.email) };
  } catch {
    return null;
  }
}

export async function login(email: string, password: string): Promise<Session | null> {
  const user = await User.findOne({ email: email.trim().toLowerCase() }).lean();
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return null;
  return createSession(user);
}

export async function ensureDemoUser(): Promise<void> {
  if (await User.exists({ publicId: DEMO_USER.publicId })) return;
  const passwordHash = await bcrypt.hash(DEMO_USER.password, 10);
  await User.updateOne(
    { publicId: DEMO_USER.publicId },
    { $setOnInsert: { email: DEMO_USER.email, passwordHash } },
    { upsert: true }
  );
}

export async function loginAsDemo(): Promise<Session> {
  await ensureDemoUser();
  return createSession(DEMO_USER);
}
