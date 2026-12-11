import { apiClient } from "@/shared/api/client";
import {
  timelineItemArraySchema,
  timelineItemSchema,
  type NewActivity,
  type TimelineItem,
} from "./timeline.schemas";

const timelinePath = (companyId: string) =>
  `companies/${encodeURIComponent(companyId)}/timeline`;

export async function getCompanyTimeline(
  companyId: string,
  signal?: AbortSignal
): Promise<TimelineItem[]> {
  const raw = await apiClient<unknown>(timelinePath(companyId), { signal });
  return timelineItemArraySchema.parse(raw);
}

export async function addActivity(
  companyId: string,
  activity: NewActivity
): Promise<TimelineItem> {
  const raw = await apiClient<unknown>(timelinePath(companyId), {
    method: "POST",
    body: activity,
  });
  return timelineItemSchema.parse(raw);
}

export async function setTaskDone(
  companyId: string,
  taskId: string,
  done: boolean
): Promise<TimelineItem> {
  const raw = await apiClient<unknown>(
    `${timelinePath(companyId)}/${encodeURIComponent(taskId)}`,
    { method: "PATCH", body: { done } }
  );
  return timelineItemSchema.parse(raw);
}
