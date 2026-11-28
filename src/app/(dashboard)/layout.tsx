import { AppSidebar } from "@/components/shared/app-shell/app-sidebar";
import { AppTopBar } from "@/components/shared/app-shell/app-top-bar";
import { AppBottomNav } from "@/components/shared/app-shell/app-bottom-nav";
import { sampleDashboard, sampleShell } from "@/features/dashboard/data/sample-dashboard";

/**
 * App shell for every signed-in screen (Stitch "Dashboard | MakeMyHome"):
 * desktop sidebar (lg+), sticky top bar, phone bottom bar. Only the content scrolls.
 * User/project come from sample data until Auth.js and GET /api/project are wired.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, project } = sampleShell;

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-surface text-body-md text-on-surface">
      <AppSidebar user={user} project={project} />
      <div className="flex min-h-dvh flex-1 flex-col lg:pl-72">
        <AppTopBar
          user={user}
          project={project}
          currentStage={sampleDashboard.progress.currentStage?.name}
        />
        <main className="flex-1 pb-24 lg:pb-12">{children}</main>
      </div>
      <AppBottomNav />
    </div>
  );
}
