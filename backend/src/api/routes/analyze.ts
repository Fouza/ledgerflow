import { Router, Request, Response } from "express";
import { z } from "zod";
import * as companyRepo from "../../db/repositories/companyRepository";
import { Call } from "../../db/models/Call";
import { startCallAnalysisJob } from "../../services/callAnalysisService";

const bodySchema = z.object({
  companyId: z.string().min(1),
  callIds: z.array(z.string().min(1)).min(1),
  sections: z.array(z.string()).optional(),
});

const router = Router();

router.post("/", async (req: Request, res: Response) => {
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid body",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { companyId, callIds, sections: rawSections } = parsed.data;
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const company = await companyRepo.getCompany(companyId);
  if (!company) {
    res.status(400).json({ error: "Company not found" });
    return;
  }

  const calls = await Call.find({
    publicId: { $in: callIds },
    companyPublicId: companyId,
  }).select("publicId");
  const foundIds = new Set(calls.map((c) => c.publicId));
  const missing = callIds.filter((id) => !foundIds.has(id));
  if (missing.length > 0) {
    res.status(400).json({
      error: "One or more calls not found or do not belong to this company",
      callIds: missing,
    });
    return;
  }

  const sections =
    rawSections && rawSections.length > 0
      ? rawSections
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
  });
});

export default router;
