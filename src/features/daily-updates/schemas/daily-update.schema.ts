import { z } from "zod";
import { TEXT_LIMITS } from "@/lib/constants";
import { isValidBusinessDate } from "@/lib/dates";

/** Upper bound for the workers stepper — a sanity limit, not a business rule. */
export const MAX_WORKERS = 999;

const optionalText = (label: string) =>
  z
    .string()
    .trim()
    .max(TEXT_LIMITS.long, `${label} can be up to ${TEXT_LIMITS.long} characters`);

export const entrySchema = z
  .object({
    roomId: z.string().min(1, "Choose the room or area"),
    description: z
      .string()
      .trim()
      .min(1, "Describe the work done")
      .max(TEXT_LIMITS.long, `Description can be up to ${TEXT_LIMITS.long} characters`),
    /** "" = not linked to a task. */
    taskId: z.string(),
    /** Required only when a task is linked (API Design §10). */
    newStatus: z.enum(["", "in_progress", "completed"]),
    /** Edit only: the task this entry already moved, e.g. "Wall plaster → Completed" (read-only). */
    linkedNote: z.string().optional(),
  })
  .refine((e) => !e.taskId || e.newStatus !== "", {
    message: "Choose the task's new status",
    path: ["newStatus"],
  });

/**
 * Add / edit a daily update (PRD §9, API Design §10): date, workers present (0 or more),
 * at least one entry, optional tomorrow's plan and remarks. Only one update per date, and
 * never for a future day.
 */
export function dailyUpdateSchema({ today, takenDates }: { today: string; takenDates: string[] }) {
  const taken = new Set(takenDates);
  return z.object({
    date: z
      .string()
      .refine(isValidBusinessDate, "Choose the date")
      .refine((d) => !today || d <= today, "The date can't be in the future")
      .refine((d) => !taken.has(d), "There is already an update for this date — open it and add to it"),
    workersPresent: z
      .string()
      .trim()
      .regex(/^\d+$/, "Enter the number of workers (0 or more)")
      .refine((v) => Number(v) <= MAX_WORKERS, `Enter a number up to ${MAX_WORKERS}`),
    entries: z.array(entrySchema).min(1, "Add at least one work entry"),
    tomorrowPlan: optionalText("Tomorrow's plan"),
    remarks: optionalText("Remarks"),
  });
}

export type DailyUpdateFormValues = z.infer<ReturnType<typeof dailyUpdateSchema>>;
export type EntryFormValues = DailyUpdateFormValues["entries"][number];

export const EMPTY_ENTRY: EntryFormValues = { roomId: "", description: "", taskId: "", newStatus: "" };

export const EMPTY_DAILY_UPDATE: DailyUpdateFormValues = {
  date: "",
  workersPresent: "0",
  entries: [EMPTY_ENTRY],
  tomorrowPlan: "",
  remarks: "",
};

/** Body for POST /api/daily-updates (and PATCH, where entries replace all entries). */
export function toDailyUpdatePayload(values: DailyUpdateFormValues, fileIds: string[] = []) {
  return {
    date: values.date,
    workersPresent: Number(values.workersPresent),
    entries: values.entries.map((e) => ({
      roomId: e.roomId,
      description: e.description.trim(),
      ...(e.taskId ? { taskId: e.taskId, newStatus: e.newStatus } : {}),
    })),
    tomorrowPlan: values.tomorrowPlan.trim() || null,
    remarks: values.remarks.trim() || null,
    fileIds,
  };
}
