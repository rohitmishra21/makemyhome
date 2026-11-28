import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { TEXT_LIMITS } from "@/lib/constants";
import { defineModel } from "@/models/shared";

/** 3.1 users — login accounts (email/password and Google). Not project-scoped. */
const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    /** Email/password accounts only. Never returned by APIs. */
    passwordHash: { type: String, select: false },
    /** Google accounts only. */
    googleId: { type: String, unique: true, sparse: true },
    image: { type: String },
    /** Forgot/reset password (API Design §16). Token valid 1 hour, single use. */
    resetTokenHash: { type: String, select: false },
    resetTokenExpiresAt: { type: Date, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_doc, ret: Record<string, unknown>) {
        delete ret._id;
        delete ret.passwordHash;
        delete ret.resetTokenHash;
        delete ret.resetTokenExpiresAt;
        return ret;
      },
    },
  },
);

export type UserRecord = InferSchemaType<typeof userSchema>;
export const User = defineModel("User", userSchema);
