import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { timelineItemSchema } from "@/features/timeline/api/timeline.schemas";
import { apiClient } from "@/shared/api/client";

const overviewItemSchema = timelineItemSchema.extend({ companyName: z.string() });

const overviewSchema = z.object({
  totals: z.object({
    companies: z.number(),
    calls: z.number(),
    recordedCalls: z.number(),
    analysedCalls: z.number(),
    openTasks: z.number(),
  }),
  openTasks: z.array(overviewItemSchema),
  recentActivity: z.array(overviewItemSchema),
});

export function useOverview() {
  return useQuery({
    queryKey: ["overview"],
    queryFn: async ({ signal }) =>
      overviewSchema.parse(await apiClient<unknown>("overview", { signal })),
  });
}
