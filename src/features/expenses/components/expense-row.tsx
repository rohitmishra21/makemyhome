import Link from "next/link";
import { CircleUserRound, Paperclip } from "lucide-react";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { ExpenseListItem } from "@/features/expenses/types";
import { expenseIcon, formatQuantity } from "@/features/expenses/lib/expense-icon";

const chip = "rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase";

/** One expense or material purchase in the list; opens Expense Details. */
export function ExpenseRow({
  expense,
  relationOf,
}: {
  expense: ExpenseListItem;
  relationOf: (memberId: string) => string | undefined;
}) {
  const isMaterial = expense.type === "material" && expense.material;
  const { icon: Icon, tone } = expenseIcon(expense);
  const relation = relationOf(expense.paidBy.id);
  const firstName = expense.paidBy.name.split(" ")[0];
  const title = isMaterial
    ? `${expense.title} — ${formatQuantity(expense.material!.quantity)} ${expense.material!.unit}`
    : expense.title;

  return (
    <li>
      <Link
        href={`/expenses/${expense.id}`}
        className="flex items-center gap-3 rounded-[1rem] px-3 py-3 transition-colors hover:bg-surface-container-low sm:gap-4 sm:px-4"
      >
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", tone)}>
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate text-title-md font-medium text-on-surface">{title}</span>
            <span className={cn(chip, "bg-surface-container text-on-surface-variant")}>
              {expense.category}
            </span>
            {isMaterial && (
              <span className={cn(chip, "bg-tertiary-fixed text-on-tertiary-fixed-variant")}>
                Material
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm text-on-surface-variant">
            <span className="inline-flex items-center gap-1">
              <CircleUserRound className="size-3.5" aria-hidden="true" />
              <span className="sr-only">Paid by </span>
              {firstName}
              {relation && ` (${relation})`}
            </span>
            <span aria-hidden="true">•</span>
            <span className="rounded-md bg-surface-container px-1.5 py-0.5 text-xs">
              {PAYMENT_METHOD_LABELS[expense.paymentMethod]}
            </span>
            {isMaterial && expense.material!.brand && (
              <>
                <span aria-hidden="true">•</span>
                <span className="text-xs">{expense.material!.brand}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="font-headline text-[20px] leading-tight text-primary sm:text-headline-sm">
            {formatINR(expense.amountPaise)}
          </span>
          {expense.fileCount > 0 && (
            <span className="inline-flex items-center gap-0.5 text-xs text-on-surface-variant">
              <Paperclip className="size-3" aria-hidden="true" />
              {expense.fileCount === 1 ? "Receipt" : `${expense.fileCount} files`}
            </span>
          )}
        </div>
      </Link>
    </li>
  );
}
