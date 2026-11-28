import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { ACTIVITY_TYPES, TEXT_LIMITS } from "@/lib/constants";
import { businessDate, defineModel, jsonOptions } from "@/models/shared";

const { ObjectId } = Schema.Types;

/**
 * 3.12 activities — recent activity and timeline.
 * Not soft-deleted by the plugin: `isDeleted` is set when the linked record is deleted,
 * so the timeline can hide it (and show it again on restore).
 */
const activitySchema = new Schema(
  {
    projectId: { type: ObjectId, ref: "Project", required: true },
    type: { type: String, enum: ACTIVITY_TYPES, required: true },
    /** Business date of the event (YYYY-MM-DD), used by the timeline. */
    date: { ...businessDate, required: true },
    /** Short text, e.g. "Cement purchased — 10 Bags, ₹4,000". Updated when the record is edited. */
    summary: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.long },
    actorUserId: { type: ObjectId, ref: "User", required: true },
    entityType: { type: String, required: true },
    entityId: { type: ObjectId, required: true },
    isDeleted: { type: Boolean, required: true, default: false },
  },
  { timestamps: true, toJSON: jsonOptions },
);

activitySchema.index({ projectId: 1, date: -1 });

export type ActivityRecord = InferSchemaType<typeof activitySchema>;
export const Activity = defineModel("Activity", activitySchema);
