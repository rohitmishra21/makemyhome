import type { StaticImageData } from "next/image";

export type PhotoSource = string | StaticImageData;

/** One work line: a room and what was done, optionally moving a linked task. */
export type DailyUpdateEntry = {
  id: string;
  roomName: string;
  description: string;
  /** Set when the entry is linked to a task (API Design §10). */
  task: { name: string; newStatus: "in_progress" | "completed" } | null;
};

/**
 * One item of GET /api/daily-updates (API Design §10): date, workers present, entry count
 * and first photo — plus the entries and tomorrow's plan, which the list cards show
 * (not in the documented list shape yet; see docs/PROJECT_STATUS.md).
 */
export type DailyUpdateListItem = {
  id: string;
  date: string;
  workersPresent: number;
  entryCount: number;
  photoCount: number;
  firstPhoto: { src: PhotoSource; alt: string } | null;
  entries: DailyUpdateEntry[];
  tomorrowPlan: string | null;
  remarks: string | null;
};
