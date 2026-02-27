import { useQuery } from "@tanstack/react-query";
import { getCompanyTimeline } from "./timeline.api";

const companyTimelineQueryKey = (companyId: string) =>
  ["companyTimeline", companyId] as const;

export function useCompanyTimeline(companyId: string | undefined) {
  return useQuery({
    queryKey: companyTimelineQueryKey(companyId ?? ""),
    queryFn: ({ signal }) => getCompanyTimeline(companyId!, signal),
    enabled: Boolean(companyId),
  });
}
