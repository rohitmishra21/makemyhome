import type { ProgressStatus } from "@/lib/constants";
import { averageTaskScore, overallProgress, stageProgress } from "@/lib/progress";
import type { ProgressData, Room, StageInput, StageProgress } from "@/features/progress/types";

/**
 * Stage status (API Design §9): with tasks — completed when every required task is
 * completed, in progress when any task has started, otherwise not started. Without
 * tasks — the status the user set with "Mark completed".
 */
export function stageStatus(stage: Pick<StageInput, "status" | "tasks">): ProgressStatus {
  const { tasks } = stage;
  if (tasks.length === 0) return stage.status;
  const required = tasks.filter((t) => t.isRequired);
  if (required.length > 0 && required.every((t) => t.status === "completed")) return "completed";
  if (tasks.some((t) => t.status !== "not_started")) return "in_progress";
  return "not_started";
}

/**
 * Works out every percentage the way the server does (DB Design §5): rooms and stages
 * average their required tasks; overall is weighted by stage. The current stage is the
 * first one, in order, that is not completed.
 */
export function buildProgress(stages: StageInput[], rooms: Room[]): ProgressData {
  const roomOrder = new Map(rooms.map((r) => [r.id, r]));
  const built: StageProgress[] = [...stages]
    .sort((a, b) => a.order - b.order)
    .map((stage) => {
      const status = stageStatus(stage);
      const roomIds = [...new Set(stage.tasks.map((t) => t.roomId))].sort(
        (a, b) => (roomOrder.get(a)?.order ?? 999) - (roomOrder.get(b)?.order ?? 999),
      );
      const percent = Math.round(stageProgress(status, stage.tasks));
      return {
        id: stage.id,
        name: stage.name,
        order: stage.order,
        weight: stage.weight,
        status,
        percent,
        startDate: stage.startDate,
        completionDate: stage.completionDate,
        rooms: roomIds.map((roomId) => {
          const tasks = stage.tasks
            .filter((t) => t.roomId === roomId)
            .map((t) => ({
              id: t.id,
              name: t.name,
              status: t.status,
              isRequired: t.isRequired,
              completionDate: t.completionDate,
              remarks: t.remarks,
              fileCount: t.fileCount,
            }));
          const avg = averageTaskScore(tasks);
          return {
            roomId,
            name: roomOrder.get(roomId)?.name ?? "Room",
            percent: avg === null ? null : Math.round(avg),
            tasks,
          };
        }),
      };
    });

  return {
    overallPercent: overallProgress(built),
    currentStageId: built.find((s) => s.status !== "completed")?.id ?? null,
    stages: built,
  };
}

/** "3 of 5 tasks completed" — required tasks only (optional ones never count). */
export function taskSummary(stage: StageProgress): { done: number; required: number; optional: number } {
  const tasks = stage.rooms.flatMap((r) => r.tasks);
  const required = tasks.filter((t) => t.isRequired);
  return {
    done: required.filter((t) => t.status === "completed").length,
    required: required.length,
    optional: tasks.length - required.length,
  };
}

/** Rooms that have at least one task in any stage (they cannot be deleted). */
export function roomsInUse(stages: StageInput[]): Set<string> {
  return new Set(stages.flatMap((s) => s.tasks.map((t) => t.roomId)));
}
