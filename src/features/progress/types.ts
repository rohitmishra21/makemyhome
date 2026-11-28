import type { ProgressStatus } from "@/lib/constants";

/** A room/area of the house (GET /api/rooms). "Whole House" always exists. */
export type Room = { id: string; name: string; order: number };

export type ProgressTask = {
  id: string;
  name: string;
  status: ProgressStatus;
  isRequired: boolean;
  completionDate: string | null;
  /**
   * Remarks for the task panel. Not in the documented GET /api/progress task shape yet —
   * add it there (or a task endpoint) in the backend phase.
   */
  remarks: string | null;
  fileCount: number;
};

export type StageRoomProgress = {
  roomId: string;
  name: string;
  /** Average of the room's required tasks; null when it has only optional tasks. */
  percent: number | null;
  tasks: ProgressTask[];
};

export type StageProgress = {
  id: string;
  name: string;
  order: number;
  weight: number;
  status: ProgressStatus;
  percent: number;
  startDate: string | null;
  completionDate: string | null;
  rooms: StageRoomProgress[];
};

/** GET /api/progress (API Design §9): stages → rooms → tasks with calculated percentages. */
export type ProgressData = {
  overallPercent: number;
  currentStageId: string | null;
  stages: StageProgress[];
};

/** What is stored for a stage before the percentages are worked out. */
export type StageInput = Omit<StageProgress, "percent" | "rooms" | "status"> & {
  /** Used only when the stage has no tasks (set with "Mark completed"). */
  status: ProgressStatus;
  tasks: Array<ProgressTask & { roomId: string }>;
};
