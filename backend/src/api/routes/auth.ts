import { Router, Request, Response } from "express";

const router = Router();

const FAKE_TOKEN = "bearer-fake-token";

router.post("/login", (req: Request, res: Response) => {
  const email = (req.body?.email as string) ?? "user@example.com";
  const id = email.includes("2") ? "user-2" : "user-1";
  res.json({
    token: FAKE_TOKEN,
    user: { id, email },
  });
});

export default router;
