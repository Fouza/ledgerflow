import { useQuery } from "@tanstack/react-query";
import { getCompanies } from "../api/companies.api";

const companiesQueryKey = ["companies"] as const;

export function useCompanies() {
  return useQuery({
    queryKey: companiesQueryKey,
    queryFn: ({ signal }) => getCompanies(signal),
  });
}
