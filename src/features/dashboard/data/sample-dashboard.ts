import { DEFAULT_STAGES, type ProgressStatus } from "@/lib/constants";
import { overallProgress } from "@/lib/progress";
import type { DashboardData } from "@/features/dashboard/types";
import { sampleProject } from "@/features/project/data/sample-project";
import housePhoto from "@/features/auth/assets/create-project-site.jpg";
import sitePhoto from "@/features/auth/assets/sign-up-construction.jpg";

/**
 * UI-phase placeholder for GET /api/dashboard. Replace with the RTK Query call in the
 * backend phase. Numbers are consistent: categories = groups = contributions = ₹42,50,000.
 */
const L = 100_000_00; // ₹1 lakh in paise

const stageStates: Array<{ status: ProgressStatus; percent: number }> = [
  ...Array(6).fill({ status: "completed", percent: 100 }),
  { status: "in_progress", percent: 60 }, // Roof Slab
  ...Array(5).fill({ status: "not_started", percent: 0 }),
];

const stages = DEFAULT_STAGES.map((s, i) => ({
  id: `stage-${i + 1}`,
  name: s.name,
  ...stageStates[i]!,
}));

export const sampleDashboard: DashboardData = {
  finance: {
    totalInvestedPaise: 42.5 * L,
    expenseCount: 312,
    groups: { plotPaise: 16 * L, constructionPaise: 23 * L, finishingPaise: 3.5 * L },
    categories: [
      { category: "Land / Plot", spentPaise: 14.5 * L, budgetPaise: 15 * L, remainingPaise: 0.5 * L },
      { category: "Registry", spentPaise: 1.5 * L, budgetPaise: 1.5 * L, remainingPaise: 0 },
      { category: "Construction", spentPaise: 18 * L, budgetPaise: 25 * L, remainingPaise: 7 * L },
      { category: "Electrical", spentPaise: 2.5 * L, budgetPaise: null, remainingPaise: null },
      { category: "Plumbing", spentPaise: 1.5 * L, budgetPaise: null, remainingPaise: null },
      { category: "Interior", spentPaise: 2 * L, budgetPaise: 4 * L, remainingPaise: 2 * L },
      { category: "Finishing", spentPaise: 1.5 * L, budgetPaise: null, remainingPaise: null },
      { category: "Miscellaneous", spentPaise: 1 * L, budgetPaise: null, remainingPaise: null },
    ],
    totalBudgetPaise: 45.5 * L,
    totalRemainingPaise: 3 * L,
    contributions: [
      { memberId: "fm-1", name: "Ramesh Sharma", relation: "Father", amountPaise: 30 * L },
      { memberId: "fm-2", name: "Rahul Sharma", relation: "Self", amountPaise: 10 * L },
      { memberId: "fm-3", name: "Priya Sharma", relation: "Spouse", amountPaise: 2.5 * L },
    ],
  },
  progress: {
    overallPercent: overallProgress(
      stages.map((s, i) => ({ weight: DEFAULT_STAGES[i]!.weight, percent: s.percent })),
    ),
    currentStage: { id: "stage-7", name: "Roof Slab" },
    stages,
  },
  latestUpdate: {
    id: "du-1",
    date: "2026-11-17",
    summary: "Bedroom 1: wall plaster completed · Kitchen: electrical pipes in progress · Hall: brickwork completed",
    photoUrl: sitePhoto,
    tomorrowPlan: "Hall ceiling plaster",
  },
  coverPhotoUrl: housePhoto,
  recentActivity: [
    { id: "a1", type: "material_purchased", date: "2026-11-17", summary: "Cement purchased — 10 Bags, ₹4,500", actorName: "Rahul" },
    { id: "a2", type: "daily_update_added", date: "2026-11-17", summary: "Daily update — 3 areas, 6 workers", actorName: "Rahul" },
    { id: "a3", type: "task_completed", date: "2026-11-17", summary: "Task completed — Bedroom 1 wall plaster", actorName: "Rahul" },
    { id: "a4", type: "expense_added", date: "2026-11-16", summary: "Contractor payment – plaster work, ₹25,000", actorName: "Ramesh" },
    { id: "a5", type: "material_purchased", date: "2026-11-15", summary: "Steel / Loha purchased — 400 KG, ₹28,000", actorName: "Rahul" },
    { id: "a6", type: "design_status_changed", date: "2026-11-15", summary: "Design selected — Front elevation option 2", actorName: "Priya" },
    { id: "a7", type: "expense_added", date: "2026-11-14", summary: "Electrical fitting, ₹8,500", actorName: "Rahul" },
    { id: "a8", type: "material_purchased", date: "2026-11-14", summary: "Sand / Ret purchased — 2 Trucks, ₹12,000", actorName: "Ramesh" },
    { id: "a9", type: "professional_added", date: "2026-11-13", summary: "Contact added — Suresh Kumar, Mistri / Mason", actorName: "Rahul" },
    { id: "a10", type: "stage_completed", date: "2026-11-12", summary: "Stage completed — Walls / Brickwork", actorName: "Rahul" },
  ],
};

/** Signed-in user and project shown in the app shell (until Auth.js + GET /api/project). */
export const sampleShell = {
  user: { name: "Rahul Sharma", role: "owner" as const },
  project: { name: sampleProject.name, address: sampleProject.address },
};
