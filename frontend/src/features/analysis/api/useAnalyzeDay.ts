import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { analyzeDay } from "./analyzeDay.api";

export function useAnalyzeDay(companyId: string) {
  return useMutation({
    mutationFn: (params: { date: string; sections?: string[] }) =>
      analyzeDay(companyId, params),
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Analysis failed");
    },
  });
}
