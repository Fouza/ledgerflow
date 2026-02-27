import { apiClient } from "@/shared/api/client";

export interface AnalyzeCallParams {
  companyId: string;
  callIds: string[];
  sections?: string[];
}

export interface AnalyzeCallResponse {
  jobId: string;
  companyId: string;
  callIds: string[];
  sections: string[];
}

export async function analyzeCall(
  params: AnalyzeCallParams
): Promise<AnalyzeCallResponse> {
  return apiClient<AnalyzeCallResponse>("analyze_call", {
    method: "POST",
    body: params,
  });
}
