import { useSetTaskDone } from "../api/useTimelineMutations";
import type { TimelineItem } from "../api/timeline.schemas";

/** Shows the new state at once and goes back if the server refuses it. */
export function TaskCheckbox({ task }: { task: TimelineItem }) {
  const { mutate, isPending, variables } = useSetTaskDone(task.companyId, task.id);
  const checked = isPending ? variables : Boolean(task.done);

  return (
    <input
      type="checkbox"
      className="h-5 w-5 shrink-0 cursor-pointer accent-primary"
      checked={checked}
      onChange={(event) => {
        if (!isPending) mutate(event.target.checked);
      }}
      aria-label={`Done: ${task.title}`}
    />
  );
}
