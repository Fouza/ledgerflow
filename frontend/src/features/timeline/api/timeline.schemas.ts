import { z } from "zod";

export const timelineItemRefSchema = z.object({
  kind: z.enum(["call", "job"]),
  id: z.string(),
});

export const timelineItemSchema = z.object({
  id: z.string(),
  companyId: z.string(),
  type: z.enum([
    "call",
    "note",
    "email",
    "sms",
    "task",
    "call_analysis",
  ]),
  occurredAt: z.string(),
  title: z.string(),
  subtitle: z.string().optional(),
  meta: z.record(z.unknown()).optional(),
  ref: timelineItemRefSchema.optional(),
  /** Tasks only. */
  done: z.boolean().optional(),
});

export type TimelineItemRef = z.infer<typeof timelineItemRefSchema>;
export type TimelineItem = z.infer<typeof timelineItemSchema>;

export const timelineItemArraySchema = z.array(timelineItemSchema);

export const ACTIVITY_TYPES = ["note", "task", "email", "sms"] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export interface NewActivity {
  type: ActivityType;
  title: string;
  details?: string;
  /** Tasks only, as YYYY-MM-DD. */
  due?: string;
}
