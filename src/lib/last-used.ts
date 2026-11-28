/**
 * "Remember last-used selections" — PRD §13, Database Design §8: kept in the browser
 * (localStorage, per phone), never in the database. Storage can be unavailable
 * (private mode, blocked site data), so every access is guarded.
 */
const PREFIX = "makemyhome:last-used:";

export function readLastUsed(form: string): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(PREFIX + form);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== "object") return {};
    return Object.fromEntries(
      Object.entries(parsed).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
    );
  } catch {
    return {};
  }
}

export function writeLastUsed(form: string, values: Record<string, string>): void {
  try {
    window.localStorage.setItem(PREFIX + form, JSON.stringify(values));
  } catch {
    // Storage unavailable — remembering is a convenience, so ignore.
  }
}
