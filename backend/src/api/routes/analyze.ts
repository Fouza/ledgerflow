import { Router, Request, Response } from "express";
import { z } from "zod";
import * as companyRepo from "../../db/repositories/companyRepository";
import { Call } from "../../db/models/Call";
import { startCallAnalysisJob } from "../../services/callAnalysisService";
import { sectionsSchema } from "../../services/analysis/sections";

const bodySchema = z.object({
  companyId: z.string().min(1),
  callIds: z.array(z.string().min(1)).min(1).max(50),
  sections: sectionsSchema,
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

  const { companyId, callIds, sections: requestedSections } = parsed.data;
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const company = await companyRepo.getCompany(companyId, userId);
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

  const { jobId, sections } = await startCallAnalysisJob({
    companyId,
    callIds,
    sections: requestedSections,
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
