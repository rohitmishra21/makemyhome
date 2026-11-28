import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { INVITATION_STATUSES } from "@/lib/constants";
import { defineModel, jsonOptions } from "@/models/shared";

const { ObjectId } = Schema.Types;

/**
 * 3.3 invitations — email invitations to join a project.
 * "expired" is calculated from expiresAt, not stored (API Design §16).
 */
const invitationSchema = new Schema(
  {
    projectId: { type: ObjectId, ref: "Project", required: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    /** Hash of the token sent by email. The plain token is never stored. */
    tokenHash: { type: String, required: true },
    invitedBy: { type: ObjectId, ref: "User", required: true },
    status: { type: String, enum: INVITATION_STATUSES, required: true, default: "pending" },
    expiresAt: { type: Date, required: true },
    acceptedAt: { type: Date },
  },
  { timestamps: true, toJSON: { ...jsonOptions, transform: stripToken } },
);

function stripToken(_doc: unknown, ret: Record<string, unknown>) {
  delete ret._id;
  delete ret.tokenHash;
  return ret;
}

invitationSchema.index({ tokenHash: 1 }, { unique: true });
invitationSchema.index({ projectId: 1, email: 1 });

export type InvitationRecord = InferSchemaType<typeof invitationSchema>;
export const Invitation = defineModel("Invitation", invitationSchema);
