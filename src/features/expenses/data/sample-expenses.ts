import type { ExpenseListItem } from "@/features/expenses/types";

/**
 * UI-phase placeholder for GET /api/expenses (newest first). Replace with the RTK Query
 * call in the backend phase. Payers are the sample project's family members.
 */
const rahul = { id: "fm-2", name: "Rahul Sharma" };
const ramesh = { id: "fm-1", name: "Ramesh Sharma" };
const priya = { id: "fm-3", name: "Priya Sharma" };

export const sampleExpenses: ExpenseListItem[] = [
  { id: "e15", type: "quick", title: "Gate installation", description: "Main gate fitting with welding", category: "Construction", date: "2026-11-18", amountPaise: 2500000, paymentMethod: "upi", paidBy: ramesh, fileCount: 1 },
  { id: "e14", type: "material", title: "Cement", category: "Construction", date: "2026-11-18", amountPaise: 450000, paymentMethod: "cash", paidBy: rahul, material: { name: "Cement", quantity: 10, unit: "Bags", brand: "UltraTech", transportMode: "separate" }, fileCount: 1 },
  { id: "e13", type: "quick", title: "Contractor payment – plaster work", description: "Second instalment for plastering", category: "Construction", date: "2026-11-17", amountPaise: 2500000, paymentMethod: "bank_transfer", paidBy: ramesh, fileCount: 1 },
  { id: "e12", type: "quick", title: "Electrical fitting", description: "Switch boards for ground floor", category: "Electrical", date: "2026-11-17", amountPaise: 850000, paymentMethod: "upi", paidBy: rahul, fileCount: 0 },
  { id: "e11", type: "material", title: "Steel / Loha", category: "Construction", date: "2026-11-15", amountPaise: 2800000, paymentMethod: "bank_transfer", paidBy: ramesh, material: { name: "Steel / Loha", quantity: 400, unit: "KG", brand: "Tata Tiscon", transportMode: "included" }, fileCount: 1 },
  { id: "e10", type: "material", title: "Pipes", category: "Plumbing", date: "2026-11-15", amountPaise: 1420000, paymentMethod: "upi", paidBy: rahul, material: { name: "Pipes", quantity: 40, unit: "Pieces", brand: "Astral", transportMode: "none" }, fileCount: 0 },
  { id: "e9", type: "material", title: "Sand / Ret", category: "Construction", date: "2026-11-14", amountPaise: 1200000, paymentMethod: "cash", paidBy: ramesh, material: { name: "Sand / Ret", quantity: 2, unit: "Trucks", brand: null, transportMode: "separate" }, fileCount: 0 },
  { id: "e8", type: "quick", title: "Registry charges & stamp duty", description: "Sub-registrar office, Indore", category: "Registry", date: "2026-11-02", amountPaise: 12000000, paymentMethod: "cheque", paidBy: ramesh, fileCount: 2 },
  { id: "e7", type: "quick", title: "Electrical conduit & switch boxes", description: "Conduit laying before plaster", category: "Electrical", date: "2026-10-28", amountPaise: 1650000, paymentMethod: "upi", paidBy: priya, fileCount: 1 },
  { id: "e6", type: "material", title: "Bricks / Eent", category: "Construction", date: "2026-10-20", amountPaise: 4000000, paymentMethod: "cash", paidBy: rahul, material: { name: "Bricks / Eent", quantity: 5000, unit: "Pieces", brand: null, transportMode: "included" }, fileCount: 1 },
  { id: "e5", type: "quick", title: "Architect design charges", description: "House map and elevation", category: "Miscellaneous", date: "2026-10-12", amountPaise: 1500000, paymentMethod: "bank_transfer", paidBy: rahul, fileCount: 1 },
  { id: "e4", type: "quick", title: "Borewell drilling", description: "320 ft borewell with casing", category: "Borewell", date: "2026-10-05", amountPaise: 6500000, paymentMethod: "cash", paidBy: ramesh, fileCount: 0 },
  { id: "e3", type: "material", title: "Paint", category: "Finishing", date: "2026-09-20", amountPaise: 900000, paymentMethod: "upi", paidBy: priya, material: { name: "Paint", quantity: 20, unit: "Litres", brand: "Asian Paints", transportMode: "none" }, fileCount: 0 },
  { id: "e2", type: "quick", title: "Plot purchase – final payment", description: "Balance payment to seller", category: "Land / Plot", date: "2026-09-10", amountPaise: 145000000, paymentMethod: "bank_transfer", paidBy: ramesh, fileCount: 2 },
  { id: "e1", type: "quick", title: "Site cleaning and levelling", description: "JCB for 2 days", category: "Construction", date: "2026-09-02", amountPaise: 1800000, paymentMethod: "cash", paidBy: rahul, fileCount: 0 },
];
