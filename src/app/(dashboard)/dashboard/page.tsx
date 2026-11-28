import type { Metadata } from "next";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { InvestmentCard } from "@/features/dashboard/components/investment-card";
import { StageProgressCard } from "@/features/dashboard/components/stage-progress-card";
import { BudgetCard } from "@/features/dashboard/components/budget-card";
import { LatestUpdateCard } from "@/features/dashboard/components/latest-update-card";
import { ContributionsCard } from "@/features/dashboard/components/contributions-card";
import { RecentActivityCard } from "@/features/dashboard/components/recent-activity-card";
import { sampleDashboard, sampleShell } from "@/features/dashboard/data/sample-dashboard";

export const metadata: Metadata = {
  title: "Dashboard",
};

/**
 * Dashboard (PRD §5, User Guide: Dashboard). Design source: Stitch "Dashboard | MakeMyHome".
 * Data: sample until GET /api/dashboard is wired (RTK Query) in the backend phase.
 */
export default function DashboardPage() {
  const data = sampleDashboard;
  const { project } = sampleShell;
  const stages = data.progress.stages;
  const currentIndex = stages.findIndex((s) => s.id === data.progress.currentStage?.id);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 py-5 md:px-10 lg:px-8 lg:py-8">
      <DashboardHeader
        projectName={project.name}
        address={project.address}
        currentStage={
          data.progress.currentStage
            ? { number: currentIndex + 1, name: data.progress.currentStage.name }
            : null
        }
        totalStages={stages.length}
      />

      <InvestmentCard
        finance={data.finance}
        coverPhotoUrl={data.coverPhotoUrl}
        projectName={project.name}
      />

      <StageProgressCard progress={data.progress} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <BudgetCard finance={data.finance} />
        </div>
        <div className="flex flex-col gap-8 lg:col-span-5">
          <LatestUpdateCard update={data.latestUpdate} />
          <ContributionsCard finance={data.finance} />
        </div>
      </div>

      <RecentActivityCard activity={data.recentActivity} />
    </div>
  );
}
