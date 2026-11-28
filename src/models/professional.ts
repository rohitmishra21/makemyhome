import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { INDIAN_MOBILE_REGEX, PROFESSIONAL_STATUSES, TEXT_LIMITS } from "@/lib/constants";
import { defineModel, jsonOptions, projectRecordFields, softDeletePlugin } from "@/models/shared";

const { ObjectId } = Schema.Types;

/** Remove spaces, dashes and a leading +91 / 91 / 0 before saving (API Design §11). */
export function normalizeMobile(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const digits = value.replace(/[\s-]/g, "").replace(/^\+?91(?=\d{10}$)/, "").replace(/^0(?=\d{10}$)/, "");
  return digits;
}

const mobileField = {
  type: String,
  set: normalizeMobile,
  match: [INDIAN_MOBILE_REGEX, "Enter a valid 10-digit mobile number"],
} as const;

/** 3.9 professionals — contact directory (not a labour-management system). */
const professionalSchema = new Schema(
  {
    ...projectRecordFields,
    fullName: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
    /** Predefined or custom profession. */
    profession: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
    mobile: { ...mobileField, required: true },
    altPhone: { type: String, trim: true, maxlength: 20 },
    address: { type: String, trim: true, maxlength: TEXT_LIMITS.long },
    /** For example "10 years". */
    experience: { type: String, trim: true, maxlength: TEXT_LIMITS.name },
    photoFileId: { type: ObjectId, ref: "File", default: null },
    notes: { type: String, trim: true, maxlength: TEXT_LIMITS.long },
    status: { type: String, enum: PROFESSIONAL_STATUSES, required: true, default: "active" },
  },
  { timestamps: true, toJSON: jsonOptions },
);

professionalSchema.plugin(softDeletePlugin);
professionalSchema.index({ projectId: 1, profession: 1 });
professionalSchema.index({ projectId: 1, fullName: 1 });

export type ProfessionalRecord = InferSchemaType<typeof professionalSchema>;
export const Professional = defineModel("Professional", professionalSchema);
