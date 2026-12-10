import { Router, Request, Response } from "express";
import * as companyRepo from "../../db/repositories/companyRepository";
import * as timelineRepo from "../../db/repositories/timelineRepository";
import { Job } from "../../db/models/Job";
import callsRoutes from "./calls";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  const companies = await companyRepo.listCompanies();
  res.json(companies);
});

router.get("/:id/timeline", async (req: Request<{ id: string }>, res: Response) => {
  const companyPublicId = req.params.id;
  const company = await companyRepo.getCompany(companyPublicId);
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }
  const items = await timelineRepo.getCompanyTimeline(companyPublicId);
  res.json(items);
});

router.get("/:id/jobs", async (req: Request<{ id: string }>, res: Response) => {
  const companyPublicId = req.params.id;
  const type = (req.query.type as string) ?? "CALL_ANALYSIS";
  const company = await companyRepo.getCompany(companyPublicId);
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }
  const jobs = await Job.find({ companyPublicId, type })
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

router.get("/:id", async (req: Request<{ id: string }>, res: Response) => {
  const company = await companyRepo.getCompany(req.params.id);
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }
  res.json(company);
});

router.use("/:id/calls", callsRoutes);

export default router;
