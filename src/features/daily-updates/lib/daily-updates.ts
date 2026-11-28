import type { DailyUpdateListItem } from "@/features/daily-updates/types";
import { daysInMonth } from "@/lib/months";

export { daysInMonth, monthLabel, shiftMonth } from "@/lib/months";

/**
 * The API's month filter: from = 1st, to = last day (or today in the current month),
 * newest first.
 */
export function updatesInMonth(updates: DailyUpdateListItem[], month: string): DailyUpdateListItem[] {
  return updates
    .filter((u) => u.date.startsWith(`${month}-`))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Month summary: updates recorded, days covered so far, average workers, work entries. */
export function monthStats(updates: DailyUpdateListItem[], month: string, today: string | null) {
  const days = today && today.startsWith(month) ? Number(today.slice(8, 10)) : daysInMonth(month);
  const workers = updates.reduce((sum, u) => sum + u.workersPresent, 0);
  return {
    recorded: updates.length,
    days,
    averageWorkers: updates.length ? Math.round((workers / updates.length) * 10) / 10 : 0,
    entries: updates.reduce((sum, u) => sum + u.entryCount, 0),
  };
}
