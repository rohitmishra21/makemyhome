import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { DESIGN_STATUSES, TEXT_LIMITS } from "@/lib/constants";
import { defineModel, jsonOptions, projectRecordFields, softDeletePlugin } from "@/models/shared";

const { ObjectId } = Schema.Types;

/** Comments and feedback from members. Only the author can delete their comment. */
const commentSchema = new Schema({
  userId: { type: ObjectId, ref: "User", required: true },
  text: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.comment },
  createdAt: { type: Date, required: true, default: Date.now },
});

/** 3.10 designs — design gallery items. */
const designSchema = new Schema(
  {
    ...projectRecordFields,
    title: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
    description: { type: String, trim: true, maxlength: TEXT_LIMITS.long },
    /** For example Exterior, Kitchen, Flooring, Paint. */
    area: { type: String, trim: true, maxlength: TEXT_LIMITS.name },
    imageFileId: { type: ObjectId, ref: "File", required: true },
    status: { type: String, enum: DESIGN_STATUSES, required: true, default: "saved" },
    comments: { type: [commentSchema], default: [] },
  },
  { timestamps: true, toJSON: jsonOptions },
);

designSchema.plugin(softDeletePlugin);
designSchema.index({ projectId: 1, status: 1 });

export type DesignRecord = InferSchemaType<typeof designSchema>;
export const Design = defineModel("Design", designSchema);
