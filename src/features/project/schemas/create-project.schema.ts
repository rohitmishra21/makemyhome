import { z } from "zod";
import { TEXT_LIMITS } from "@/lib/constants";

/** Create the user's one home project — API Design §4 (POST /api/project). */
export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter a name for your home")
    .max(TEXT_LIMITS.name, `Name can be up to ${TEXT_LIMITS.name} characters`),
  address: z
    .string()
    .trim()
    .max(TEXT_LIMITS.long, `Address can be up to ${TEXT_LIMITS.long} characters`),
});

export type CreateProjectValues = z.infer<typeof createProjectSchema>;
