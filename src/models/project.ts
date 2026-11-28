import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { MEMBER_ROLES, TEXT_LIMITS, UNITS } from "@/lib/constants";
import { defineModel, jsonOptions, paiseField } from "@/models/shared";

const { ObjectId } = Schema.Types;

const memberSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true },
    /** Members have equal access; only the owner invites or removes. */
    role: { type: String, enum: MEMBER_ROLES, required: true },
    joinedAt: { type: Date, required: true, default: Date.now },
  },
  { _id: false },
);

/** People who pay or request purchases. They do not need an account. */
const familyMemberSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
  relation: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
  userId: { type: ObjectId, ref: "User" },
});

const customMaterialSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
    defaultUnit: { type: String, required: true, enum: UNITS },
  },
  { _id: false },
);

const budgetSchema = new Schema(
  {
    category: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
    amountPaise: { ...paiseField, required: true },
  },
  { _id: false },
);

/** 3.2 projects — the one home project and its settings. */
const projectSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
    address: { type: String, trim: true, maxlength: TEXT_LIMITS.long },
    ownerId: { type: ObjectId, ref: "User", required: true },
    coverPhotoFileId: { type: ObjectId, ref: "File", default: null },
    members: { type: [memberSchema], required: true },
    familyMembers: { type: [familyMemberSchema], default: [] },
    customExpenseCategories: { type: [String], default: [] },
    customMaterials: { type: [customMaterialSchema], default: [] },
    customProfessions: { type: [String], default: [] },
    budgets: { type: [budgetSchema], default: [] },
    createdBy: { type: ObjectId, ref: "User", required: true },
    updatedBy: { type: ObjectId, ref: "User", required: true },
  },
  { timestamps: true, toJSON: jsonOptions },
);

// A user belongs to only one project in V1 (as owner or member) — enforced by the unique index.
projectSchema.index({ "members.userId": 1 }, { unique: true });

export type ProjectRecord = InferSchemaType<typeof projectSchema>;
export const Project = defineModel("Project", projectSchema);
