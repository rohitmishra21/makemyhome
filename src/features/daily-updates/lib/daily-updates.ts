import type { DailyUpdateListItem } from "@/features/daily-updates/types";

/** "2026-11" ± months → "2026-10". */
export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y!, m! - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

const monthFormat = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });

/** "2026-11" → "November 2026" */
export function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return monthFormat.format(new Date(Date.UTC(y!, m! - 1, 1)));
}

/** Days in a month ("2026-02" → 28). */
export function daysInMonth(month: string): number {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y!, m!, 0)).getUTCDate();
}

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
