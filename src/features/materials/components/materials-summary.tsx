import { Layers, ReceiptText } from "lucide-react";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";
import { spendShares, totalSpentPaise } from "@/features/materials/lib/materials";
import type { MaterialOverviewItem } from "@/features/materials/types";

const SHARE_COLORS = ["bg-primary", "bg-primary-container", "bg-secondary", "bg-tertiary", "bg-outline-variant"];

/** Total spent on materials, how it splits between materials, and the counts. */
export function MaterialsSummary({ materials }: { materials: MaterialOverviewItem[] }) {
  const total = totalSpentPaise(materials);
  const shares = spendShares(materials);
  const purchases = materials.reduce((sum, m) => sum + m.purchaseCount, 0);
  const materialNames = new Set(materials.map((m) => m.name)).size;

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4">
      <section
        aria-label="Total spent on materials"
        className="relative col-span-2 overflow-hidden rounded-[2rem] bg-surface-container-low p-6 sm:p-8"
      >
        <div className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-secondary-fixed/40 blur-3xl" />
        <span className="relative inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3 py-1 text-label-caps tracking-wider text-on-surface-variant uppercase">
          <span className="size-1.5 rounded-full bg-secondary" />
          Total spent on materials
        </span>
        <p className="relative mt-3 font-headline text-[40px] leading-none tracking-tight text-primary sm:text-display-lg">
          {formatINR(total)}
        </p>
        <p className="relative mt-2 text-body-sm text-on-surface-variant">
          Included in your total spending, with transport charges.
        </p>

        {shares.length > 0 && (
          <div className="relative mt-6">
            <p className="mb-2 text-body-sm text-on-surface-variant">Share of material spending</p>
            <div className="flex h-2.5 gap-1 overflow-hidden rounded-full" aria-hidden="true">
              {shares.map((s, i) => (
                <span
                  key={s.label}
                  className={cn("h-full rounded-full", SHARE_COLORS[i % SHARE_COLORS.length])}
                  style={{ width: `${s.percent}%` }}
                />
              ))}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
              {shares.map((s, i) => (
                <li key={s.label} className="flex items-center gap-1.5 text-body-sm text-on-surface">
                  <span
                    className={cn("size-2 rounded-full", SHARE_COLORS[i % SHARE_COLORS.length])}
                    aria-hidden="true"
                  />
                  {s.label} <span className="text-on-surface-variant">{s.percent}%</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <div className="col-span-2 grid grid-cols-2 gap-3 lg:col-span-1 lg:grid-cols-1 lg:gap-4">
        <section aria-label="Materials bought" className="rounded-[1.5rem] bg-surface-container-low p-5">
          <Layers className="size-5 text-primary" aria-hidden="true" />
          <p className="mt-3 font-headline text-headline-md leading-none text-primary">{materialNames}</p>
          <p className="mt-1 text-body-sm text-on-surface-variant">Materials bought</p>
        </section>
        <section aria-label="Purchases recorded" className="rounded-[1.5rem] bg-surface-container-low p-5">
          <ReceiptText className="size-5 text-primary" aria-hidden="true" />
          <p className="mt-3 font-headline text-headline-md leading-none text-primary">{purchases}</p>
          <p className="mt-1 text-body-sm text-on-surface-variant">Purchases recorded</p>
        </section>
      </div>
    </div>
  );
}
