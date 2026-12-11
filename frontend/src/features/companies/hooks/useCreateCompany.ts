import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCompany } from "../api/companies.api";

export function useCreateCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCompany,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"], exact: true });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
  });
}
