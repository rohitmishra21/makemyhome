import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { DAILY_ENTRY_TASK_STATUSES, TEXT_LIMITS } from "@/lib/constants";
import {
  businessDate,
  defineModel,
  jsonOptions,
  projectRecordFields,
  softDeletePlugin,
} from "@/models/shared";

const { ObjectId } = Schema.Types;

const entrySchema = new Schema({
  roomId: { type: ObjectId, ref: "Room", required: true },
  /** Work done. */
  description: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.long },
  /** Optional link to a task; saving the update sets that task's status. */
  taskId: { type: ObjectId, ref: "Task", default: null },
  newStatus: {
    type: String,
    enum: DAILY_ENTRY_TASK_STATUSES,
    required: [
      function (this: { taskId?: unknown }) {
        return Boolean(this.taskId);
      },
      "Choose the task's new status",
    ],
  },
});

/**
 * 3.8 dailyUpdates — one site-diary entry per date.
 * Photos live in `files` with entityType = "dailyUpdate".
 */
const dailyUpdateSchema = new Schema(
  {
    ...projectRecordFields,
    date: { ...businessDate, required: true },
    /** Count only. */
    workersPresent: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: "Workers present must be a whole number" },
    },
    entries: {
      type: [entrySchema],
      validate: {
        validator: (v: unknown[]) => Array.isArray(v) && v.length > 0,
        message: "Add at least one work entry",
      },
    },
    tomorrowPlan: { type: String, trim: true, maxlength: TEXT_LIMITS.long },
    /** Problems or remarks. */
    remarks: { type: String, trim: true, maxlength: TEXT_LIMITS.long },
  },
  { timestamps: true, toJSON: jsonOptions },
);

dailyUpdateSchema.plugin(softDeletePlugin);
// One update per date per project, among non-deleted updates only.
dailyUpdateSchema.index(
  { projectId: 1, date: 1 },
  { unique: true, partialFilterExpression: { deletedAt: { $type: "null" } } },
);

export type DailyUpdateRecord = InferSchemaType<typeof dailyUpdateSchema>;
export const DailyUpdate = defineModel("DailyUpdate", dailyUpdateSchema);
