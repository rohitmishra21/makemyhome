import { DEFAULT_ROOM_NAME, DEFAULT_STAGES, type ProgressStatus } from "@/lib/constants";
import type { ProgressTask, Room, StageInput } from "@/features/progress/types";

/**
 * UI-phase placeholder for GET /api/rooms and the stored stages/tasks behind
 * GET /api/progress. Replace with RTK Query in the backend phase. Matches the Dashboard
 * sample: stages 1–6 completed, Roof Slab in progress (60%), the rest not started.
 */
export const sampleRooms: Room[] = [
  { id: "room-0", name: DEFAULT_ROOM_NAME, order: 0 },
  { id: "room-1", name: "Bedroom 1", order: 1 },
  { id: "room-2", name: "Bedroom 2", order: 2 },
  { id: "room-3", name: "Kitchen", order: 3 },
  { id: "room-4", name: "Hall", order: 4 },
  { id: "room-5", name: "Bathroom", order: 5 },
];

let taskId = 0;
function task(
  roomId: string,
  name: string,
  status: ProgressStatus,
  completionDate: string | null = null,
  isRequired = true,
): ProgressTask & { roomId: string } {
  taskId += 1;
  return { id: `task-${taskId}`, roomId, name, status, isRequired, completionDate, fileCount: status === "completed" ? 1 : 0 };
}

const W = "room-0";
const TASKS: Record<number, StageInput["tasks"]> = {
  4: [
    task(W, "Excavation", "completed", "2026-06-12"),
    task(W, "PCC bed", "completed", "2026-06-20"),
    task(W, "Footings", "completed", "2026-07-04"),
    task(W, "Column starters", "completed", "2026-07-10"),
  ],
  5: [
    task(W, "Plinth beam", "completed", "2026-07-28"),
    task(W, "Backfilling", "completed", "2026-08-03"),
    task(W, "Damp-proof course", "completed", "2026-08-06"),
  ],
  6: ["room-1", "room-2", "room-3", "room-4", "room-5"].map((room, i) =>
    task(room, "Brickwork", "completed", `2026-10-${String(20 + i * 4).padStart(2, "0")}`),
  ),
  7: [
    task(W, "Shuttering", "completed", "2026-11-08"),
    task(W, "Steel reinforcement", "completed", "2026-11-14"),
    task(W, "Electrical conduits in slab", "in_progress"),
    task(W, "Beam formwork", "in_progress"),
    task(W, "Concrete casting", "not_started"),
    task(W, "Waterproofing coat", "not_started", null, false),
  ],
};

const DATES: Record<number, { start: string | null; done: string | null }> = {
  1: { start: "2026-01-05", done: "2026-01-14" },
  2: { start: "2026-01-20", done: "2026-02-02" },
  3: { start: "2026-02-10", done: "2026-04-30" },
  4: { start: "2026-06-01", done: "2026-07-10" },
  5: { start: "2026-07-15", done: "2026-08-06" },
  6: { start: "2026-08-20", done: "2026-11-05" },
  7: { start: "2026-11-02", done: null },
};

export const sampleStages: StageInput[] = DEFAULT_STAGES.map((s, i) => {
  const order = i + 1;
  const tasks = TASKS[order] ?? [];
  return {
    id: `stage-${order}`,
    name: s.name,
    order,
    weight: s.weight,
    // Only meaningful for stages without tasks: Plot, Registry and Map are marked completed.
    status: order <= 3 ? "completed" : "not_started",
    startDate: DATES[order]?.start ?? null,
    completionDate: DATES[order]?.done ?? null,
    tasks,
  };
});
