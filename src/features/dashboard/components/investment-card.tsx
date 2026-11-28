import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera, ReceiptIndianRupee } from "lucide-react";
import { formatINR } from "@/lib/money";
import { percentOf } from "@/lib/progress";
import type { DashboardData } from "@/features/dashboard/types";

type Props = {
  finance: DashboardData["finance"];
  coverPhotoUrl: DashboardData["coverPhotoUrl"];
  projectName: string;
};

/** Spending groups — Database Design §4: Plot = Land/Plot + Registry, Finishing = Interior + Finishing. */
function groupsOf(finance: DashboardData["finance"]) {
  return [
    { key: "plot", label: "Plot", hint: "Land & registry", paise: finance.groups.plotPaise, dot: "bg-tertiary-container" },
    { key: "construction", label: "Construction", hint: "All building work", paise: finance.groups.constructionPaise, dot: "bg-primary" },
    { key: "finishing", label: "Finishing", hint: "Interior & finishing", paise: finance.groups.finishingPaise, dot: "bg-secondary" },
  ];
}

/** House photo + Total invested + spending groups (User Guide: Dashboard). */
export function InvestmentCard({ finance, coverPhotoUrl, projectName }: Props) {
  const total = finance.totalInvestedPaise;
  const groups = groupsOf(finance);

  return (
    <section
      aria-labelledby="investment-heading"
      className="overflow-hidden rounded-[1.25rem] bg-surface-container-low shadow-sm"
    >
      <div className="grid grid-cols-1 lg:min-h-[380px] lg:grid-cols-12">
        <div className="relative min-h-[220px] overflow-hidden sm:min-h-[260px] lg:col-span-6 lg:min-h-full">
          {coverPhotoUrl ? (
            <Image
              src={coverPhotoUrl}
              alt={`Current photo of ${projectName}`}
              fill
              preload
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover object-center transition-transform duration-700 ease-out hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-surface-container-high text-on-surface-variant">
              <Camera className="size-8" aria-hidden="true" />
            </div>
          )}
          <div className="absolute inset-0 bg-linear-to-t from-primary/60 via-primary/10 to-transparent lg:bg-linear-to-r lg:from-transparent lg:via-transparent lg:to-surface-container-low/80" />
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-surface/90 px-3 py-1 text-label-caps tracking-wider text-primary uppercase shadow-sm backdrop-blur-md">
            <Camera className="size-3.5" aria-hidden="true" />
            House Photo
          </span>
        </div>

        <div className="flex flex-col justify-between gap-5 p-5 md:p-8 lg:col-span-6">
          <div>
            <span id="investment-heading" className="text-label-caps tracking-widest text-on-surface-variant uppercase">
              Total Invested
            </span>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="font-headline text-headline-lg tracking-tight text-primary">
                {formatINR(total)}
              </span>
              {finance.totalBudgetPaise !== null && (
                <span className="text-body-sm font-medium text-on-surface-variant">
                  of {formatINR(finance.totalBudgetPaise)} total budget
                </span>
              )}
            </div>
            <p className="mt-1 text-body-sm text-on-surface-variant">
              All money spent on the home, including material purchases.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-label-caps text-on-surface-variant uppercase">
              <span>Spending Groups</span>
              {finance.totalBudgetPaise !== null && (
                <span>{percentOf(total, finance.totalBudgetPaise)}% of budget</span>
              )}
            </div>
            <div
              className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-surface-container-highest p-0.5"
              role="img"
              aria-label={groups.map((g) => `${g.label} ${percentOf(g.paise, total)}%`).join(", ")}
            >
              {groups.map((g) =>
                g.paise > 0 ? (
                  <div
                    key={g.key}
                    className={`h-full first:rounded-l-full last:rounded-r-full ${g.dot}`}
                    style={{ width: `${percentOf(g.paise, total)}%` }}
                  />
                ) : null,
              )}
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-3">
            {groups.map((g) => (
              <li key={g.key} className="flex flex-col gap-1 rounded-[0.75rem] bg-surface p-3">
                <span className="flex items-center gap-1.5 text-label-caps text-on-surface-variant uppercase">
                  <span className={`size-2.5 rounded-full ${g.dot}`} aria-hidden="true" />
                  {g.label}
                </span>
                <span className="text-title-md text-primary">{formatINR(g.paise)}</span>
                <span className="text-xs text-on-surface-variant">{g.hint}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="flex items-center gap-1 text-body-sm text-secondary">
              <ReceiptIndianRupee className="size-4" aria-hidden="true" />
              {finance.expenseCount} expense records
            </span>
            <Link
              href="/expenses"
              className="inline-flex items-center gap-1 text-label-caps tracking-wider text-primary uppercase transition-colors hover:text-primary-container"
            >
              View expenses
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
