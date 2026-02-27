import { z } from "zod";

export const callAnalysisSchema = z.object({
  analyzedAt: z.string().optional(),
  loadingSections: z.array(z.string()).optional(),
  sections: z.record(z.string(), z.string()).optional(),
});

export const callSchema = z.object({
  id: z.string(),
  companyId: z.string(),
  direction: z.enum(["inbound", "outbound"]),
  status: z.enum(["completed", "missed", "voicemail"]),
  occurredAt: z.string(),
  durationSec: z.number(),
  contactName: z.string(),
  phone: z.string(),
  hasRecording: z.boolean(),
  analysis: callAnalysisSchema.optional(),
});

export type CallAnalysis = z.infer<typeof callAnalysisSchema>;
export type Call = z.infer<typeof callSchema>;

export const callArraySchema = z.array(callSchema);
