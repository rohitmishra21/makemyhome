"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Copy,
  FileText,
  Image as ImageIcon,
  NotebookText,
  Paperclip,
  Pencil,
  Trash2,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import { PAYMENT_METHOD_LABELS, type TransportMode } from "@/lib/constants";
import { formatDisplayDate } from "@/lib/dates";
import { formatFileSize } from "@/lib/file-rules";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";
import { initials } from "@/components/shared/app-shell/user-avatar";
import type { FamilyMember } from "@/features/project/data/sample-project";
import type { ExpenseDetails as Expense } from "@/features/expenses/types";
import {
  PAYMENT_METHOD_ICON,
  expenseIcon,
  formatQuantity,
} from "@/features/expenses/lib/expense-icon";

export const TRANSPORT_LABELS: Record<TransportMode, string> = {
  included: "Included in price",
  separate: "Charged separately",
  none: "No transport charge",
};

const weekdayFormat = new Intl.DateTimeFormat("en-IN", { weekday: "long", timeZone: "UTC" });

/** "2026-11-18" → "Wednesday" (the date has no time, so no time zone shift). */
export function weekdayOf(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return weekdayFormat.format(new Date(Date.UTC(y, m - 1, d)));
}

const tileClass = "rounded-[1.25rem] bg-surface-container-low p-4 sm:p-5";
const tileLabel =
  "flex items-center gap-1.5 text-label-caps tracking-wider text-on-surface-variant uppercase";

export type ExpenseDetailsProps = {
  expense: Expense;
  familyMembers: FamilyMember[];
  /** Panel: the body scrolls inside a fixed-height panel. Page: normal page flow. */
  variant: "panel" | "page";
  titleId: string;
  onClose: () => void;
  /** Called after the user confirms Delete. */
  onDeleted: () => void;
};

function Person({
  label,
  person,
  relation,
}: {
  label: string;
  person: { name: string } | null;
  relation?: string;
}) {
  return (
    <div className={cn(tileClass, "flex items-center gap-3")}>
      <span
        aria-hidden="true"
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-full text-body-sm font-semibold",
          person ? "bg-tertiary-fixed text-on-tertiary-fixed" : "bg-surface-container text-outline",
        )}
      >
        {person ? initials(person.name) : "—"}
      </span>
      <div className="min-w-0">
        <span className={tileLabel}>{label}</span>
        <p className="truncate text-title-md font-medium text-on-surface">
          {person ? person.name : "Not added"}
        </p>
        {person && relation && <p className="text-body-sm text-on-surface-variant">{relation}</p>}
      </div>
    </div>
  );
}

function DeleteConfirm({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  const titleId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => cancelRef.current?.focus(), []);

  return (
    <div className="absolute inset-0 z-10 flex items-end justify-center bg-inverse-surface/30 p-4 sm:items-center">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            onCancel();
          }
        }}
        className="w-full max-w-sm rounded-[1.5rem] bg-surface-container-lowest p-6 shadow-2xl"
      >
        <h2 id={titleId} className="font-headline text-headline-sm text-primary">
          Delete this expense?
        </h2>
        <p className="mt-2 text-body-md text-on-surface-variant">
          It moves to Recently Deleted and is removed from your totals. You can restore it from
          there.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="rounded-full px-5 py-2.5 text-body-md text-on-surface hover:bg-surface-container"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-full bg-error px-5 py-2.5 text-body-md font-medium text-on-error hover:opacity-90"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Expense Details — one quick expense or material purchase (API Design §8, GET /api/expenses/:id).
 * Design: Stitch "Expense Details | MakeMyHome". Edit, Repeat and Delete per User Guide.
 */
export function ExpenseDetails({
  expense,
  familyMembers,
  variant,
  titleId,
  onClose,
  onDeleted,
}: ExpenseDetailsProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { icon: CategoryIcon } = expenseIcon({ type: "quick", category: expense.category });
  const MethodIcon = PAYMENT_METHOD_ICON[expense.paymentMethod];
  const relationOf = (id: string) => familyMembers.find((m) => m.id === id)?.relation;
  const material = expense.type === "material" ? expense.material : null;

  const confirmDelete = () => {
    // Backend phase: DELETE /api/expenses/:id, then refresh the list and dashboard.
    setConfirmingDelete(false);
    onDeleted();
  };

  return (
    <div className={cn("relative flex flex-col", variant === "panel" && "min-h-0 flex-1")}>
      <div className="flex items-center justify-between gap-3 border-b border-surface-container px-5 py-4 sm:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-fixed/50 px-3 py-1 text-label-caps tracking-wider text-on-primary-fixed-variant uppercase">
          <span className="size-1.5 rounded-full bg-primary" />
          {material ? "Material Purchase" : "Expense Details"}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-container text-on-surface hover:bg-surface-container-high"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div
        className={cn(
          "space-y-4 px-5 py-5 sm:px-8 sm:py-6",
          variant === "panel" && "scrollbar-none min-h-0 flex-1 overflow-y-auto",
        )}
      >
        <section className="relative overflow-hidden rounded-[2rem] bg-surface-container-low p-6 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -bottom-24 size-64 rounded-full border-[28px] border-surface-container"
          />
          <div className="relative flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-body-sm text-on-primary">
              <CategoryIcon className="size-4" aria-hidden="true" />
              {expense.category}
            </span>
            {material && (
              <span className="rounded-full bg-tertiary-fixed px-3 py-1.5 text-label-caps tracking-wider text-on-tertiary-fixed-variant uppercase">
                Material
              </span>
            )}
          </div>
          <h1
            id={titleId}
            className="relative mt-4 font-headline text-headline-md leading-tight text-primary sm:text-headline-lg"
          >
            {expense.title}
          </h1>
          <p className="relative mt-3 font-headline text-[40px] leading-none tracking-tight text-primary sm:text-display-lg">
            {formatINR(expense.amountPaise)}
          </p>
          {material && (
            <p className="relative mt-3 text-body-md text-on-surface-variant">
              {formatQuantity(material.quantity)} {material.unit}
              {material.brand && ` · ${material.brand}`}
            </p>
          )}
        </section>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className={tileClass}>
            <span className={tileLabel}>
              <CalendarDays className="size-4" aria-hidden="true" />
              Date
            </span>
            <p className="mt-1.5 text-body-lg font-medium text-on-surface">
              {formatDisplayDate(`${expense.date}T12:00:00+05:30`)}
            </p>
            <p className="text-body-sm text-on-surface-variant">{weekdayOf(expense.date)}</p>
          </div>
          <div className={tileClass}>
            <span className={tileLabel}>
              <Wallet className="size-4" aria-hidden="true" />
              Payment method
            </span>
            <p className="mt-1.5 flex items-center gap-2 text-body-lg font-medium text-on-surface">
              <span className="flex size-8 items-center justify-center rounded-full bg-secondary-fixed text-on-secondary-fixed">
                <MethodIcon className="size-4" aria-hidden="true" />
              </span>
              {PAYMENT_METHOD_LABELS[expense.paymentMethod]}
            </p>
          </div>
          <Person label="Paid by" person={expense.paidBy} relation={relationOf(expense.paidBy.id)} />
          <Person
            label="Requested by"
            person={expense.requestedBy}
            relation={expense.requestedBy ? relationOf(expense.requestedBy.id) : undefined}
          />
        </div>

        {material && (
          <section aria-labelledby={`${titleId}-material`} className={tileClass}>
            <h2 id={`${titleId}-material`} className={tileLabel}>
              <Truck className="size-4" aria-hidden="true" />
              Material &amp; transport
            </h2>
            <dl className="mt-3 divide-y divide-surface-container text-body-md">
              {[
                ["Material", material.name],
                ["Quantity", `${formatQuantity(material.quantity)} ${material.unit}`],
                ["Brand / company", material.brand || "—"],
                ["Material amount", formatINR(material.materialAmountPaise)],
                ["Transport", TRANSPORT_LABELS[material.transportMode]],
                ...(material.transportMode === "separate"
                  ? [["Transport amount", formatINR(material.transportAmountPaise)]]
                  : []),
                ["Total", formatINR(expense.amountPaise)],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2">
                  <dt className="text-on-surface-variant">{label}</dt>
                  <dd className={cn("text-right text-on-surface", label === "Total" && "font-semibold")}>
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {expense.description && (
          <section aria-labelledby={`${titleId}-description`} className={tileClass}>
            <h2 id={`${titleId}-description`} className={tileLabel}>
              <NotebookText className="size-4" aria-hidden="true" />
              {material ? "Note" : "Description"}
            </h2>
            <p className="mt-2 text-body-lg whitespace-pre-line text-on-surface">
              {expense.description}
            </p>
          </section>
        )}

        <section aria-labelledby={`${titleId}-files`} className={tileClass}>
          <h2 id={`${titleId}-files`} className={tileLabel}>
            <Paperclip className="size-4" aria-hidden="true" />
            Bill / receipt
          </h2>
          {expense.files.length === 0 ? (
            <p className="mt-2 text-body-sm text-on-surface-variant">No bill or receipt attached.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {expense.files.map((file) => {
                const FileIcon = file.mimeType === "application/pdf" ? FileText : ImageIcon;
                return (
                  <li key={file.id}>
                    <a
                      href={file.viewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-[1rem] bg-surface-container-lowest p-3 transition-colors hover:bg-surface-container"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary-fixed text-on-secondary-fixed">
                        <FileIcon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body-md text-on-surface">{file.fileName}</span>
                        <span className="block text-xs text-on-surface-variant">
                          {formatFileSize(file.sizeBytes)}
                        </span>
                      </span>
                      <span className="text-body-sm font-medium text-primary">View</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <div
        className={cn(
          "border-t border-surface-container bg-surface-container-lowest px-5 pt-4 pb-3 sm:px-8",
          variant === "page" && "sticky bottom-16 z-20 rounded-b-[2rem] lg:bottom-0",
        )}
      >
        <div className="flex items-center gap-3">
          {!material && (
            <>
              <Link
                href={`/expenses/${expense.id}/edit`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-body-md font-medium text-on-primary shadow-md transition-colors hover:bg-primary-container"
              >
                <Pencil className="size-[18px]" aria-hidden="true" />
                Edit
              </Link>
              <Link
                href={`/expenses/new?repeat=${expense.id}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-surface-container px-5 py-3 text-body-md font-medium text-on-surface transition-colors hover:bg-surface-container-high"
              >
                <Copy className="size-[18px]" aria-hidden="true" />
                Repeat
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            aria-label="Delete expense"
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-full bg-error-container text-on-error-container transition-colors hover:opacity-90",
              material ? "flex-1 px-5 py-3 text-body-md font-medium" : "size-12 shrink-0",
            )}
          >
            <Trash2 className="size-5" aria-hidden="true" />
            {material && "Delete"}
          </button>
        </div>
        <p className="mt-2 text-center text-xs text-on-surface-variant">
          Deleted records can be restored from Recently Deleted.
        </p>
      </div>

      {confirmingDelete && (
        <DeleteConfirm onCancel={() => setConfirmingDelete(false)} onConfirm={confirmDelete} />
      )}
    </div>
  );
}
