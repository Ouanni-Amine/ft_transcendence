import { z } from "zod";

export const organizationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(48, "Name must be at most 48 characters"),
  description: z
    .string()
    .trim()
    .max(140, "Description must be at most 140 characters")
    .optional(),
});

export type OrganizationInput = z.infer<typeof organizationSchema>;