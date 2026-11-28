import type { ActivityType, EntityType, TimelineDay, TimelineItem } from "@/features/timeline/types";

/** The type chips (User Guide: Timeline) and the activity types each one shows. */
export const TIMELINE_FILTERS: ReadonlyArray<{ key: string; label: string; types: ActivityType[] }> = [
  { key: "all", label: "All", types: [] },
  { key: "expenses", label: "Expenses", types: ["expense_added"] },
  { key: "materials", label: "Material purchases", types: ["material_purchased"] },
  { key: "updates", label: "Daily updates", types: ["daily_update_added"] },
  { key: "progress", label: "Completed tasks & stages", types: ["task_completed", "stage_completed"] },
  { key: "designs", label: "Design decisions", types: ["design_status_changed"] },
  { key: "contacts", label: "New contacts", types: ["professional_added"] },
  { key: "files", label: "Files", types: ["file_uploaded"] },
];

export type TimelineQuery = {
  /** "YYYY-MM", or null for all time (the API's from/to). */
  month: string | null;
  /** A TIMELINE_FILTERS key. */
  filter: string;
};

/** The API's filters: month (from/to) and type; deleted records are already hidden. */
export function filterTimeline(items: TimelineItem[], { month, filter }: TimelineQuery): TimelineItem[] {
  const types = TIMELINE_FILTERS.find((f) => f.key === filter)?.types ?? [];
  return items
    .filter((i) => !month || i.date.startsWith(`${month}-`))
    .filter((i) => types.length === 0 || types.includes(i.type))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Items grouped by day, newest first (keeps the order inside each day). */
export function groupByDay(items: TimelineItem[]): TimelineDay[] {
  const days: TimelineDay[] = [];
  for (const item of items) {
    const last = days.at(-1);
    if (last && last.date === item.date) last.items.push(item);
    else days.push({ date: item.date, items: [item] });
  }
  return days;
}

/**
 * Where an item opens (User Guide: "Tap any item to open the original record").
 * Tasks open their stage, so the stage id is looked up from the progress data.
 */
export function timelineHref(
  item: Pick<TimelineItem, "entityType" | "entityId">,
  stageOfTask: (taskId: string) => string | undefined,
): string {
  const map: Record<EntityType, (id: string) => string> = {
    expense: (id) => `/expenses/${id}`,
    dailyUpdate: (id) => `/daily-updates/${id}/edit`,
    task: (id) => {
      const stage = stageOfTask(id);
      return stage ? `/progress/${stage}` : "/progress";
    },
    stage: (id) => `/progress/${id}`,
    design: () => "/designs",
    professional: () => "/professionals",
    file: () => "/documents",
  };
  return map[item.entityType](item.entityId);
}
