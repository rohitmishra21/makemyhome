import { Schema, model, models, type InferSchemaType, type Model, type Query } from "mongoose";
import { BUSINESS_DATE_REGEX } from "@/lib/dates";

/** Register a model once (Next.js dev reloads modules; re-compiling a model throws). */
export function defineModel<S extends Schema>(name: string, schema: S) {
  return (models[name] ?? model(name, schema)) as Model<InferSchemaType<S>>;
}

const { ObjectId } = Schema.Types;

/** YYYY-MM-DD business date (Database Design §1: business dates stored as text). */
export const businessDate = {
  type: String,
  match: [BUSINESS_DATE_REGEX, "Date must be in YYYY-MM-DD format"],
} as const;

/** Whole-number paise only — money is never stored as decimals. */
export const paiseField = {
  type: Number,
  min: [0, "Amount cannot be negative"],
  validate: { validator: Number.isInteger, message: "Amount must be a whole number of paise" },
} as const;

/**
 * Fields every project record carries (Database Design §3):
 * projectId, createdBy, updatedBy, deletedAt, deletedBy. Timestamps come from schema options.
 * Spread into a schema definition so the fields are part of the inferred TypeScript type.
 */
export const projectRecordFields = {
  projectId: { type: ObjectId, ref: "Project", required: true },
  createdBy: { type: ObjectId, ref: "User", required: true },
  updatedBy: { type: ObjectId, ref: "User", required: true },
  deletedAt: { type: Date, default: null },
  deletedBy: { type: ObjectId, ref: "User", default: null },
} as const;

/** API shape: `id` instead of `_id`, no `__v` (API Design §1: camelCase JSON). */
export const jsonOptions = {
  virtuals: true,
  versionKey: false,
  transform(_doc: unknown, ret: Record<string, unknown>) {
    delete ret._id;
    return ret;
  },
} as const;

/**
 * Adds `deletedAt: null` to a query unless the caller already filters on `deletedAt`
 * (e.g. the Recently Deleted list) or passes `{ withDeleted: true }` as a query option.
 */
export function excludeDeleted(query: Query<unknown, unknown>): void {
  if (query.getOptions().withDeleted) return;
  if (Object.prototype.hasOwnProperty.call(query.getFilter(), "deletedAt")) return;
  query.where({ deletedAt: null });
}

/** Aggregation version: prepends `{ $match: { deletedAt: null } }` unless the first stage filters on it. */
export function excludeDeletedFromPipeline(pipeline: Record<string, unknown>[]): void {
  const first = pipeline[0] as { $match?: Record<string, unknown> } | undefined;
  if (first?.$match && Object.prototype.hasOwnProperty.call(first.$match, "deletedAt")) return;
  pipeline.unshift({ $match: { deletedAt: null } });
}

/** Soft delete: deleted records are hidden everywhere and can be restored (Database Design §1). */
export function softDeletePlugin(schema: Schema): void {
  schema.pre(
    ["find", "findOne", "findOneAndUpdate", "countDocuments", "updateOne", "updateMany"],
    function () {
      excludeDeleted(this as Query<unknown, unknown>);
    },
  );
  schema.pre("aggregate", function () {
    excludeDeletedFromPipeline(this.pipeline() as unknown as Record<string, unknown>[]);
  });
}
