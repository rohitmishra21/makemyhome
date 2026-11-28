import Link from "next/link";
import { CalendarDays, CirclePlus, Package } from "lucide-react";

type Props = {
  projectName: string;
  address?: string;
  currentStage: { number: number; name: string } | null;
  totalStages: number;
};

/** Page title row with the three quick-entry actions (PRD §13: make data entry quick). */
export function DashboardHeader({ projectName, address, currentStage, totalStages }: Props) {
  return (
    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div className="space-y-1">
        {currentStage && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/15 px-3 py-1 text-label-caps tracking-wider text-secondary uppercase">
              <span className="size-1.5 animate-pulse rounded-full bg-secondary" />
              Current Stage
            </span>
            <span className="text-body-sm text-outline">•</span>
            <span className="text-body-sm font-medium text-on-surface-variant">
              Stage {String(currentStage.number).padStart(2, "0")} of {totalStages}
            </span>
          </div>
        )}
        <h1 className="font-headline text-headline-md tracking-tight text-primary sm:text-headline-lg">
          {projectName}
        </h1>
        {address && <p className="text-body-md text-on-surface-variant">{address}</p>}
      </div>

      {/* Material and Daily Update open their add forms once those screens are built. */}
      <div className="flex flex-wrap items-center gap-2.5">
        <Link
          href="/expenses/new"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-body-sm font-medium text-on-primary shadow-sm transition-all duration-200 hover:-translate-y-px hover:bg-primary-container"
        >
          <CirclePlus className="size-[18px]" aria-hidden="true" />
          Expense
        </Link>
        <Link
          href="/materials"
          className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-4 py-2.5 text-body-sm font-medium text-on-surface transition-all duration-200 hover:bg-surface-container hover:text-primary"
        >
          <Package className="size-[18px]" aria-hidden="true" />
          Material
        </Link>
        <Link
          href="/daily-updates"
          className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-4 py-2.5 text-body-sm font-medium text-on-surface transition-all duration-200 hover:bg-surface-container hover:text-primary"
        >
          <CalendarDays className="size-[18px]" aria-hidden="true" />
          Daily Update
        </Link>
      </div>
    </div>
  );
}
