import { Router, Request, Response } from "express";
import { z } from "zod";
import * as callRepo from "../../db/repositories/callRepository";
import { startCallAnalysisJob } from "../../services/callAnalysisService";
import { sectionsSchema } from "../../services/analysis/sections";

// Mounted behind requireCompany.
const router = Router({ mergeParams: true });

const analyzeDayBodySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD"),
  sections: sectionsSchema,
});

router.get("/", async (req: Request<{ id: string }>, res: Response) => {
  res.json(await callRepo.listCallsByCompany(req.params.id));
});

router.post("/analyze-day", async (req: Request<{ id: string }>, res: Response) => {
  const companyId = req.params.id;
  const parsed = analyzeDayBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid body",
      details: parsed.error.flatten().fieldErrors,
    });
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
  const { jobId, sections } = await startCallAnalysisJob({
    companyId,
    callIds,
    sections: parsed.data.sections,
    userId: req.auth!.userId,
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
