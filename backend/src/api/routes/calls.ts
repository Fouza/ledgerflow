import { Router, Request, Response } from "express";
import { z } from "zod";
import * as companyRepo from "../../db/repositories/companyRepository";
import * as callRepo from "../../db/repositories/callRepository";
import { startCallAnalysisJob } from "../../services/callAnalysisService";

const router = Router({ mergeParams: true });

const analyzeDayBodySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD"),
  sections: z.array(z.string()).optional(),
});

router.get("/", async (req: Request, res: Response) => {
  const companyPublicId = req.params.id;
  if (!companyPublicId) {
    res.status(400).json({ error: "Company id required" });
    return;
  }
  const company = await companyRepo.getCompany(companyPublicId);
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }
  const calls = await callRepo.listCallsByCompany(companyPublicId);
  res.json(calls);
});

router.post("/analyze-day", async (req: Request, res: Response) => {
  const companyId = req.params.id;
  if (!companyId) {
    res.status(400).json({ error: "Company id required" });
    return;
  }
  const parsed = analyzeDayBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid body",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const company = await companyRepo.getCompany(companyId);
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }
  const callIds = await callRepo.getCallIdsByCompanyAndDay(
    companyId,
    parsed.data.date
  );
  if (callIds.length === 0) {
    res.status(400).json({
      error: "No calls with recording on this day",
      date: parsed.data.date,
    });
    return;
  }
  const sections =
    parsed.data.sections && parsed.data.sections.length > 0
      ? parsed.data.sections
      : [
          "Summary",
          "Deal Overview",
          "To-do List",
          "Draft Email",
          "Risks",
          "Next Actions",
        ];
  const jobId = startCallAnalysisJob({
    companyId,
    callIds,
    sections,
    userId,
  });
  res.status(202).json({
    jobId,
    companyId,
    callIds,
    sections,
    date: parsed.data.date,
  });
});

export default router;
