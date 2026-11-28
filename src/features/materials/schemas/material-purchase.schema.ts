import { z } from "zod";
import {
  PAYMENT_METHODS,
  TEXT_LIMITS,
  TRANSPORT_MODES,
  type PaymentMethod,
  type TransportMode,
} from "@/lib/constants";
import { isValidBusinessDate } from "@/lib/dates";
import { rupeesToPaise } from "@/lib/money";
import { parseRupees } from "@/features/expenses/schemas/quick-expense.schema";

const QUANTITY_REGEX = /^\d+(\.\d{1,2})?$/;

/** "10" / "1.5" → number; null if not a valid quantity. */
export function parseQuantity(input: string): number | null {
  const cleaned = input.replace(/[,\s]/g, "");
  return QUANTITY_REGEX.test(cleaned) ? Number(cleaned) : null;
}

const amount = (missing: string) =>
  z
    .string()
    .refine((v) => parseRupees(v) !== null, missing)
    .refine((v) => (parseRupees(v) ?? 0) > 0, "Amount must be more than ₹0");

/**
 * Detailed Material Purchase Entry — PRD §6 B, API Design §8 rules: material, quantity
 * (> 0) and unit, material amount, transport option and payment are required; the
 * transport amount only when it is charged separately. Never a future date.
 */
export function materialPurchaseSchema(today: string) {
  return z
    .object({
      materialName: z.string().trim().min(1, "Choose the material"),
      date: z
        .string()
        .refine(isValidBusinessDate, "Choose the purchase date")
        .refine((d) => !today || d <= today, "The date can't be in the future"),
      quantity: z
        .string()
        .refine((v) => parseQuantity(v) !== null, "Enter a quantity like 10 or 1.5")
        .refine((v) => (parseQuantity(v) ?? 0) > 0, "Quantity must be more than 0"),
      unit: z.string().trim().min(1, "Choose the unit"),
      brand: z.string().trim().max(TEXT_LIMITS.name, `Brand can be up to ${TEXT_LIMITS.name} characters`),
      materialAmount: amount("Enter the material amount, like 4000"),
      transportMode: z
        .string()
        .refine((v) => (TRANSPORT_MODES as readonly string[]).includes(v), "Choose how transport was paid"),
      transportAmount: z.string(),
      category: z.string().min(1, "Choose a category"),
      paymentMethod: z
        .string()
        .refine((v) => (PAYMENT_METHODS as readonly string[]).includes(v), "Choose how it was paid"),
      paidByMemberId: z.string().min(1, "Choose who paid"),
      requestedByMemberId: z.string(),
      description: z
        .string()
        .trim()
        .max(TEXT_LIMITS.long, `Description can be up to ${TEXT_LIMITS.long} characters`),
    })
    .superRefine((v, ctx) => {
      if (v.transportMode !== "separate") return;
      const rupees = parseRupees(v.transportAmount);
      if (rupees === null || rupees <= 0) {
        ctx.addIssue({
          code: "custom",
          path: ["transportAmount"],
          message: "Enter the transport amount, like 500",
        });
      }
    });
}

export type MaterialPurchaseFormValues = z.infer<ReturnType<typeof materialPurchaseSchema>>;

export const EMPTY_MATERIAL_PURCHASE: MaterialPurchaseFormValues = {
  materialName: "",
  date: "",
  quantity: "",
  unit: "",
  brand: "",
  materialAmount: "",
  transportMode: "",
  transportAmount: "",
  category: "",
  paymentMethod: "",
  paidByMemberId: "",
  requestedByMemberId: "",
  description: "",
};

/**
 * The live total (PRD §6 B): material amount, plus transport when it is charged
 * separately. In paise; 0 while the amounts are not valid yet.
 */
export function purchaseTotalPaise(v: Pick<MaterialPurchaseFormValues, "materialAmount" | "transportMode" | "transportAmount">): number {
  const material = parseRupees(v.materialAmount ?? "") ?? 0;
  const transport = v.transportMode === "separate" ? (parseRupees(v.transportAmount ?? "") ?? 0) : 0;
  return rupeesToPaise(material) + rupeesToPaise(transport);
}

/** Body for POST /api/expenses (type "material"). The server works out amountPaise. */
export function toMaterialPurchasePayload(values: MaterialPurchaseFormValues, fileIds: string[] = []) {
  const separate = values.transportMode === "separate";
  return {
    type: "material" as const,
    category: values.category,
    date: values.date,
    paymentMethod: values.paymentMethod as PaymentMethod,
    paidByMemberId: values.paidByMemberId,
    requestedByMemberId: values.requestedByMemberId || null,
    description: values.description.trim() || null,
    fileIds,
    material: {
      name: values.materialName.trim(),
      quantity: parseQuantity(values.quantity)!,
      unit: values.unit,
      brand: values.brand.trim() || null,
      materialAmountPaise: rupeesToPaise(parseRupees(values.materialAmount)!),
      transportMode: values.transportMode as TransportMode,
      transportAmountPaise: separate ? rupeesToPaise(parseRupees(values.transportAmount)!) : 0,
    },
  };
}
