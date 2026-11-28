import Link from "next/link";
import { Paperclip } from "lucide-react";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { formatDisplayDate } from "@/lib/dates";
import { formatINR } from "@/lib/money";
import { formatQuantity } from "@/features/expenses/lib/expense-icon";
import type { ExpenseListItem } from "@/features/expenses/types";

/**
 * Latest material purchases (GET /api/expenses?type=material, newest first). Each opens
 * its Expense Details.
 */
export function RecentPurchases({ purchases }: { purchases: ExpenseListItem[] }) {
  return (
    <section
      aria-labelledby="recent-purchases-heading"
      className="rounded-[2rem] bg-surface-container-low p-5 sm:p-6"
    >
      <span className="text-label-caps tracking-wider text-on-surface-variant uppercase">Latest</span>
      <h2 id="recent-purchases-heading" className="font-headline text-headline-sm text-primary">
        Recent purchases
      </h2>

      {purchases.length === 0 ? (
        <p className="mt-3 text-body-sm text-on-surface-variant">No material purchases yet.</p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {purchases.map((p) => (
            <li key={p.id}>
              <Link
                href={`/expenses/${p.id}`}
                className="block rounded-[1.25rem] bg-surface-container-lowest p-4 transition-colors hover:bg-surface-container"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-title-md font-medium text-on-surface">
                      {p.title}
                      {p.material && (
                        <span className="text-on-surface-variant">
                          {" "}
                          — {formatQuantity(p.material.quantity)} {p.material.unit}
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-body-sm text-on-surface-variant">
                      {formatDisplayDate(`${p.date}T12:00:00+05:30`)}
                      {p.material?.brand && ` · ${p.material.brand}`}
                    </p>
                  </div>
                  <span className="shrink-0 font-headline text-[18px] leading-tight text-primary">
                    {formatINR(p.amountPaise)}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-xs text-on-surface-variant">
                  <span className="rounded-full bg-surface-container px-2.5 py-1">
                    {PAYMENT_METHOD_LABELS[p.paymentMethod]} · {p.paidBy.name.split(" ")[0]}
                  </span>
                  {p.fileCount > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <Paperclip className="size-3" aria-hidden="true" />
                      Bill
                    </span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
