import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CircleCheck,
  ClipboardList,
  Flag,
  Package,
  Palette,
  ReceiptIndianRupee,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { formatDisplayDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { ActivityType, DashboardData } from "@/features/dashboard/types";
import { DashboardCard, Eyebrow } from "@/features/dashboard/components/ui";

const ACTIVITY_ICON: Record<ActivityType, { icon: LucideIcon; tone: string }> = {
  expense_added: { icon: ReceiptIndianRupee, tone: "bg-primary-fixed text-on-primary-fixed" },
  material_purchased: { icon: Package, tone: "bg-secondary-fixed text-on-secondary-fixed" },
  task_completed: { icon: CircleCheck, tone: "bg-secondary-fixed text-on-secondary-fixed" },
  stage_completed: { icon: Flag, tone: "bg-tertiary-fixed text-on-tertiary-fixed" },
  daily_update_added: { icon: ClipboardList, tone: "bg-primary-fixed text-on-primary-fixed" },
  design_status_changed: { icon: Palette, tone: "bg-tertiary-fixed text-on-tertiary-fixed" },
  professional_added: { icon: UserPlus, tone: "bg-primary-fixed text-on-primary-fixed" },
  file_uploaded: { icon: Camera, tone: "bg-surface-container-high text-on-surface" },
};

/** Recent activity — the last 10 things that happened (User Guide: Dashboard). */
export function RecentActivityCard({ activity }: { activity: DashboardData["recentActivity"] }) {
  return (
    <DashboardCard aria-labelledby="activity-heading">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <Eyebrow>What happened</Eyebrow>
          <h2 id="activity-heading" className="font-headline text-headline-sm text-primary">
            Recent Activity
          </h2>
        </div>
      </div>

      {activity.length === 0 ? (
        <p className="rounded-[0.75rem] bg-surface p-4 text-body-sm text-on-surface-variant">
          Nothing yet — expenses, purchases, daily updates and completed tasks will appear here.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {activity.map((item) => {
            const { icon: Icon, tone } = ACTIVITY_ICON[item.type];
            return (
              <li key={item.id} className="flex items-center gap-3 rounded-[1rem] bg-surface p-3">
                <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", tone)}>
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-body-md font-medium text-on-surface">{item.summary}</p>
                  <p className="text-xs text-on-surface-variant">
                    {formatDisplayDate(item.date)} • {item.actorName}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-6 flex justify-center">
        <Link
          href="/timeline"
          className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-4 py-2 text-label-caps tracking-wider text-primary uppercase transition-colors hover:bg-surface-container-highest"
        >
          View full timeline
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </DashboardCard>
  );
}
