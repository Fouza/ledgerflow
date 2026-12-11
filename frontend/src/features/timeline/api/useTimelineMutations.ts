import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { addActivity, setTaskDone } from "./timeline.api";
import type { NewActivity } from "./timeline.schemas";

/** Returns the refetch promise, so a mutation stays pending until the new data is on screen. */
function useRefreshTimeline(companyId: string) {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["companyTimeline", companyId] }),
      queryClient.invalidateQueries({ queryKey: ["overview"] }),
    ]);
}

export function useAddActivity(companyId: string) {
  const refresh = useRefreshTimeline(companyId);
  return useMutation({
    mutationFn: (activity: NewActivity) => addActivity(companyId, activity),
    onSuccess: refresh,
  });
}

export function useSetTaskDone(companyId: string, taskId: string) {
  const refresh = useRefreshTimeline(companyId);
  return useMutation({
    mutationFn: (done: boolean) => setTaskDone(companyId, taskId, done),
    onSuccess: refresh,
    onError: (err) => toast.error(err.message),
  });
}
