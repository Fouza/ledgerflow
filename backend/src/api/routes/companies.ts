import { Router, Request, Response } from "express";
import { z } from "zod";
import * as companyRepo from "../../db/repositories/companyRepository";
import * as timelineRepo from "../../db/repositories/timelineRepository";
import { Job } from "../../db/models/Job";
import { requireCompany } from "../../middleware/requireCompany";
import callsRoutes from "./calls";

const companySchema = z.object({
  name: z.string().trim().min(1, "Enter a company name").max(80, "Use 80 characters or fewer"),
});

const activitySchema = z
  .object({
    type: z.enum(timelineRepo.ACTIVITY_TYPES),
    title: z.string().trim().min(1, "Enter a title").max(120, "Use 120 characters or fewer"),
    details: z.string().trim().max(1000, "Use 1000 characters or fewer").optional(),
    due: z.string().date("Enter a valid date").optional(),
  })
  .refine((activity) => !activity.due || activity.type === "task", {
    message: "Only a task can have a due date",
    path: ["due"],
  });

const taskSchema = z.object({ done: z.boolean() });

function sendInvalidBody(res: Response, error: z.ZodError): void {
  res.status(400).json({
    error: error.issues[0]?.message ?? "Invalid body",
    details: error.flatten().fieldErrors,
  });
}

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  res.json(await companyRepo.listCompanies(req.auth!.userId));
});

router.post("/", async (req: Request, res: Response) => {
  const parsed = companySchema.safeParse(req.body);
  if (!parsed.success) {
    sendInvalidBody(res, parsed.error);
    return;
  }
  const company = await companyRepo.createCompany(parsed.data.name, req.auth!.userId);
  if (!company) {
    res.status(409).json({ error: "You already have a company with this name" });
    return;
  }
  res.status(201).json(company);
});

router.use("/:id", requireCompany);

router.get("/:id", (req: Request, res: Response) => {
  res.json(req.company);
});

router.get("/:id/timeline", async (req: Request<{ id: string }>, res: Response) => {
  res.json(await timelineRepo.getTimeline([req.params.id], req.auth!.userId));
});

router.post("/:id/timeline", async (req: Request<{ id: string }>, res: Response) => {
  const parsed = activitySchema.safeParse(req.body);
  if (!parsed.success) {
    sendInvalidBody(res, parsed.error);
    return;
  }
  const item = await timelineRepo.addActivity(req.params.id, parsed.data, req.auth!.userId);
  res.status(201).json(item);
});

router.patch(
  "/:id/timeline/:itemId",
  async (req: Request<{ id: string; itemId: string }>, res: Response) => {
    const parsed = taskSchema.safeParse(req.body);
    if (!parsed.success) {
      sendInvalidBody(res, parsed.error);
      return;
    }
    const task = await timelineRepo.setTaskDone(
      req.params.id,
      req.params.itemId,
      parsed.data.done,
      req.auth!.userId
    );
    if (!task) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    res.json(task);
  }
);

router.get("/:id/jobs", async (req: Request<{ id: string }>, res: Response) => {
  const type = (req.query.type as string) ?? "CALL_ANALYSIS";
  const jobs = await Job.find({ companyPublicId: req.params.id, type })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
  res.json(
    jobs.map((j) => ({
      id: j.publicId,
      type: j.type,
      companyId: j.companyPublicId,
      callIds: j.callPublicIds,
      sections: j.sections,
      status: j.status,
      progress: j.progress,
      error: j.error,
      createdAt: j.createdAt,
    }))
  );
});

router.use("/:id/calls", callsRoutes);

export default router;
