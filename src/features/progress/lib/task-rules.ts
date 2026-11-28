import type { ProgressStatus } from "@/lib/constants";
import { isValidBusinessDate } from "@/lib/dates";
import type { ProgressTask } from "@/features/progress/types";

export const STATUS_LABELS: Record<ProgressStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  completed: "Completed",
};

/**
 * API Design §9: a task marked Completed without a date gets today's date; moving it back
 * to Not started / In progress clears the date.
 */
export function withStatus<T extends Pick<ProgressTask, "status" | "completionDate">>(
  task: T,
  status: ProgressStatus,
  today: string,
): T {
  return {
    ...task,
    status,
    completionDate: status === "completed" ? (task.completionDate ?? today) : null,
  };
}

/** The completion date can be changed to an earlier day, never to a future one. */
export function completionDateError(date: string, today: string): string | null {
  if (!isValidBusinessDate(date)) return "Choose the completion date";
  if (date > today) return "The completion date can't be in the future";
  return null;
}
