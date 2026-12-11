import { apiClient } from "@/shared/api/client";
import type { Company } from "./companies.schemas";

export async function getCompanies(signal?: AbortSignal): Promise<Company[]> {
  return apiClient<Company[]>("companies", { signal });
}

export async function getCompany(
  id: string,
  signal?: AbortSignal
): Promise<Company> {
  return apiClient<Company>(`companies/${encodeURIComponent(id)}`, {
    signal,
  });
}
