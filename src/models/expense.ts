import "server-only";
import { Schema, type HydratedDocument, type InferSchemaType } from "mongoose";
import {
  EXPENSE_TYPES,
  PAYMENT_METHODS,
  TEXT_LIMITS,
  TRANSPORT_MODES,
} from "@/lib/constants";
import {
  businessDate,
  defineModel,
  jsonOptions,
  paiseField,
  projectRecordFields,
  softDeletePlugin,
} from "@/models/shared";

const { ObjectId } = Schema.Types;

/** Embedded only when type = "material". */
const materialSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
    /** Decimals allowed (e.g. 1.5 trucks). */
    quantity: {
      type: Number,
      required: true,
      validate: { validator: (v: number) => v > 0, message: "Quantity must be more than 0" },
    },
    /** Pre-filled with the material's default unit; can be changed. */
    unit: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
    brand: { type: String, trim: true, maxlength: TEXT_LIMITS.name },
    materialAmountPaise: { ...paiseField, required: true },
    transportMode: { type: String, enum: TRANSPORT_MODES, required: true },
    /** Required when transportMode = "separate"; saved as 0 otherwise. */
    transportAmountPaise: { ...paiseField, default: 0 },
  },
  { _id: false },
);

/**
 * 3.7 expenses — every payment, including material purchases, so totals,
 * budgets and family contributions all come from one collection.
 * Receipts/bills live in `files` with entityType = "expense".
 */
const expenseSchema = new Schema(
  {
    ...projectRecordFields,
    type: { type: String, enum: EXPENSE_TYPES, required: true },
    /** For material purchases, set automatically to the material name. */
    title: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
    /** Required for quick expenses; optional for material purchases. */
    description: {
      type: String,
      trim: true,
      maxlength: TEXT_LIMITS.long,
      required: [
        function (this: { type?: string }) {
          return this.type === "quick";
        },
        "Description is required",
      ],
    },
    /** Predefined or custom category. Material purchases default to Construction. */
    category: { type: String, required: true, trim: true, maxlength: TEXT_LIMITS.name },
    date: { ...businessDate, required: true },
    /** Total paid. For materials, calculated here: material amount + separate transport. */
    amountPaise: { ...paiseField, required: true },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    /** → projects.familyMembers[]._id */
    paidByMemberId: { type: ObjectId, required: true },
    /** → projects.familyMembers[]._id */
    requestedByMemberId: { type: ObjectId, default: null },
    material: {
      type: materialSchema,
      required: [
        function (this: { type?: string }) {
          return this.type === "material";
        },
        "Material details are required for a material purchase",
      ],
    },
  },
  { timestamps: true, toJSON: jsonOptions },
);

// Server-side totals for material purchases (Database Design §3.7, API Design §8).
expenseSchema.pre("validate", function () {
  const doc = this as unknown as HydratedDocument<ExpenseRecord>;
  if (doc.type !== "material") {
    doc.material = undefined;
    return;
  }
  const m = doc.material;
  if (!m) return;
  if (m.transportMode !== "separate") m.transportAmountPaise = 0;
  else if (!m.transportAmountPaise) {
    doc.invalidate("material.transportAmountPaise", "Enter the transport amount");
  }
  doc.title = m.name;
  doc.amountPaise = (m.materialAmountPaise ?? 0) + (m.transportAmountPaise ?? 0);
});

expenseSchema.plugin(softDeletePlugin);
expenseSchema.index({ projectId: 1, date: -1 });
expenseSchema.index({ projectId: 1, type: 1, "material.name": 1 });

export type ExpenseRecord = InferSchemaType<typeof expenseSchema>;
export const Expense = defineModel("Expense", expenseSchema);
