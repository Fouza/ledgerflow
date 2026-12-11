import { CheckSquare, FileText, Mail, MessageSquare, Phone, Sparkles } from "lucide-react";
import type { TimelineItem } from "./api/timeline.schemas";

export const timelineTypes: Record<
  TimelineItem["type"],
  { icon: typeof FileText; label: string }
> = {
  note: { icon: FileText, label: "Note" },
  task: { icon: CheckSquare, label: "Task" },
  call: { icon: Phone, label: "Call" },
  sms: { icon: MessageSquare, label: "SMS" },
  email: { icon: Mail, label: "Email" },
  call_analysis: { icon: Sparkles, label: "Call analysis" },
};

/** Where an item can be read in full: its call, or its place on the company page. */
export function timelineItemUrl(item: TimelineItem): string {
  const company = `/entities/${encodeURIComponent(item.companyId)}`;
  if (item.ref?.kind === "call") {
    return `${company}?tab=calls&callId=${encodeURIComponent(item.ref.id)}`;
  }
  return item.type === "task" ? `${company}?tab=tasks` : company;
}
