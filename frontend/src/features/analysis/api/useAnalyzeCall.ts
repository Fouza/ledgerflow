import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { analyzeCall } from "./analyzeCall.api";

const companyCallsQueryKey = (companyId: string) =>
  ["companyCalls", companyId] as const;

export function useAnalyzeCall(companyId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: analyzeCall,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: companyCallsQueryKey(variables.companyId),
      });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Analysis failed");
    },
  });
}
