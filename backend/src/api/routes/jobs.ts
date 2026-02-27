import { Router, Request, Response } from "express";
import { Job } from "../../db/models/Job";
import * as companyRepo from "../../db/repositories/companyRepository";

const router = Router();

router.get("/:jobId", async (req: Request, res: Response) => {
  const job = await Job.findOne({ publicId: req.params.jobId }).lean();
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  res.json({
    id: job.publicId,
    type: job.type,
    companyId: job.companyPublicId,
    callIds: job.callPublicIds,
    sections: job.sections,
    status: job.status,
    progress: job.progress,
    error: job.error,
    createdAt: job.createdAt,
  });
});

export default router;
