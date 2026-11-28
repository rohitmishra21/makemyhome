import "server-only";

/** The 12 V1 collections (Database Design §2). Server-only: never import into client components. */
export { User, type UserRecord } from "@/models/user";
export { Project, type ProjectRecord } from "@/models/project";
export { Invitation, type InvitationRecord } from "@/models/invitation";
export { ConstructionStage, type ConstructionStageRecord } from "@/models/construction-stage";
export { Room, type RoomRecord } from "@/models/room";
export { Task, type TaskRecord } from "@/models/task";
export { Expense, type ExpenseRecord } from "@/models/expense";
export { DailyUpdate, type DailyUpdateRecord } from "@/models/daily-update";
export { Professional, type ProfessionalRecord } from "@/models/professional";
export { Design, type DesignRecord } from "@/models/design";
export { StoredFile, type StoredFileRecord } from "@/models/stored-file";
export { Activity, type ActivityRecord } from "@/models/activity";
