import { formatINR } from "@/lib/money";
import { formatQuantity } from "@/features/expenses/lib/expense-icon";
import { sampleExpenses } from "@/features/expenses/data/sample-expenses";
import { sampleDailyUpdates } from "@/features/daily-updates/data/sample-daily-updates";
import { sampleRooms, sampleStages } from "@/features/progress/data/sample-progress";
import type { TimelineItem } from "@/features/timeline/types";

/**
 * UI-phase placeholder for GET /api/timeline. Built from the other sample data, so every
 * item opens a real record and agrees with the list it came from. Designs, contacts and
 * files are fixed examples until those screens exist. Summaries follow DB Design §3.12.
 */
const firstName = (name: string) => name.split(" ")[0]!;
const roomName = (id: string) => sampleRooms.find((r) => r.id === id)?.name ?? "Room";

const fromExpenses: TimelineItem[] = sampleExpenses.map((e) =>
  e.type === "material" && e.material
    ? {
        id: `act-${e.id}`,
        type: "material_purchased",
        date: e.date,
        summary: `${e.material.name} purchased — ${formatQuantity(e.material.quantity)} ${e.material.unit}, ${formatINR(e.amountPaise)}`,
        actorName: firstName(e.paidBy.name),
        entityType: "expense",
        entityId: e.id,
      }
    : {
        id: `act-${e.id}`,
        type: "expense_added",
        date: e.date,
        summary: `Expense added — ${e.title}, ${formatINR(e.amountPaise)}`,
        actorName: firstName(e.paidBy.name),
        entityType: "expense",
        entityId: e.id,
      },
);

const fromDailyUpdates: TimelineItem[] = sampleDailyUpdates.map((u) => ({
  id: `act-${u.id}`,
  type: "daily_update_added",
  date: u.date,
  summary: `Daily update — ${u.entryCount} ${u.entryCount === 1 ? "area" : "areas"}, ${u.workersPresent} ${u.workersPresent === 1 ? "worker" : "workers"}`,
  actorName: "Rahul",
  entityType: "dailyUpdate",
  entityId: u.id,
}));

const fromProgress: TimelineItem[] = sampleStages.flatMap((stage) => [
  ...stage.tasks
    .filter((t) => t.status === "completed" && t.completionDate)
    .map(
      (t): TimelineItem => ({
        id: `act-${t.id}`,
        type: "task_completed",
        date: t.completionDate!,
        summary: `Task completed — ${roomName(t.roomId)}: ${t.name}`,
        actorName: "Rahul",
        entityType: "task",
        entityId: t.id,
      }),
    ),
  ...(stage.completionDate
    ? [
        {
          id: `act-${stage.id}`,
          type: "stage_completed" as const,
          date: stage.completionDate,
          summary: `Stage completed — ${stage.name}`,
          actorName: "Rahul",
          entityType: "stage" as const,
          entityId: stage.id,
        },
      ]
    : []),
]);

const others: TimelineItem[] = [
  { id: "act-d1", type: "design_status_changed", date: "2026-11-17", summary: "Design selected — Front elevation option 2", actorName: "Priya", entityType: "design", entityId: "design-1" },
  { id: "act-d2", type: "design_status_changed", date: "2026-11-09", summary: "Design rejected — Kitchen tiles, grey matte", actorName: "Priya", entityType: "design", entityId: "design-2" },
  { id: "act-p1", type: "professional_added", date: "2026-11-16", summary: "New contact — Rakesh Verma, Plumber", actorName: "Ramesh", entityType: "professional", entityId: "pro-2" },
  { id: "act-p2", type: "professional_added", date: "2026-10-03", summary: "New contact — Suresh Kumar, Mistri / Mason", actorName: "Rahul", entityType: "professional", entityId: "pro-1" },
  { id: "act-f1", type: "file_uploaded", date: "2026-11-14", summary: "File uploaded — Slab reinforcement drawing.pdf", actorName: "Rahul", entityType: "file", entityId: "file-1" },
  { id: "act-f2", type: "file_uploaded", date: "2026-02-05", summary: "File uploaded — Registry papers.pdf", actorName: "Ramesh", entityType: "file", entityId: "file-2" },
];

/** Every activity, newest first. */
export const sampleTimeline: TimelineItem[] = [...fromExpenses, ...fromDailyUpdates, ...fromProgress, ...others].sort(
  (a, b) => b.date.localeCompare(a.date),
);

/** Task id → stage id, for opening a task's activity (from GET /api/progress). */
export const sampleTaskStages: Record<string, string> = Object.fromEntries(
  sampleStages.flatMap((stage) => stage.tasks.map((t) => [t.id, stage.id])),
);
