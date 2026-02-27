import { useQuery } from "@tanstack/react-query";
import { getCompanyCalls } from "./calls.api";

const companyCallsQueryKey = (companyId: string) =>
  ["companyCalls", companyId] as const;

export function useCompanyCalls(companyId: string | undefined) {
  return useQuery({
    queryKey: companyCallsQueryKey(companyId ?? ""),
    queryFn: ({ signal }) => getCompanyCalls(companyId!, signal),
    enabled: Boolean(companyId),
    staleTime: 30 * 1000,
  });
}
