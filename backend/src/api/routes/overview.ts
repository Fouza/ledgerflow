import { Router, Request, Response } from "express";
import { Call } from "../../db/models/Call";
import * as companyRepo from "../../db/repositories/companyRepository";
import * as timelineRepo from "../../db/repositories/timelineRepository";

const LIST_LENGTH = 6;

const router = Router();

/** What the dashboard shows: totals, open tasks and the latest activity across companies. */
router.get("/", async (req: Request, res: Response) => {
  const userId = req.auth!.userId;
  const companies = await companyRepo.listCompanies(userId);
  const companyIds = companies.map((c) => c.id);
  const names = new Map(companies.map((c) => [c.id, c.name]));

  const [timeline, recorded, analysed] = await Promise.all([
    timelineRepo.getTimeline(companyIds, userId),
    Call.countDocuments({ companyPublicId: { $in: companyIds }, hasRecording: true }),
    Call.countDocuments({
      companyPublicId: { $in: companyIds },
      "analysis.analyzedAt": { $exists: true },
    }),
  ]);

  const items = timeline.map((item) => ({ ...item, companyName: names.get(item.companyId) }));
  const dueDate = (item: (typeof items)[number]) => String(item.meta?.due ?? "9999");
  const openTasks = items
    .filter((item) => item.type === "task" && !item.done)
    .sort((a, b) => dueDate(a).localeCompare(dueDate(b)));

  res.json({
    totals: {
      companies: companies.length,
      calls: companies.reduce((sum, c) => sum + c.callCount, 0),
      recordedCalls: recorded,
      analysedCalls: analysed,
      openTasks: openTasks.length,
    },
    openTasks: openTasks.slice(0, LIST_LENGTH),
    recentActivity: items.slice(0, LIST_LENGTH),
  });
});

export default router;
