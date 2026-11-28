import { z } from "zod";
import { TEXT_LIMITS } from "@/lib/constants";

/** A stage or room name that is not already used (case-insensitive). */
export function uniqueName(label: string, existing: string[], except?: string) {
  const taken = new Set(
    existing.filter((n) => n !== except).map((n) => n.trim().toLowerCase()),
  );
  return z
    .string()
    .trim()
    .min(1, `Enter a ${label} name`)
    .max(TEXT_LIMITS.name, `Name can be up to ${TEXT_LIMITS.name} characters`)
    .refine((v) => !taken.has(v.toLowerCase()), `This ${label} already exists`);
}

/**
 * POST /api/stages (API Design §9): name and weight. Weights are whole numbers 0–100;
 * they do not need to add up to 100.
 */
export function stageFormSchema(existingNames: string[]) {
  return z.object({
    name: uniqueName("stage", existingNames),
    weight: z
      .string()
      .trim()
      .regex(/^\d{1,3}$/, "Enter a whole number from 0 to 100")
      .refine((v) => Number(v) <= 100, "Enter a whole number from 0 to 100"),
  });
}

export type StageFormValues = z.infer<ReturnType<typeof stageFormSchema>>;
