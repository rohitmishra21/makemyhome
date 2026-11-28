"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check, FileText, Image as ImageIcon, Info, Plus, Trash2, Truck, Upload, X } from "lucide-react";
import { PAYMENT_METHODS, PAYMENT_METHOD_LABELS, TEXT_LIMITS, UNITS } from "@/lib/constants";
import { ACCEPT_UPLOADS, checkUploadFile, formatFileSize } from "@/lib/file-rules";
import { readLastUsed, writeLastUsed } from "@/lib/last-used";
import { formatINR } from "@/lib/money";
import { useToday } from "@/lib/use-today";
import { cn } from "@/lib/utils";
import { initials } from "@/components/shared/app-shell/user-avatar";
import { PAYMENT_METHOD_ICON } from "@/features/expenses/lib/expense-icon";
import { TRANSPORT_LABELS } from "@/features/expenses/components/expense-details";
import {
  EMPTY_MATERIAL_PURCHASE,
  materialPurchaseSchema,
  purchaseTotalPaise,
  toMaterialPurchasePayload,
  type MaterialPurchaseFormValues,
} from "@/features/materials/schemas/material-purchase.schema";
import type { MaterialOption, MaterialPurchaseOptions } from "@/features/materials/data/material-purchase-options";

/** Remembered on this phone (PRD §13): how it was paid and who paid. */
const REMEMBERED = ["paymentMethod", "paidByMemberId"] as const;
const LAST_USED_KEY = "material";

const labelClass = "mb-2 block text-title-md font-medium text-on-surface";
const inputClass =
  "w-full rounded-full bg-surface-container-low px-5 text-base text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 focus:outline-none aria-invalid:ring-2 aria-invalid:ring-error/40 sm:text-body-md";

const TRANSPORT_HELP: Record<string, string> = {
  included: "The supplier's price already covers delivery.",
  separate: "Enter the transport amount; it is added to the total.",
  none: "You collected it yourself, or delivery was free.",
};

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

function Optional() {
  return <span className="font-normal text-on-surface-variant"> (optional)</span>;
}

export type MaterialPurchaseFormProps = {
  options: MaterialPurchaseOptions;
  mode?: "add" | "edit";
  /** Edit: the purchase. Repeat: a copy without the date. */
  prefill?: Partial<MaterialPurchaseFormValues>;
  variant: "panel" | "page";
  titleId: string;
  onClose: () => void;
};

/**
 * Detailed Material Purchase Entry — PRD §6 B, User Guide: Add a material purchase.
 * Design: Stitch "Add Material Purchase | MakeMyHome". Also edits and repeats purchases.
 */
export function MaterialPurchaseForm({ options, mode = "add", prefill, variant, titleId, onClose }: MaterialPurchaseFormProps) {
  const id = useId();
  const today = useToday() ?? "";
  const [extraMaterials, setExtraMaterials] = useState<MaterialOption[]>([]);
  const [newMaterial, setNewMaterial] = useState<{ name: string; unit: string; error: string | null } | null>(null);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [receiptError, setReceiptError] = useState<string | null>(null);

  // A repeated/edited purchase may use a material that is not in the list any more.
  const listed = [...options.materials, ...extraMaterials];
  const materials =
    prefill?.materialName && !listed.some((m) => m.name === prefill.materialName)
      ? [...listed, { name: prefill.materialName, defaultUnit: prefill.unit ?? "" }]
      : listed;

  const schema = useMemo(() => materialPurchaseSchema(today), [today]);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MaterialPurchaseFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { ...EMPTY_MATERIAL_PURCHASE, category: options.defaultCategory, ...prefill },
  });

  /** A fresh entry: today, Construction, last-used payment — then the prefill. */
  const startingValues = useCallback((): MaterialPurchaseFormValues => {
    const last = readLastUsed(LAST_USED_KEY);
    const valid = (field: (typeof REMEMBERED)[number], ok: (v: string) => boolean) =>
      last[field] && ok(last[field]) ? last[field] : "";
    return {
      ...EMPTY_MATERIAL_PURCHASE,
      date: today,
      category: options.defaultCategory,
      paymentMethod: valid("paymentMethod", (v) => (PAYMENT_METHODS as readonly string[]).includes(v)),
      paidByMemberId: valid("paidByMemberId", (v) => options.familyMembers.some((m) => m.id === v)),
      ...prefill,
    };
  }, [today, options.defaultCategory, options.familyMembers, prefill]);

  // Browser-only defaults (today, remembered choices), filled into fields still empty.
  useEffect(() => {
    const start = startingValues();
    for (const field of ["date", ...REMEMBERED] as const) {
      if (start[field] && !getValues(field)) setValue(field, start[field]);
    }
  }, [startingValues, getValues, setValue]);

  const [materialName, transportMode, materialAmount, transportAmount] = useWatch({
    control,
    name: ["materialName", "transportMode", "materialAmount", "transportAmount"],
  });
  const total = purchaseTotalPaise({ materialAmount, transportMode, transportAmount });

  const chooseMaterial = (m: MaterialOption) => {
    setValue("materialName", m.name, { shouldValidate: true });
    // User Guide: "The usual unit is filled in for you … change it if needed."
    setValue("unit", m.defaultUnit, { shouldValidate: true });
  };

  const addMaterial = () => {
    if (!newMaterial) return;
    const name = newMaterial.name.trim();
    const fail = (error: string) => setNewMaterial({ ...newMaterial, error });
    if (!name) return fail("Enter the material name");
    if (name.length > TEXT_LIMITS.name) return fail("Name is too long");
    if (!newMaterial.unit) return fail("Choose its usual unit");
    const existing = materials.find((m) => m.name.toLowerCase() === name.toLowerCase());
    // Backend phase: saved to the project's custom materials (PATCH /api/project).
    const material = existing ?? { name, defaultUnit: newMaterial.unit };
    if (!existing) setExtraMaterials((list) => [...list, material]);
    chooseMaterial(material);
    setNewMaterial(null);
  };

  const discardAndClose = () => {
    reset(startingValues());
    setReceipt(null);
    setReceiptError(null);
    setNewMaterial(null);
    onClose();
  };

  const onSubmit = handleSubmit(async (values) => {
    if (mode === "add") {
      writeLastUsed(LAST_USED_KEY, Object.fromEntries(REMEMBERED.map((f) => [f, values[f]])));
    }
    // Backend phase: upload the bill (POST /api/files/upload-url), then POST /api/expenses
    // (add / repeat) or PATCH /api/expenses/:id (edit); the server works out the total.
    void toMaterialPurchasePayload(values);
    discardAndClose();
  });

  const err = (field: keyof MaterialPurchaseFormValues) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${id}-${field}-error` : undefined,
  });

  return (
    <form onSubmit={onSubmit} noValidate className={cn("flex flex-col", variant === "panel" && "min-h-0 flex-1")}>
      <div className="flex items-start justify-between gap-3 border-b border-surface-container px-5 pt-5 pb-4 sm:px-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-fixed/60 px-3 py-1 text-label-caps tracking-wider text-on-secondary-fixed uppercase">
            <span className="size-1.5 rounded-full bg-secondary" />
            {mode === "edit" ? "Change purchase" : "New purchase"}
          </span>
          <h1 id={titleId} className="mt-2 font-headline text-headline-md text-primary">
            {mode === "edit" ? "Edit Material Purchase" : "Add Material Purchase"}
          </h1>
        </div>
        <button
          type="button"
          onClick={discardAndClose}
          aria-label="Close"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-container text-on-surface hover:bg-surface-container-high"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className={cn("space-y-6 px-5 py-5 sm:px-8", variant === "panel" && "scrollbar-none min-h-0 flex-1 overflow-y-auto")}>
        <p className="flex items-start justify-between gap-3 text-body-sm text-on-surface-variant">
          <span>{mode === "edit" ? "Change what you need and save." : "Your last payment choices are remembered on this phone."}</span>
          <span className="shrink-0 whitespace-nowrap">
            <span className="text-error">*</span> Required
          </span>
        </p>

        <fieldset>
          <legend className={labelClass}>
            Material
            <Required />
          </legend>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Material">
            {materials.map((m) => {
              const selected = materialName === m.name;
              return (
                <button
                  key={m.name}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => chooseMaterial(m)}
                  className={cn(
                    "inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-body-sm transition-colors focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none",
                    selected ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface hover:bg-surface-container-high",
                  )}
                >
                  {selected && <Check className="size-4" aria-hidden="true" />}
                  {m.name}
                </button>
              );
            })}
            {newMaterial === null && (
              <button
                type="button"
                onClick={() => setNewMaterial({ name: "", unit: "", error: null })}
                className="inline-flex h-10 items-center gap-1 rounded-full border border-dashed border-outline-variant px-4 text-body-sm text-on-surface-variant hover:border-primary hover:text-primary"
              >
                <Plus className="size-4" aria-hidden="true" />
                Add material
              </button>
            )}
          </div>
          {newMaterial && (
            <div className="mt-3 rounded-[1.25rem] bg-surface-container-low p-4">
              <p className="mb-3 text-body-sm text-on-surface-variant">A new material and its usual unit, chosen once.</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]">
                <input
                  autoFocus
                  aria-label="New material name"
                  placeholder="e.g. White Cement"
                  value={newMaterial.name}
                  onChange={(e) => setNewMaterial({ ...newMaterial, name: e.target.value, error: null })}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addMaterial();
                    }
                  }}
                  className={cn(inputClass, "h-11 bg-surface-container-lowest")}
                />
                <select
                  aria-label="Usual unit"
                  value={newMaterial.unit}
                  onChange={(e) => setNewMaterial({ ...newMaterial, unit: e.target.value, error: null })}
                  className={cn(inputClass, "h-11 appearance-none bg-surface-container-lowest")}
                >
                  <option value="">Usual unit</option>
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <FieldError id={`${id}-new-material-error`} message={newMaterial.error ?? undefined} />
              <div className="mt-3 flex justify-end gap-2">
                <button type="button" onClick={() => setNewMaterial(null)} className="h-10 rounded-full px-4 text-body-sm text-on-surface hover:bg-surface-container">
                  Cancel
                </button>
                <button type="button" onClick={addMaterial} className="h-10 rounded-full bg-primary px-4 text-body-sm font-medium text-on-primary">
                  Add material
                </button>
              </div>
            </div>
          )}
          <FieldError id={`${id}-materialName-error`} message={errors.materialName?.message} />
        </fieldset>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-date`} className={labelClass}>
              Purchase date
              <Required />
            </label>
            <input id={`${id}-date`} type="date" max={today || undefined} className={cn(inputClass, "h-12")} {...err("date")} {...register("date")} />
            <FieldError id={`${id}-date-error`} message={errors.date?.message} />
          </div>
          <div>
            <label htmlFor={`${id}-brand`} className={labelClass}>
              Brand / company
              <Optional />
            </label>
            <input id={`${id}-brand`} placeholder="e.g. UltraTech" className={cn(inputClass, "h-12")} {...err("brand")} {...register("brand")} />
            <FieldError id={`${id}-brand-error`} message={errors.brand?.message} />
          </div>
        </div>

        <div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor={`${id}-quantity`} className={labelClass}>
                Quantity
                <Required />
              </label>
              <input id={`${id}-quantity`} inputMode="decimal" placeholder="10" className={cn(inputClass, "h-12")} {...err("quantity")} {...register("quantity")} />
            </div>
            <div>
              <label htmlFor={`${id}-unit`} className={labelClass}>
                Unit
                <Required />
              </label>
              <select id={`${id}-unit`} className={cn(inputClass, "h-12 appearance-none")} {...err("unit")} {...register("unit")}>
                <option value="">Choose</option>
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <FieldError id={`${id}-quantity-error`} message={errors.quantity?.message} />
          <FieldError id={`${id}-unit-error`} message={errors.unit?.message} />
          <p className="mt-1.5 flex items-center gap-1.5 text-body-sm text-on-surface-variant">
            <Info className="size-4 shrink-0" aria-hidden="true" />
            The usual unit is filled in for you. Change it if needed.
          </p>
        </div>

        <div>
          <label htmlFor={`${id}-materialAmount`} className={labelClass}>
            Material amount (₹)
            <Required />
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 font-headline text-headline-sm text-on-surface">₹</span>
            <input
              id={`${id}-materialAmount`}
              inputMode="decimal"
              placeholder="0"
              className={cn(inputClass, "h-14 pl-10 font-headline text-headline-sm sm:text-headline-sm")}
              {...err("materialAmount")}
              {...register("materialAmount")}
            />
          </div>
          <FieldError id={`${id}-materialAmount-error`} message={errors.materialAmount?.message} />
        </div>

        <fieldset>
          <legend className={labelClass}>
            Transportation
            <Required />
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(["included", "separate", "none"] as const).map((option) => (
              <label key={option} className="relative">
                <input type="radio" value={option} className="peer sr-only" {...register("transportMode")} />
                <span className="flex h-full cursor-pointer flex-col gap-1 rounded-[1.25rem] border-2 border-transparent bg-surface-container-low p-4 transition-colors peer-checked:border-primary peer-checked:bg-primary-fixed/30 peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 hover:bg-surface-container">
                  <span className="flex items-center gap-2 text-body-md font-medium text-on-surface">
                    <Truck className="size-4 text-primary" aria-hidden="true" />
                    {TRANSPORT_LABELS[option]}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">{TRANSPORT_HELP[option]}</span>
                </span>
              </label>
            ))}
          </div>
          <FieldError id={`${id}-transportMode-error`} message={errors.transportMode?.message} />
        </fieldset>

        {transportMode === "separate" && (
          <div>
            <label htmlFor={`${id}-transportAmount`} className={labelClass}>
              Transportation amount (₹)
              <Required />
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-body-lg text-on-surface">₹</span>
              <input
                id={`${id}-transportAmount`}
                inputMode="decimal"
                placeholder="0"
                className={cn(inputClass, "h-12 pl-10")}
                {...err("transportAmount")}
                {...register("transportAmount")}
              />
            </div>
            <FieldError id={`${id}-transportAmount-error`} message={errors.transportAmount?.message} />
          </div>
        )}

        <div className="flex items-center justify-between gap-3 rounded-[1.5rem] bg-primary px-5 py-4 text-on-primary" aria-live="polite">
          <span>
            <span className="block text-label-caps tracking-wider uppercase opacity-80">Total</span>
            <span className="text-body-sm opacity-80">
              {transportMode === "separate" ? "Material + transport" : "Material amount"}
            </span>
          </span>
          <span className="font-headline text-headline-md">{formatINR(total)}</span>
        </div>

        <div>
          <label htmlFor={`${id}-category`} className={labelClass}>
            Category
            <Required />
          </label>
          <select id={`${id}-category`} className={cn(inputClass, "h-12 appearance-none")} {...err("category")} {...register("category")}>
            {options.categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <FieldError id={`${id}-category-error`} message={errors.category?.message} />
        </div>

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
            {options.familyMembers.map((m) => (
              <label key={m.id} className="relative">
                <input type="radio" value={m.id} className="peer sr-only" {...register("paidByMemberId")} />
                <span className="flex cursor-pointer items-center gap-2.5 rounded-full border-2 border-transparent bg-surface-container px-3 py-2 transition-colors peer-checked:border-primary peer-checked:bg-primary-fixed/40 peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 hover:bg-surface-container-high">
                  <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-[12px] font-semibold text-on-primary">
                    {initials(m.name)}
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-body-md font-semibold text-on-surface">{m.name.split(" ")[0]}</span>
                    <span className="block text-label-caps tracking-wider text-on-surface-variant uppercase">{m.relation}</span>
                  </span>
                </span>
              </label>
            ))}
          </div>
          <FieldError id={`${id}-paidByMemberId-error`} message={errors.paidByMemberId?.message} />
        </fieldset>

        <div>
          <label htmlFor={`${id}-requested`} className={labelClass}>
            Requested by
            <Optional />
          </label>
          <select id={`${id}-requested`} className={cn(inputClass, "h-12 appearance-none")} {...register("requestedByMemberId")}>
            <option value="">Not specified</option>
            {options.familyMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.relation})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${id}-description`} className={labelClass}>
            Description / purpose
            <Optional />
          </label>
          <textarea
            id={`${id}-description`}
            rows={2}
            placeholder="e.g. For roof slab"
            className={cn(inputClass, "rounded-[1.25rem] py-3")}
            {...err("description")}
            {...register("description")}
          />
          <FieldError id={`${id}-description-error`} message={errors.description?.message} />
        </div>

        <div>
          <span className={labelClass}>
            Bill / receipt photo
            <Optional />
          </span>
          {receipt ? (
            <div className="flex items-center gap-3 rounded-[1.25rem] bg-surface-container-low p-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary-fixed text-on-secondary-fixed">
                {receipt.type === "application/pdf" ? <FileText className="size-5" aria-hidden="true" /> : <ImageIcon className="size-5" aria-hidden="true" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-md text-on-surface">{receipt.name}</span>
                <span className="block text-xs text-on-surface-variant">{formatFileSize(receipt.size)}</span>
              </span>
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
                aria-label="Bill or receipt photo"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const error = checkUploadFile(file);
                    setReceiptError(error);
                    setReceipt(error ? null : file);
                  }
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
        <button type="button" onClick={discardAndClose} className="h-12 rounded-full px-5 text-body-md text-on-surface hover:bg-surface-container">
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-body-md font-medium text-on-primary shadow-md hover:bg-primary-container disabled:opacity-70"
        >
          {mode === "edit" ? "Save Changes" : "Save Purchase"}
          <ArrowRight className="size-[18px]" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
