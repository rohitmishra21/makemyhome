import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import {
  ALLOWED_MIME_TYPES,
  FILE_ENTITY_TYPES,
  FILE_FOLDERS,
  FILE_SIZE_LIMITS,
  FILE_STATUSES,
} from "@/lib/constants";
import { defineModel, jsonOptions, projectRecordFields, softDeletePlugin } from "@/models/shared";

const { ObjectId } = Schema.Types;

/**
 * 3.11 files — metadata of photos and PDFs stored in Cloudflare R2.
 * The binary lives in R2; MongoDB stores only metadata and the object key.
 * (Exported as `StoredFile` to avoid clashing with the browser's `File` type.)
 */
const storedFileSchema = new Schema(
  {
    ...projectRecordFields,
    /** Object key in Cloudflare R2. */
    storageKey: { type: String, required: true },
    /** Original name. */
    fileName: { type: String, required: true, trim: true, maxlength: 255 },
    mimeType: { type: String, required: true, enum: ALLOWED_MIME_TYPES },
    sizeBytes: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator(this: { mimeType?: string }, v: number) {
          const limit = this.mimeType ? FILE_SIZE_LIMITS[this.mimeType] : undefined;
          return limit === undefined || v <= limit;
        },
        message: "File is too large (images up to 10 MB, PDFs up to 25 MB)",
      },
    },
    folder: { type: String, enum: FILE_FOLDERS, required: true },
    entityType: { type: String, enum: FILE_ENTITY_TYPES, default: null },
    /** The linked record. Empty for standalone documents (e.g. the house map). */
    entityId: { type: ObjectId, default: null },
    /** Upload links create the record before the file reaches R2 (API Design §16). */
    status: { type: String, enum: FILE_STATUSES, required: true, default: "pending" },
  },
  { timestamps: true, toJSON: jsonOptions },
);

storedFileSchema.plugin(softDeletePlugin);
storedFileSchema.index({ projectId: 1, folder: 1, createdAt: -1 });
storedFileSchema.index({ projectId: 1, entityType: 1, entityId: 1 });

export type StoredFileRecord = InferSchemaType<typeof storedFileSchema>;
export const StoredFile = defineModel("File", storedFileSchema);
