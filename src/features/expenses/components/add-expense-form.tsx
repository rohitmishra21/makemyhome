"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  FileText,
  Image as ImageIcon,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { PAYMENT_METHODS, PAYMENT_METHOD_LABELS, TEXT_LIMITS } from "@/lib/constants";
import { ACCEPT_UPLOADS, checkUploadFile, formatFileSize } from "@/lib/file-rules";
import { readLastUsed, writeLastUsed } from "@/lib/last-used";
import { useToday } from "@/lib/use-today";
import { cn } from "@/lib/utils";
import { initials } from "@/components/shared/app-shell/user-avatar";
import {
  EMPTY_QUICK_EXPENSE,
  quickExpenseFormSchema,
  toCreateExpensePayload,
  type QuickExpenseFormValues,
} from "@/features/expenses/schemas/quick-expense.schema";
import type { FamilyMember } from "@/features/project/data/sample-project";
import { PAYMENT_METHOD_ICON } from "@/features/expenses/lib/expense-icon";

/** Fields whose last value is remembered on this phone (PRD §13). */
const REMEMBERED = ["category", "paymentMethod", "paidByMemberId"] as const;

const labelClass = "mb-2 block text-title-md font-medium text-on-surface";
const inputClass =
  "w-full rounded-full bg-surface-container-low px-5 text-base text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 focus:outline-none aria-invalid:ring-2 aria-invalid:ring-error/40 sm:text-body-md";
const chipClass =
  "cursor-pointer rounded-full bg-surface-container px-4 py-2 text-body-sm text-on-surface transition-colors peer-checked:bg-primary peer-checked:text-on-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 hover:bg-surface-container-high";

function Required() {
  return (
    <span className="text-error" aria-hidden="true">
      {" "}
      *
    </span>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="mt-1.5 text-body-sm text-error">
      {message}
    </p>
  ) : null;
}

export type AddExpenseFormProps = {
  categories: string[];
  familyMembers: FamilyMember[];
  /** Close the form (panel: go back to the list; page: open the list). */
  onClose: () => void;
  /** Panel: the body scrolls inside a fixed-height panel. Page: normal page flow. */
  variant: "panel" | "page";
  /** id for the heading, so the surrounding dialog/section can be labelled by it. */
  titleId: string;
  /** "edit" changes an existing expense; "add" (default) records a new one. */
  mode?: "add" | "edit";
  /** Values to start from: the expense being edited, or the one being repeated. */
  prefill?: Partial<QuickExpenseFormValues>;
};

function FormHeader({
  titleId,
  onClose,
  mode,
}: {
  titleId: string;
  onClose: () => void;
  mode: "add" | "edit";
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-surface-container px-5 pt-5 pb-4 sm:px-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-fixed/50 px-3 py-1 text-label-caps tracking-wider text-on-primary-fixed-variant uppercase">
          <span className="size-1.5 rounded-full bg-primary" />
          {mode === "edit" ? "Change Expense" : "New Expense"}
        </span>
        <h1 id={titleId} className="mt-2 font-headline text-headline-md text-primary">
          {mode === "edit" ? "Edit Expense" : "Add Expense"}
        </h1>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-container text-on-surface hover:bg-surface-container-high"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Quick Expense Entry — PRD §6 A. Design: Stitch "Add Expense | MakeMyHome".
 * Save, Cancel and × start the next entry fresh (only remembered choices kept); Escape or
 * the browser Back button keep a half-filled form, like a draft.
 * Also used to edit an expense and to repeat one (User Guide: Time-savers).
 */
export function AddExpenseForm({
  categories,
  familyMembers,
  onClose,
  variant,
  titleId,
  mode = "add",
  prefill,
}: AddExpenseFormProps) {
  const id = useId();
  const today = useToday();
  const [extraCategories, setExtraCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState<string | null>(null);
  const [newCategoryError, setNewCategoryError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [receiptError, setReceiptError] = useState<string | null>(null);

  // An edited/repeated expense may use a category that is no longer offered — keep it selectable.
  const savedCategory =
    prefill?.category && !categories.includes(prefill.category) ? [prefill.category] : [];
  const allCategories = [...categories, ...savedCategory, ...extraCategories];

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<QuickExpenseFormValues>({
    resolver: zodResolver(quickExpenseFormSchema),
    defaultValues: { ...EMPTY_QUICK_EXPENSE, ...prefill },
  });

  /**
   * A fresh entry: today's date + the last-used selections that are still valid, then
   * the prefill (edit: every field; repeat: everything except the date).
   */
  const startingValues = useCallback((): QuickExpenseFormValues => {
    const last = readLastUsed("expense");
    const pick = (field: (typeof REMEMBERED)[number], isValid: (v: string) => boolean) => {
      const value = last[field];
      return value && isValid(value) ? value : "";
    };
    return {
      ...EMPTY_QUICK_EXPENSE,
      date: today ?? "",
      category: pick("category", (v) => categories.includes(v)),
      paymentMethod: pick("paymentMethod", (v) => (PAYMENT_METHODS as readonly string[]).includes(v)),
      paidByMemberId: pick("paidByMemberId", (v) => familyMembers.some((m) => m.id === v)),
      ...prefill,
    };
  }, [today, categories, familyMembers, prefill]);

  // Browser-only defaults, filled into fields that are still empty.
  useEffect(() => {
    const start = startingValues();
    for (const field of ["date", ...REMEMBERED] as const) {
      if (start[field] && !getValues(field)) setValue(field, start[field]);
    }
  }, [startingValues, getValues, setValue]);

  const discardAndClose = () => {
    reset(startingValues());
    setReceipt(null);
    setReceiptError(null);
    setNewCategory(null);
    setNewCategoryError(null);
    onClose();
  };

  const addCategory = () => {
    const name = (newCategory ?? "").trim();
    if (!name) return setNewCategoryError("Enter a category name");
    if (name.length > TEXT_LIMITS.name) return setNewCategoryError("Name is too long");
    const existing = allCategories.find((c) => c.toLowerCase() === name.toLowerCase());
    // Backend phase: saved to the project's custom categories (PATCH /api/project).
    if (!existing) setExtraCategories((list) => [...list, name]);
    setValue("category", existing ?? name, { shouldValidate: true });
    setNewCategory(null);
    setNewCategoryError(null);
  };

  const onReceiptChange = (file: File | undefined) => {
    if (!file) return;
    const error = checkUploadFile(file);
    setReceiptError(error);
    setReceipt(error ? null : file);
  };

  const onSubmit = handleSubmit(async (values) => {
    if (mode === "add") {
      writeLastUsed("expense", Object.fromEntries(REMEMBERED.map((f) => [f, values[f]])));
    }
    // Backend phase: upload the receipt to R2 (POST /api/files/upload-url), then
    // POST /api/expenses (add) or PATCH /api/expenses/:id (edit) and refresh the list.
    void toCreateExpensePayload(values);
    discardAndClose();
  });

  const err = (field: keyof QuickExpenseFormValues) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${id}-${field}-error` : undefined,
  });

  return (
    <form onSubmit={onSubmit} noValidate className={cn("flex flex-col", variant === "panel" && "min-h-0 flex-1")}>
      <FormHeader titleId={titleId} onClose={discardAndClose} mode={mode} />
      <div
        className={cn(
          "space-y-5 px-5 py-5 sm:px-8",
          variant === "panel" && "scrollbar-none min-h-0 flex-1 overflow-y-auto",
        )}
      >
        <p className="flex items-start justify-between gap-3 text-body-sm text-on-surface-variant">
          <span>
            {mode === "edit"
              ? "Change what you need and save."
              : "Your last choices are remembered on this phone."}
          </span>
          <span className="shrink-0 whitespace-nowrap">
            <span className="text-error">*</span> Required
          </span>
        </p>

        <div>
          <label htmlFor={`${id}-title`} className={labelClass}>
            Expense title
            <Required />
          </label>
          <input
            id={`${id}-title`}
            autoFocus
            placeholder="e.g. Gate installation"
            className={cn(inputClass, "h-12")}
            {...err("title")}
            {...register("title")}
          />
          <FieldError id={`${id}-title-error`} message={errors.title?.message} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
          <div className="sm:col-span-3">
            <label htmlFor={`${id}-amount`} className={labelClass}>
              Amount (₹)
              <Required />
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 font-headline text-headline-sm text-on-surface">
                ₹
              </span>
              <input
                id={`${id}-amount`}
                inputMode="decimal"
                placeholder="0"
                className={cn(inputClass, "h-14 pl-10 font-headline text-headline-sm sm:text-headline-sm")}
                {...err("amount")}
                {...register("amount")}
              />
            </div>
            <FieldError id={`${id}-amount-error`} message={errors.amount?.message} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={`${id}-date`} className={labelClass}>
              Date
              <Required />
            </label>
            <input
              id={`${id}-date`}
              type="date"
              max={today ?? undefined}
              className={cn(inputClass, "h-14")}
              {...err("date")}
              {...register("date")}
            />
            <FieldError id={`${id}-date-error`} message={errors.date?.message} />
          </div>
        </div>

        <fieldset>
          <legend className={labelClass}>
            Category
            <Required />
          </legend>
          <div className="flex flex-wrap gap-2">
            {allCategories.map((c) => (
              <label key={c} className="relative">
                <input type="radio" value={c} className="peer sr-only" {...register("category")} />
                <span className={cn(chipClass, "inline-block")}>{c}</span>
              </label>
            ))}
            {newCategory === null ? (
              <button
                type="button"
                onClick={() => setNewCategory("")}
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-outline-variant px-4 py-2 text-body-sm text-on-surface-variant hover:border-primary hover:text-primary"
              >
                <Plus className="size-4" aria-hidden="true" />
                New
              </button>
            ) : (
              <span className="flex items-center gap-2">
                <input
                  aria-label="New category name"
                  autoFocus
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCategory();
                    }
                    if (e.key === "Escape") setNewCategory(null);
                  }}
                  placeholder="e.g. Borewell"
                  className={cn(inputClass, "h-9 w-40 px-4 text-body-sm")}
                />
                <button
                  type="button"
                  onClick={addCategory}
                  className="rounded-full bg-primary px-3 py-1.5 text-body-sm text-on-primary"
                >
                  Add
                </button>
              </span>
            )}
          </div>
          <FieldError id={`${id}-new-category-error`} message={newCategoryError ?? undefined} />
          <FieldError id={`${id}-category-error`} message={errors.category?.message} />
        </fieldset>

        <fieldset>
          <legend className={labelClass}>
            Payment method
            <Required />
          </legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {PAYMENT_METHODS.map((m) => {
              const Icon = PAYMENT_METHOD_ICON[m];
              return (
                <label key={m} className="relative">
                  <input type="radio" value={m} className="peer sr-only" {...register("paymentMethod")} />
                  <span className="flex h-full cursor-pointer flex-col items-center gap-1 rounded-[1.25rem] bg-surface-container px-2 py-3 text-center text-body-sm text-on-surface transition-colors peer-checked:bg-primary peer-checked:text-on-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 hover:bg-surface-container-high">
                    <Icon className="size-[18px]" aria-hidden="true" />
                    {PAYMENT_METHOD_LABELS[m]}
                  </span>
                </label>
              );
            })}
          </div>
          <FieldError id={`${id}-paymentMethod-error`} message={errors.paymentMethod?.message} />
        </fieldset>

        <fieldset>
          <legend className={labelClass}>
            Payment made by
            <Required />
          </legend>
          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
            {familyMembers.map((m) => (
              <label key={m.id} className="relative">
                <input type="radio" value={m.id} className="peer sr-only" {...register("paidByMemberId")} />
                <span className="flex cursor-pointer items-center gap-2.5 rounded-full border-2 border-transparent bg-surface-container px-3 py-2 transition-colors peer-checked:border-primary peer-checked:bg-primary-fixed/40 peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 hover:bg-surface-container-high">
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-[12px] font-semibold text-on-primary"
                  >
                    {initials(m.name)}
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-body-md font-semibold text-on-surface">
                      {m.name.split(" ")[0]}
                    </span>
                    <span className="block text-label-caps tracking-wider text-on-surface-variant uppercase">
                      {m.relation}
                    </span>
                  </span>
                </span>
              </label>
            ))}
          </div>
          <FieldError id={`${id}-paidByMemberId-error`} message={errors.paidByMemberId?.message} />
        </fieldset>

        <div>
          <label htmlFor={`${id}-requested`} className={labelClass}>
            Requested by <span className="font-normal text-on-surface-variant">(optional)</span>
          </label>
          <select id={`${id}-requested`} className={cn(inputClass, "h-12")} {...register("requestedByMemberId")}>
            <option value="">Not specified</option>
            {familyMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.relation})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${id}-description`} className={labelClass}>
            Description / reason
            <Required />
          </label>
          <textarea
            id={`${id}-description`}
            rows={3}
            placeholder="e.g. Main gate fitting with welding"
            className={cn(inputClass, "resize-none rounded-[1.5rem] py-3 leading-relaxed")}
            {...err("description")}
            {...register("description")}
          />
          <FieldError id={`${id}-description-error`} message={errors.description?.message} />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className={cn(labelClass, "mb-0")}>
              Receipt / bill photo <span className="font-normal text-on-surface-variant">(optional)</span>
            </span>
            {receipt && (
              <span className="text-label-caps tracking-wider text-on-surface-variant uppercase">1 file ready</span>
            )}
          </div>
          {receipt ? (
            <div className="flex items-center gap-3 rounded-[1.5rem] border-2 border-dashed border-outline-variant p-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-container text-primary">
                {receipt.type === "application/pdf" ? (
                  <FileText className="size-5" aria-hidden="true" />
                ) : (
                  <ImageIcon className="size-5" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-body-md text-on-surface">{receipt.name}</p>
                <p className="text-body-sm text-on-surface-variant">{formatFileSize(receipt.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                aria-label={`Remove ${receipt.name}`}
                className="flex size-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container hover:text-error"
              >
                <Trash2 className="size-5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer items-center gap-3 rounded-[1.5rem] border-2 border-dashed border-outline-variant p-4 text-on-surface-variant transition-colors focus-within:ring-2 focus-within:ring-primary/30 hover:border-primary hover:text-primary">
              <Upload className="size-5 shrink-0" aria-hidden="true" />
              <span className="text-body-sm">
                Add a photo or PDF of the bill
                <span className="block text-xs text-outline">Photos up to 10 MB, PDF up to 25 MB</span>
              </span>
              <input
                type="file"
                accept={ACCEPT_UPLOADS}
                className="sr-only"
                aria-label="Receipt or bill photo"
                onChange={(e) => {
                  onReceiptChange(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          )}
          <FieldError id={`${id}-receipt-error`} message={receiptError ?? undefined} />
        </div>
      </div>

      <div
        className={cn(
          "flex items-center justify-between gap-3 border-t border-surface-container bg-surface-container-low px-5 py-4 sm:px-8",
          variant === "page" && "sticky bottom-16 z-20 rounded-b-[2rem] lg:bottom-0",
        )}
      >
        <button
          type="button"
          onClick={discardAndClose}
          className="rounded-full px-5 py-3 text-body-md text-on-surface hover:bg-surface-container"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-body-md font-medium text-on-primary shadow-md transition-colors hover:bg-primary-container disabled:opacity-70"
        >
          {mode === "edit" ? "Save Changes" : "Save Expense"}
          <ArrowRight className="size-[18px]" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
