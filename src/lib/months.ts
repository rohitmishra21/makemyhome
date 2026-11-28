/** Month helpers for "YYYY-MM" strings (business dates are India-time YYYY-MM-DD). */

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

const weekdayFormat = new Intl.DateTimeFormat("en-IN", { weekday: "long", timeZone: "UTC" });

/** "2026-11-17" → "Tuesday" (the date has no time, so no time-zone shift). */
export function weekdayOf(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return weekdayFormat.format(new Date(Date.UTC(y!, m! - 1, d!)));
}
