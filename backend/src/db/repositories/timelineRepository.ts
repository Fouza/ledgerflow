import { randomBytes } from "crypto";
import { Call, type ICall } from "../models/Call";
import { TimelineItem, type ITimelineItem } from "../models/TimelineItem";
import { ownedBy, visibleTo } from "../ownership";

export const ACTIVITY_TYPES = ["note", "task", "email", "sms"] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export interface TimelineItemResponse {
  id: string;
  companyId: string;
  type: "call" | "call_analysis" | ActivityType;
  occurredAt: string;
  title: string;
  subtitle?: string;
  meta?: Record<string, unknown>;
  ref?: { kind: "call" | "job"; id: string };
  /** Tasks only. */
  done?: boolean;
}

export interface NewActivity {
  type: ActivityType;
  title: string;
  details?: string;
  /** Tasks only, as YYYY-MM-DD. */
  due?: string;
}

function formatDuration(sec: number): string {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function fromCall(call: ICall): TimelineItemResponse {
  return {
    id: call.publicId,
    companyId: call.companyPublicId,
    type: "call",
    occurredAt: call.occurredAt.toISOString(),
    title:
      call.direction === "inbound"
        ? `Inbound call with ${call.contactName}`
        : `Outbound call to ${call.contactName}`,
    subtitle: `${call.status} • ${formatDuration(call.durationSec)}`,
    meta: {
      durationSec: call.durationSec,
      status: call.status,
      contactName: call.contactName,
      phone: call.phone,
    },
    ref: { kind: "call", id: call.publicId },
  };
}

function fromAnalysis(call: ICall): TimelineItemResponse[] {
  if (!call.analysis?.analyzedAt || !call.analysis.sections) return [];
  const sections = Object.keys(call.analysis.sections);
  return [
    {
      id: `ti-analysis-${call.publicId}`,
      companyId: call.companyPublicId,
      type: "call_analysis",
      occurredAt: call.analysis.analyzedAt.toISOString(),
      title: "Call analysis completed",
      subtitle: `${call.contactName} • ${sections.length} section${sections.length !== 1 ? "s" : ""}`,
      meta: { sections },
      ref: { kind: "call", id: call.publicId },
    },
  ];
}

function fromActivity(item: ITimelineItem, userId: string): TimelineItemResponse {
  return {
    id: item.publicId,
    companyId: item.companyPublicId,
    type: item.type,
    occurredAt: item.occurredAt.toISOString(),
    title: item.title,
    subtitle: item.subtitle,
    meta: item.meta,
    ...(item.type === "task" && { done: item.doneBy?.includes(userId) ?? false }),
  };
}

/** Calls, their analyses, and the stored notes, tasks, emails and messages, newest first. */
export async function getTimeline(
  companyPublicIds: string[],
  userId: string
): Promise<TimelineItemResponse[]> {
  const companyPublicId = { $in: companyPublicIds };
  const [calls, activities] = await Promise.all([
    Call.find({ companyPublicId }).select("-transcriptText").lean(),
    TimelineItem.find({
      companyPublicId,
      type: { $in: ACTIVITY_TYPES },
      ...visibleTo(userId),
    }).lean(),
  ]);
  return [
    ...calls.map(fromCall),
    ...calls.flatMap(fromAnalysis),
    ...activities.map((item) => fromActivity(item, userId)),
  ].sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt));
}

export async function addActivity(
  companyPublicId: string,
  { type, title, details, due }: NewActivity,
  userId: string
): Promise<TimelineItemResponse> {
  const item = await TimelineItem.create({
    publicId: `ti-${randomBytes(8).toString("hex")}`,
    companyPublicId,
    type,
    occurredAt: new Date(),
    title,
    subtitle: details,
    meta: due ? { due } : undefined,
    ...ownedBy(userId),
  });
  return fromActivity(item.toObject(), userId);
}

/** Returns null when the task does not exist or belongs to another user. */
export async function setTaskDone(
  companyPublicId: string,
  publicId: string,
  done: boolean,
  userId: string
): Promise<TimelineItemResponse | null> {
  const item = await TimelineItem.findOneAndUpdate(
    { publicId, companyPublicId, type: "task", ...visibleTo(userId) },
    done ? { $addToSet: { doneBy: userId } } : { $pull: { doneBy: userId } },
    { new: true }
  ).lean();
  return item ? fromActivity(item, userId) : null;
}
