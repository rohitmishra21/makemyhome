/** Business dates are YYYY-MM-DD strings; "today" is India time (API Design §1). */
export const INDIA_TIME_ZONE = "Asia/Kolkata";

export const BUSINESS_DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

const indiaDateFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: INDIA_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const displayDateFormat = new Intl.DateTimeFormat("en-IN", {
  timeZone: INDIA_TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** "2026-11-24T10:30:00Z" → "24 Nov 2026" (India time). */
export function formatDisplayDate(value: string | Date): string {
  return displayDateFormat.format(typeof value === "string" ? new Date(value) : value);
}

/** Today's date in India as YYYY-MM-DD. */
export function todayInIndia(now: Date = new Date()): string {
  return indiaDateFormat.format(now);
}

/** True for a real calendar date in YYYY-MM-DD form (rejects 2026-02-30). */
export function isValidBusinessDate(value: string): boolean {
  if (!BUSINESS_DATE_REGEX.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}
