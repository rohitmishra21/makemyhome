import { formatINR } from "@/lib/money";
import { percentOf } from "@/lib/progress";
import { cn } from "@/lib/utils";
import type { DashboardData } from "@/features/dashboard/types";
import { DashboardCard, Eyebrow } from "@/features/dashboard/components/ui";

const SWATCHES = [
  "bg-primary text-on-primary",
  "bg-secondary text-on-secondary",
  "bg-tertiary-container text-on-tertiary",
];
const BAR = ["bg-primary", "bg-secondary", "bg-tertiary-container"];

/** Family contributions — how much each family member has paid (sum by "Payment made by"). */
export function ContributionsCard({ finance }: { finance: DashboardData["finance"] }) {
  const total = finance.contributions.reduce((sum, c) => sum + c.amountPaise, 0);

  return (
    <DashboardCard aria-labelledby="contributions-heading" className="flex flex-col gap-3 md:p-5">
      <div className="flex items-start justify-between">
        <div>
          <Eyebrow>Family</Eyebrow>
          <h2 id="contributions-heading" className="text-title-md text-primary">
            Family Contributions
          </h2>
        </div>
        <span className="text-label-caps text-on-surface-variant uppercase">{formatINR(total)} paid</span>
      </div>

      {finance.contributions.length > 0 && total > 0 && (
        <div
          className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-surface-container-highest p-0.5"
          aria-hidden="true"
        >
          {finance.contributions.map((c, i) => (
            <div
              key={c.memberId}
              className={cn("h-full first:rounded-l-full last:rounded-r-full", BAR[i % BAR.length])}
              style={{ width: `${percentOf(c.amountPaise, total)}%` }}
            />
          ))}
        </div>
      )}

      <ul className="space-y-2">
        {finance.contributions.map((c, i) => (
          <li key={c.memberId} className="flex items-center justify-between rounded-[0.75rem] bg-surface p-2">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-8 items-center justify-center rounded-full font-headline text-sm",
                  SWATCHES[i % SWATCHES.length],
                )}
              >
                {c.name[0]}
              </span>
              <div>
                <p className="text-body-sm leading-tight font-semibold text-primary">{c.name}</p>
                <span className="text-xs text-on-surface-variant">{c.relation}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-body-sm font-bold text-on-surface">{formatINR(c.amountPaise)}</p>
              <span className="text-xs text-on-surface-variant">{percentOf(c.amountPaise, total)}%</span>
            </div>
          </li>
        ))}
      </ul>
    </DashboardCard>
  );
}
