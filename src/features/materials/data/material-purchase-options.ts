import { MATERIAL_DEFAULT_CATEGORY, MATERIALS } from "@/lib/constants";
import { paiseToRupees } from "@/lib/money";
import { getExpenseOptions } from "@/features/expenses/data/expense-options";
import { getSampleExpenseDetails } from "@/features/expenses/data/sample-expense-details";
import { getSampleMaterialHistory } from "@/features/materials/data/sample-material-history";
import { sampleMaterials } from "@/features/materials/data/sample-materials";
import { sampleProject } from "@/features/project/data/sample-project";
import type { MaterialPurchaseFormValues } from "@/features/materials/schemas/material-purchase.schema";
import type { FamilyMember } from "@/features/project/data/sample-project";

export type MaterialOption = { name: string; defaultUnit: string };

export type MaterialPurchaseOptions = {
  /** Predefined + the project's custom materials (GET /api/project). */
  materials: MaterialOption[];
  categories: string[];
  familyMembers: FamilyMember[];
  defaultCategory: string;
};

export function getMaterialPurchaseOptions(): MaterialPurchaseOptions {
  const { categories, familyMembers } = getExpenseOptions();
  return {
    materials: [...MATERIALS, ...sampleProject.customMaterials],
    categories,
    familyMembers,
    defaultCategory: MATERIAL_DEFAULT_CATEGORY,
  };
}

const rupees = (paise: number) => String(paiseToRupees(paise));

/**
 * Starting values for the form when editing or repeating (User Guide: Repeat previous
 * entry — "change only the quantity, amount or date"). The source is a material expense
 * (Expenses, Expense Details) or a purchase from Material Purchase History. Repeat never
 * copies the date. Sample data until GET /api/expenses/:id.
 */
export function getMaterialPrefill(
  sourceId: string | undefined,
  purpose: "edit" | "repeat",
): Partial<MaterialPurchaseFormValues> | null {
  if (!sourceId) return null;

  const expense = getSampleExpenseDetails(sourceId);
  if (expense?.type === "material" && expense.material) {
    const m = expense.material;
    return {
      materialName: m.name,
      quantity: String(m.quantity),
      unit: m.unit,
      brand: m.brand ?? "",
      materialAmount: rupees(m.materialAmountPaise),
      transportMode: m.transportMode,
      transportAmount: m.transportMode === "separate" ? rupees(m.transportAmountPaise) : "",
      category: expense.category,
      paymentMethod: expense.paymentMethod,
      paidByMemberId: expense.paidBy.id,
      requestedByMemberId: expense.requestedBy?.id ?? "",
      description: expense.description ?? "",
      ...(purpose === "edit" ? { date: expense.date } : {}),
    };
  }

  // Material Purchase History rows carry only date, brand, quantity, unit and amount,
  // so the transport option and payment are chosen again (or come from last used).
  if (purpose === "repeat") {
    for (const { name } of sampleMaterials) {
      const purchase = getSampleMaterialHistory(name)?.purchases.find((p) => p.id === sourceId);
      if (purchase) {
        return {
          materialName: name,
          quantity: String(purchase.quantity),
          unit: purchase.unit,
          brand: purchase.brand ?? "",
          materialAmount: rupees(purchase.amountPaise),
        };
      }
    }
  }
  return null;
}
