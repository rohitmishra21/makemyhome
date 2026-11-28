import { IndianRupee, Package, ReceiptText } from "lucide-react";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";
import { formatQuantity } from "@/features/expenses/lib/expense-icon";
import { brandLabel, unitRatePaise } from "@/features/materials/lib/material-history";
import { SHARE_COLORS, wholePercents, perUnitLabel } from "@/features/materials/lib/materials";
import type { MaterialHistory } from "@/features/materials/types";

const statCard = "rounded-[1.5rem] bg-surface-container-low p-5 sm:p-6";
const statLabel =
  "flex items-center justify-between text-label-caps tracking-wider text-on-surface-variant uppercase";
const statIcon =
  "flex size-9 items-center justify-center rounded-full bg-surface-container-high text-primary";

/** Total quantity (per unit), total spent and number of purchases, then the brand split. */
export function HistorySummary({ history }: { history: MaterialHistory }) {
  const totalPaise = history.totals.reduce((sum, t) => sum + t.totalAmountPaise, 0);
  // Brand totals have no unit, so quantities and rates are shown only when one unit was used.
  const singleUnit = history.totals.length === 1 ? history.totals[0] : null;
  const brandPercents = wholePercents(history.brands.map((b) => b.totalAmountPaise));
  const purchases = `${history.purchaseCount === 1 ? "Purchase" : "Purchases"}`;

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <section aria-label="Total quantity" className={statCard}>
          <div className={statLabel}>
            Total quantity
            <span className={statIcon}>
              <Package className="size-4" aria-hidden="true" />
            </span>
          </div>
          {history.totals.map((t) => (
            <p key={t.unit} className="mt-2 font-headline text-headline-md leading-tight text-primary">
              {formatQuantity(t.totalQuantity)}{" "}
              <span className="text-headline-sm text-on-surface-variant">{t.unit}</span>
            </p>
          ))}
          {history.totals.length > 1 && (
            <p className="mt-1 text-body-sm text-on-surface-variant">Bought in different units</p>
          )}
        </section>

        <section aria-label="Total spent" className={statCard}>
          <div className={statLabel}>
            Total spent
            <span className={statIcon}>
              <IndianRupee className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-headline text-headline-md leading-tight text-primary">
            {formatINR(totalPaise)}
          </p>
          {singleUnit && (
            <p className="mt-1 text-body-sm text-on-surface-variant">
              Average {formatINR(unitRatePaise(singleUnit.totalAmountPaise, singleUnit.totalQuantity))}{" "}
              per {perUnitLabel(singleUnit.unit)}
            </p>
          )}
        </section>

        <section aria-label="Number of purchases" className={cn(statCard, "col-span-2 sm:col-span-1")}>
          <div className={statLabel}>
            Purchases
            <span className={statIcon}>
              <ReceiptText className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-headline text-headline-md leading-tight text-primary">
            {history.purchaseCount}{" "}
            <span className="text-headline-sm text-on-surface-variant">{purchases}</span>
          </p>
        </section>
      </div>

      <section
        aria-labelledby="brands-heading"
        className="rounded-[2rem] bg-surface-container-low p-5 sm:p-8"
      >
        <h2 id="brands-heading" className="font-headline text-headline-sm text-primary">
          Brand-wise summary
        </h2>
        <p className="mt-1 text-body-sm text-on-surface-variant">
          How much of this material came from each brand or company.
        </p>

        <div className="mt-5 flex h-2.5 gap-1 overflow-hidden rounded-full" aria-hidden="true">
          {history.brands.map((b, i) => (
            <span
              key={brandLabel(b.brand)}
              className={cn("h-full rounded-full", SHARE_COLORS[i % SHARE_COLORS.length])}
              style={{ width: `${brandPercents[i]}%` }}
            />
          ))}
        </div>

        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {history.brands.map((b, i) => (
            <li key={brandLabel(b.brand)} className="rounded-[1.25rem] bg-surface-container-lowest p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex min-w-0 items-center gap-2 text-body-md font-medium text-on-surface">
                  <span
                    className={cn("size-2.5 shrink-0 rounded-full", SHARE_COLORS[i % SHARE_COLORS.length])}
                    aria-hidden="true"
                  />
                  <span className="truncate">{brandLabel(b.brand)}</span>
                </span>
                <span className="shrink-0 text-label-caps tracking-wider text-on-surface-variant uppercase">
                  {brandPercents[i]}% of spend
                </span>
              </div>
              {singleUnit && (
                <p className="mt-2 font-headline text-headline-sm text-primary">
                  {formatQuantity(b.totalQuantity)} {singleUnit.unit}
                </p>
              )}
              <p className={cn("text-body-md text-on-surface", !singleUnit && "mt-2")}>
                {formatINR(b.totalAmountPaise)} total
              </p>
              {singleUnit && (
                <p className="mt-1 text-body-sm text-on-surface-variant">
                  Avg {formatINR(unitRatePaise(b.totalAmountPaise, b.totalQuantity))} per{" "}
                  {perUnitLabel(singleUnit.unit)}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
