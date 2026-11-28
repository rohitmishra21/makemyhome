import type { AttachedFile, ExpenseDetails } from "@/features/expenses/types";
import { sampleExpenses } from "@/features/expenses/data/sample-expenses";

/**
 * UI-phase placeholder for GET /api/expenses/:id. Built from the sample list so the list
 * and the details always agree. Replace with the RTK Query call in the backend phase.
 */
const requestedBy: Record<string, { id: string; name: string }> = {
  e15: { id: "fm-2", name: "Rahul Sharma" },
  e13: { id: "fm-2", name: "Rahul Sharma" },
  e12: { id: "fm-3", name: "Priya Sharma" },
  e7: { id: "fm-3", name: "Priya Sharma" },
  e3: { id: "fm-3", name: "Priya Sharma" },
};

/** Separate transport charges (the rest of amountPaise is the material amount). */
const transportPaise: Record<string, number> = { e14: 50000, e9: 100000 };

const createdAt: Record<string, string> = { e15: "2026-11-18T11:00:00.000Z" };

function sampleFiles(id: string, count: number, title: string): AttachedFile[] {
  return Array.from({ length: count }, (_, i) =>
    i === 0
      ? {
          id: `${id}-f${i + 1}`,
          fileName: "receipt.jpg",
          mimeType: "image/jpeg",
          sizeBytes: 1_240_000,
          viewUrl: "/sample/receipt.svg",
        }
      : {
          id: `${id}-f${i + 1}`,
          fileName: `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`,
          mimeType: "application/pdf",
          sizeBytes: 1_830_000,
          viewUrl: "/sample/receipt.svg",
        },
  );
}

export function getSampleExpenseDetails(id: string): ExpenseDetails | null {
  const expense = sampleExpenses.find((e) => e.id === id);
  if (!expense) return null;
  const { material, fileCount, ...rest } = expense;
  const transport = material?.transportMode === "separate" ? (transportPaise[id] ?? 0) : 0;

  return {
    ...rest,
    requestedBy: requestedBy[id] ?? null,
    material: material
      ? {
          ...material,
          materialAmountPaise: expense.amountPaise - transport,
          transportAmountPaise: transport,
        }
      : null,
    files: sampleFiles(id, fileCount, expense.title),
    createdAt: createdAt[id] ?? `${expense.date}T09:00:00.000Z`,
  };
}
