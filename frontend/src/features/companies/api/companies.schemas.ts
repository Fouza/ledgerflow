import { z } from "zod";

export const companySchema = z.object({
  id: z.string(),
  name: z.string(),
});

export const companyListSchema = z.array(
  companySchema.extend({
    callCount: z.number(),
    lastCallAt: z.string().optional(),
  })
);

export type Company = z.infer<typeof companySchema>;
export type CompanyListItem = z.infer<typeof companyListSchema>[number];
