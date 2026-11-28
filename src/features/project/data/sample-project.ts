/**
 * UI-phase placeholder for GET /api/project (API Design §4). Replace with the RTK Query
 * call in the backend phase. Shared by the app shell and every screen that needs the
 * project's family members or custom lists.
 */
export type FamilyMember = { id: string; name: string; relation: string };

export const sampleProject = {
  id: "project-1",
  name: "Our Home",
  address: "Limbodi, Indore",
  familyMembers: [
    { id: "fm-2", name: "Rahul Sharma", relation: "Self" },
    { id: "fm-1", name: "Ramesh Sharma", relation: "Father" },
    { id: "fm-3", name: "Priya Sharma", relation: "Spouse" },
  ] satisfies FamilyMember[],
  customExpenseCategories: ["Borewell"],
  customMaterials: [{ name: "White Cement", defaultUnit: "Bags" }],
};
