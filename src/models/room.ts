import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { TEXT_LIMITS } from "@/lib/constants";
import { defineModel, jsonOptions, projectRecordFields, softDeletePlugin } from "@/models/shared";

/** 3.5 rooms — rooms/areas, defined once per project and reused across stages. */
const roomSchema = new Schema(
  {
    ...projectRecordFields,
    name: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
    order: { type: Number, required: true },
    /**
     * Marks the default "Whole House" room, which cannot be deleted (API Design §9).
     * Not in the Database Design field list — added so the rule survives a rename.
     */
    isDefault: { type: Boolean, required: true, default: false },
  },
  { timestamps: true, toJSON: jsonOptions },
);

roomSchema.plugin(softDeletePlugin);
roomSchema.index({ projectId: 1, order: 1 });

export type RoomRecord = InferSchemaType<typeof roomSchema>;
export const Room = defineModel("Room", roomSchema);
