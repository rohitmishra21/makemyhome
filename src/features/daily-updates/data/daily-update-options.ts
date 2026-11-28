import { sampleRooms, sampleStages } from "@/features/progress/data/sample-progress";
import { sampleDailyUpdates } from "@/features/daily-updates/data/sample-daily-updates";
import type { DailyUpdateFormValues } from "@/features/daily-updates/schemas/daily-update.schema";
import type { Room } from "@/features/progress/types";

/** A task a work entry can move forward: "Plastering & Flooring → Ceiling plaster". */
export type LinkableTask = { id: string; roomId: string; label: string };

export type DailyUpdateOptions = {
  rooms: Room[];
  /** Tasks not yet completed, per room, in stage order. */
  tasks: LinkableTask[];
  /** Dates that already have an update (one update per date). */
  takenDates: string[];
};

/**
 * What the form needs: rooms (GET /api/rooms), open tasks (GET /api/progress) and the
 * dates already used (GET /api/daily-updates). Sample data until the backend phase.
 */
export function getDailyUpdateOptions(): DailyUpdateOptions {
  return {
    rooms: [...sampleRooms].sort((a, b) => a.order - b.order),
    tasks: [...sampleStages]
      .sort((a, b) => a.order - b.order)
      .flatMap((stage) =>
        stage.tasks
          .filter((t) => t.status !== "completed")
          .map((t) => ({ id: t.id, roomId: t.roomId, label: `${stage.name} → ${t.name}` })),
      ),
    takenDates: sampleDailyUpdates.map((u) => u.date),
  };
}

/**
 * GET /api/daily-updates/:id as form values, for Edit. Entries keep their room; the
 * sample list stores room names, so they are matched back to room ids here. A task an
 * entry already moved is shown as a note: editing never undoes a task's status
 * (API Design §10), so the link is not offered again.
 */
export function getDailyUpdateForEdit(id: string): { id: string; values: DailyUpdateFormValues } | null {
  const update = sampleDailyUpdates.find((u) => u.id === id);
  if (!update) return null;
  const roomId = (name: string) => sampleRooms.find((r) => r.name === name)?.id ?? "";
  return {
    id,
    values: {
      date: update.date,
      workersPresent: String(update.workersPresent),
      entries: update.entries.map((e) => ({
        roomId: roomId(e.roomName),
        description: e.description,
        taskId: "",
        newStatus: "",
        linkedNote: e.task
          ? `${e.task.name} → ${e.task.newStatus === "completed" ? "Completed" : "In progress"}`
          : undefined,
      })),
      tomorrowPlan: update.tomorrowPlan ?? "",
      remarks: update.remarks ?? "",
    },
  };
}
