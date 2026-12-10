import { z } from "zod";

export const ANALYSIS_SECTIONS = [
  "Summary",
  "Deal Overview",
  "To-do List",
  "Draft Email",
  "Risks",
  "Next Actions",
] as const;

export const sectionsSchema = z.array(z.enum(ANALYSIS_SECTIONS)).optional();
