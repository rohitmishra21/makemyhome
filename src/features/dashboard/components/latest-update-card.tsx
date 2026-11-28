import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ClipboardList, Image as ImageIcon } from "lucide-react";
import { formatDisplayDate } from "@/lib/dates";
import type { DashboardData } from "@/features/dashboard/types";
import { DashboardCard } from "@/features/dashboard/components/ui";

/** Latest update — the most recent daily update, with its photo and tomorrow's plan. */
export function LatestUpdateCard({ update }: { update: DashboardData["latestUpdate"] }) {
  return (
    <DashboardCard aria-labelledby="latest-update-heading" className="flex flex-col gap-3 md:p-5">
      <div className="flex items-center gap-2">
        <ClipboardList className="size-5 text-primary" aria-hidden="true" />
        <h2 id="latest-update-heading" className="text-title-md text-primary">
          Latest Update
        </h2>
      </div>

      {update ? (
        <>
          <div className="flex items-start gap-3 rounded-[0.75rem] bg-surface p-3">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-[0.75rem] bg-surface-container-high">
              {update.photoUrl ? (
                <Image
                  src={update.photoUrl}
                  alt="Photo from the latest daily update"
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <ImageIcon className="absolute inset-0 m-auto size-6 text-outline" aria-hidden="true" />
              )}
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="text-label-caps text-on-surface-variant uppercase">
                {formatDisplayDate(update.date)}
              </span>
              <p className="mt-1 line-clamp-3 text-body-sm text-on-surface">{update.summary}</p>
              {update.tomorrowPlan && (
                <span className="mt-2 inline-flex items-center gap-1.5 self-start rounded-md bg-surface-container px-2 py-0.5 text-xs font-medium text-primary">
                  <ArrowRight className="size-3" aria-hidden="true" />
                  Tomorrow: {update.tomorrowPlan}
                </span>
              )}
            </div>
          </div>
          <Link
            href="/daily-updates"
            className="self-end px-1 text-xs font-medium text-primary hover:underline"
          >
            Open daily updates
          </Link>
        </>
      ) : (
        <p className="rounded-[0.75rem] bg-surface p-4 text-body-sm text-on-surface-variant">
          No daily updates yet. Add one from Daily Updates.
        </p>
      )}
    </DashboardCard>
  );
}
