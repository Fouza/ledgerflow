import { Router, Request, Response } from "express";
import { z } from "zod";
import { login, loginAsDemo } from "../../services/authService";

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(200),
});

router.post("/login", async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter a valid email and password" });
    return;
  }
  const session = await login(parsed.data.email, parsed.data.password);
  if (!session) {
    res.status(401).json({ error: "Wrong email or password" });
    return;
  }
  res.json(session);
});

router.post("/demo", async (_req: Request, res: Response) => {
  res.json(await loginAsDemo());
});

export default router;
