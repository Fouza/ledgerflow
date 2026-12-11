import { Router, Request, Response } from "express";
import * as companyRepo from "../../db/repositories/companyRepository";
import { Call } from "../../db/models/Call";

const router = Router();

router.get("/companies/:id/calls-with-transcripts", async (req: Request<{ id: string }>, res: Response) => {
  const companyPublicId = req.params.id;
  if (!companyPublicId) {
    res.status(400).json({ error: "Company id required" });
    return;
  }
  const company = await companyRepo.getCompany(companyPublicId, req.auth!.userId);
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }
  const calls = await Call.find({ companyPublicId })
    .select("publicId transcriptText")
    .lean();
  const items = calls.map((c) => ({
    id: c.publicId,
    hasTranscript: Boolean(c.transcriptText && String(c.transcriptText).trim()),
  }));
  res.json(items);
});

export default router;
