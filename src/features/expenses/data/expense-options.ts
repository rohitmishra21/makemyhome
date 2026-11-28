import { EXPENSE_CATEGORIES } from "@/lib/constants";
import { sampleProject } from "@/features/project/data/sample-project";

/**
 * Options the expense screens need: predefined + the project's custom categories, and
 * the family members for "Payment made by" / "Requested by". Comes from GET /api/project
 * in the backend phase.
 */
export function getExpenseOptions() {
  return {
    categories: [...EXPENSE_CATEGORIES, ...sampleProject.customExpenseCategories],
    familyMembers: sampleProject.familyMembers,
  };
}
