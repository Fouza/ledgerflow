import { apiClient } from "@/shared/api/client";

export interface AnalyzeDayParams {
  date: string; // YYYY-MM-DD
  sections?: string[];
}

export interface AnalyzeDayResponse {
  jobId: string;
  companyId: string;
  callIds: string[];
  sections: string[];
  date: string;
}

export async function analyzeDay(
  companyId: string,
  params: AnalyzeDayParams
): Promise<AnalyzeDayResponse> {
  return apiClient<AnalyzeDayResponse>(
    `companies/${companyId}/calls/analyze-day`,
    {
      method: "POST",
      body: params,
    }
  );
}
