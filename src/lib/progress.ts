import { TASK_SCORE, type ProgressStatus } from "@/lib/constants";

/**
 * Progress calculations — Database Design §5. Shared by the server (API) and the UI.
 */

type TaskLike = { status: ProgressStatus; isRequired: boolean };

/** Average task score (0 / 50 / 100) of the required tasks; null when there are none. */
export function averageTaskScore(tasks: TaskLike[]): number | null {
  const required = tasks.filter((t) => t.isRequired);
  if (required.length === 0) return null;
  return required.reduce((sum, t) => sum + TASK_SCORE[t.status], 0) / required.length;
}

/** Stage progress: average of required tasks; a stage with no tasks is 100 only if marked Completed. */
export function stageProgress(stageStatus: ProgressStatus, tasks: TaskLike[]): number {
  return averageTaskScore(tasks) ?? (stageStatus === "completed" ? 100 : 0);
}

/** Overall = Σ(weight × stage progress) ÷ Σ(weights), rounded. Weights need not add up to 100. */
export function overallProgress(stages: Array<{ weight: number; percent: number }>): number {
  const totalWeight = stages.reduce((sum, s) => sum + s.weight, 0);
  if (totalWeight === 0) return 0;
  return Math.round(stages.reduce((sum, s) => sum + s.weight * s.percent, 0) / totalWeight);
}

/** Share of a total as a whole-number percent (0 when the total is 0). */
export function percentOf(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}
