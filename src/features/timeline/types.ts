import type { ACTIVITY_TYPES } from "@/lib/constants";

export type ActivityType = (typeof ACTIVITY_TYPES)[number];

/** An activity's record (DB Design §3.12: entityType + entityId). */
export type EntityType = "expense" | "dailyUpdate" | "task" | "stage" | "design" | "professional" | "file";

/** One item of GET /api/timeline (API Design §7). */
export type TimelineItem = {
  id: string;
  type: ActivityType;
  /** Business date (YYYY-MM-DD) the timeline groups by. */
  date: string;
  summary: string;
  actorName: string;
  entityType: EntityType;
  entityId: string;
};

/** GET /api/timeline groups items by day, newest first. */
export type TimelineDay = { date: string; items: TimelineItem[] };
