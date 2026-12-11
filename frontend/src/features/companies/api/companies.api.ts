import { apiClient } from "@/shared/api/client";
import {
  companyListSchema,
  companySchema,
  type Company,
  type CompanyListItem,
} from "./companies.schemas";

export async function getCompanies(signal?: AbortSignal): Promise<CompanyListItem[]> {
  return companyListSchema.parse(await apiClient<unknown>("companies", { signal }));
}

export async function getCompany(id: string, signal?: AbortSignal): Promise<Company> {
  return companySchema.parse(
    await apiClient<unknown>(`companies/${encodeURIComponent(id)}`, { signal })
  );
}

export async function createCompany(name: string): Promise<Company> {
  return companySchema.parse(
    await apiClient<unknown>("companies", { method: "POST", body: { name } })
  );
}
