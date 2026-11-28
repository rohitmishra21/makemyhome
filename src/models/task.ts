import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { PROGRESS_STATUSES, TEXT_LIMITS } from "@/lib/constants";
import {
  businessDate,
  defineModel,
  jsonOptions,
  projectRecordFields,
  softDeletePlugin,
} from "@/models/shared";

const { ObjectId } = Schema.Types;

/**
 * 3.6 tasks — work items per stage and room.
 * Completion photos live in `files` with entityType = "task".
 */
const taskSchema = new Schema(
  {
    ...projectRecordFields,
    stageId: { type: ObjectId, ref: "ConstructionStage", required: true },
    /** Use the "Whole House" room when the work is not room-specific. */
    roomId: { type: ObjectId, ref: "Room", required: true },
    name: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
    status: { type: String, enum: PROGRESS_STATUSES, required: true, default: "not_started" },
    /** Optional tasks do not count in progress or block stage completion. */
    isRequired: { type: Boolean, required: true, default: true },
    completionDate: businessDate,
    remarks: { type: String, trim: true, maxlength: TEXT_LIMITS.long },
    order: { type: Number, required: true },
  },
  { timestamps: true, toJSON: jsonOptions },
);

taskSchema.plugin(softDeletePlugin);
taskSchema.index({ projectId: 1, stageId: 1, roomId: 1 });

export type TaskRecord = InferSchemaType<typeof taskSchema>;
export const Task = defineModel("Task", taskSchema);
