import { useQuery } from "@tanstack/react-query";
import { getCompany } from "../api/companies.api";

const companyQueryKey = (id: string) => ["companies", id] as const;

export function useCompany(companyId: string | undefined) {
  return useQuery({
    queryKey: companyQueryKey(companyId ?? ""),
    queryFn: ({ signal }) => getCompany(companyId!, signal),
    enabled: Boolean(companyId),
  });
}
