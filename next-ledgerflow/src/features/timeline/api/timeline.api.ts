import { apiClient } from "@/shared/api/client";
import { timelineItemArraySchema, type TimelineItem } from "./timeline.schemas";

export async function getCompanyTimeline(
  companyId: string,
  signal?: AbortSignal
): Promise<TimelineItem[]> {
  const raw = await apiClient<unknown>(
    `companies/${encodeURIComponent(companyId)}/timeline`,
    { signal }
  );
  return timelineItemArraySchema.parse(raw);
}
