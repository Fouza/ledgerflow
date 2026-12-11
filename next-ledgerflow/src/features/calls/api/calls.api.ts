import { apiClient } from "@/shared/api/client";
import { callArraySchema, type Call } from "./calls.schemas";

export async function getCompanyCalls(
  companyId: string,
  signal?: AbortSignal
): Promise<Call[]> {
  const raw = await apiClient<unknown>(
    `companies/${encodeURIComponent(companyId)}/calls`,
    { signal }
  );
  return callArraySchema.parse(raw);
}
