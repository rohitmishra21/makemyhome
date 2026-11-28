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

/**
 * 3.4 constructionStages — stages and milestones, with weights.
 * Milestones are stages with no tasks (e.g. "Plot Purchased"); there is no milestones collection.
 */
const constructionStageSchema = new Schema(
  {
    ...projectRecordFields,
    name: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
    order: { type: Number, required: true },
    /** Share of overall progress. Whole number 0–100; weights need not add up to 100. */
    weight: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      validate: { validator: Number.isInteger, message: "Weight must be a whole number" },
    },
    /** Set automatically when the stage has tasks; set manually when it has none. */
    status: { type: String, enum: PROGRESS_STATUSES, required: true, default: "not_started" },
    startDate: businessDate,
    completionDate: businessDate,
    remarks: { type: String, trim: true, maxlength: TEXT_LIMITS.long },
    isCustom: { type: Boolean, required: true, default: false },
  },
  { timestamps: true, toJSON: jsonOptions },
);

constructionStageSchema.plugin(softDeletePlugin);
constructionStageSchema.index({ projectId: 1, order: 1 });

export type ConstructionStageRecord = InferSchemaType<typeof constructionStageSchema>;
export const ConstructionStage = defineModel("ConstructionStage", constructionStageSchema);
