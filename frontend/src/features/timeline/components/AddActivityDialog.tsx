import { useState } from "react";
import { toast } from "sonner";
import { FormDialog } from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAddActivity } from "../api/useTimelineMutations";
import { ACTIVITY_TYPES, type ActivityType } from "../api/timeline.schemas";
import { timelineTypes } from "../types";

interface AddActivityDialogProps {
  companyId: string;
  initialType: ActivityType;
  onClose: () => void;
}

export function AddActivityDialog({ companyId, initialType, onClose }: AddActivityDialogProps) {
  const [type, setType] = useState<ActivityType>(initialType);
  const { mutate, isPending, error } = useAddActivity(companyId);

  const save = (data: FormData) =>
    mutate(
      {
        type,
        title: String(data.get("title")),
        details: String(data.get("details")).trim() || undefined,
        due: String(data.get("due") ?? "") || undefined,
      },
      {
        onSuccess: () => {
          toast.success(`${timelineTypes[type].label} added`);
          onClose();
        },
      }
    );

  return (
    <FormDialog
      title="Add to the timeline"
      submitLabel={`Add ${type === "sms" ? "SMS" : type}`}
      isSaving={isPending}
      error={error}
      onSubmit={save}
      onClose={onClose}
    >
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Type</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {ACTIVITY_TYPES.map((value) => (
            <label key={value} className="flex cursor-pointer items-center gap-2 py-1.5 text-sm">
              <input
                type="radio"
                name="type"
                value={value}
                checked={type === value}
                onChange={() => setType(value)}
                className="h-4 w-4 accent-primary"
              />
              {timelineTypes[value].label}
            </label>
          ))}
        </div>
        {(type === "email" || type === "sms") && (
          <p className="text-xs text-muted-foreground">
            This only records it on the timeline. Nothing is sent.
          </p>
        )}
      </fieldset>
      <div className="space-y-2">
        <Label htmlFor="activity-title">{type === "email" ? "Subject" : "Title"}</Label>
        <Input
          id="activity-title"
          name="title"
          data-autofocus
          required
          maxLength={120}
          pattern=".*\S.*"
          title="Enter a title"
          autoComplete="off"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="activity-details">Details (optional)</Label>
        <Textarea id="activity-details" name="details" maxLength={1000} className="text-base md:text-sm" />
      </div>
      {type === "task" && (
        <div className="space-y-2">
          <Label htmlFor="activity-due">Due date (optional)</Label>
          <Input id="activity-due" name="due" type="date" max="9999-12-31" />
        </div>
      )}
    </FormDialog>
  );
}
