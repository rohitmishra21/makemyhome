"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Image from "next/image";
import { useFieldArray, useForm, useWatch, type Control, type FieldErrors, type UseFormRegister, type UseFormSetValue } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ImagePlus, Info, Link2, Minus, Plus, Trash2, X } from "lucide-react";
import { ACCEPT_PHOTOS, checkPhotoFile } from "@/lib/file-rules";
import { useToday } from "@/lib/use-today";
import { cn } from "@/lib/utils";
import {
  EMPTY_DAILY_UPDATE,
  EMPTY_ENTRY,
  MAX_WORKERS,
  dailyUpdateSchema,
  toDailyUpdatePayload,
  type DailyUpdateFormValues,
} from "@/features/daily-updates/schemas/daily-update.schema";
import type { DailyUpdateOptions } from "@/features/daily-updates/data/daily-update-options";

const labelClass = "mb-2 block text-title-md font-medium text-on-surface";
const smallLabel = "mb-1.5 block text-label-caps tracking-wider text-on-surface-variant uppercase";
const inputClass =
  "w-full rounded-full bg-surface-container-low px-5 text-base text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 focus:outline-none aria-invalid:ring-2 aria-invalid:ring-error/40 sm:text-body-md";
const areaClass = cn(inputClass, "rounded-[1.25rem] py-3");
const selectClass = cn(inputClass, "h-12 appearance-none bg-surface-container-low pr-10");
const chipClass =
  "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-outline-variant px-4 text-body-sm text-on-surface transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-on-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40";

type Photo = { id: string; fileName: string; src: string };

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

/** One work entry: room, description, optional task link with its new status. */
function EntryCard({
  index,
  count,
  control,
  register,
  setValue,
  errors,
  options,
  onRemove,
  formId,
}: {
  index: number;
  count: number;
  control: Control<DailyUpdateFormValues>;
  register: UseFormRegister<DailyUpdateFormValues>;
  setValue: UseFormSetValue<DailyUpdateFormValues>;
  errors: FieldErrors<DailyUpdateFormValues>;
  options: DailyUpdateOptions;
  onRemove: () => void;
  formId: string;
}) {
  const base = `${formId}-entry-${index}`;
  const entry = useWatch({ control, name: `entries.${index}` });
  const err = errors.entries?.[index];
  const roomTasks = options.tasks.filter((t) => t.roomId === entry?.roomId);
  const roomName = options.rooms.find((r) => r.id === entry?.roomId)?.name;

  const roomField = register(`entries.${index}.roomId`);
  const taskField = register(`entries.${index}.taskId`);

  return (
    <li className="rounded-[1.5rem] border border-outline-variant/60 bg-surface-container-lowest p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-body-sm font-medium text-on-surface-variant">
          Entry {index + 1}
          {roomName ? ` · ${roomName}` : ""}
        </span>
        <button
          type="button"
          onClick={onRemove}
          disabled={count === 1}
          aria-label={`Remove entry ${index + 1}`}
          className="flex size-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container hover:text-error disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-on-surface-variant"
        >
          <Trash2 className="size-[18px]" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor={`${base}-room`} className={smallLabel}>
            Room / Area
            <Required />
          </label>
          <select
            id={`${base}-room`}
            className={selectClass}
            aria-invalid={err?.roomId ? true : undefined}
            aria-describedby={err?.roomId ? `${base}-room-error` : undefined}
            {...roomField}
            onChange={(e) => {
              void roomField.onChange(e);
              // A task belongs to one room — changing the room clears the link.
              setValue(`entries.${index}.taskId`, "");
              setValue(`entries.${index}.newStatus`, "");
            }}
          >
            <option value="">Choose a room</option>
            {options.rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <FieldError id={`${base}-room-error`} message={err?.roomId?.message} />
        </div>

        <div>
          <label htmlFor={`${base}-description`} className={smallLabel}>
            Work description
            <Required />
          </label>
          <textarea
            id={`${base}-description`}
            rows={2}
            placeholder="e.g. Wall plaster completed"
            className={areaClass}
            aria-invalid={err?.description ? true : undefined}
            aria-describedby={err?.description ? `${base}-description-error` : undefined}
            {...register(`entries.${index}.description`)}
          />
          <FieldError id={`${base}-description-error`} message={err?.description?.message} />
        </div>

        {entry?.linkedNote ? (
          <p className="flex items-start gap-2 rounded-[1rem] bg-surface-container-low px-3 py-2 text-body-sm text-on-surface-variant">
            <Link2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            Task already updated: {entry.linkedNote}. Change the task itself if needed.
          </p>
        ) : (
          <div>
            <label htmlFor={`${base}-task`} className={smallLabel}>
              Link to task <span className="normal-case tracking-normal">(optional)</span>
            </label>
            <select
              id={`${base}-task`}
              disabled={!entry?.roomId || roomTasks.length === 0}
              className={cn(selectClass, "disabled:opacity-60")}
              {...taskField}
              onChange={(e) => {
                void taskField.onChange(e);
                if (!e.target.value) setValue(`entries.${index}.newStatus`, "");
              }}
            >
              <option value="">
                {!entry?.roomId ? "Choose a room first" : roomTasks.length === 0 ? "No open tasks in this room" : "No task"}
              </option>
              {roomTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>

            {entry?.taskId && (
              <fieldset className="mt-3">
                <legend className={smallLabel}>
                  Task&apos;s new status
                  <Required />
                </legend>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["in_progress", "In Progress"],
                      ["completed", "Completed"],
                    ] as const
                  ).map(([value, label]) => (
                    <label key={value} className="relative">
                      <input
                        type="radio"
                        value={value}
                        className="peer sr-only"
                        {...register(`entries.${index}.newStatus`)}
                      />
                      <span className={chipClass}>
                        {entry.newStatus === value && <Check className="size-4" aria-hidden="true" />}
                        {label}
                      </span>
                    </label>
                  ))}
                </div>
                <FieldError id={`${base}-status-error`} message={err?.newStatus?.message} />
              </fieldset>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

export type DailyUpdateFormProps = {
  options: DailyUpdateOptions;
  mode?: "add" | "edit";
  /** Edit: the update's current values. */
  initial?: DailyUpdateFormValues;
  variant: "panel" | "page";
  titleId: string;
  onClose: () => void;
};

/**
 * Add Daily Update (PRD §9, User Guide: Add a daily update). Design: Stitch
 * "Add Daily Update | MakeMyHome". Also edits an update (entries replace all entries).
 */
export function DailyUpdateForm({ options, mode = "add", initial, variant, titleId, onClose }: DailyUpdateFormProps) {
  const id = useId();
  const today = useToday() ?? "";
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Editing keeps its own date, so it is not "taken".
  const takenDates = useMemo(
    () => options.takenDates.filter((d) => d !== initial?.date),
    [options.takenDates, initial?.date],
  );
  const schema = useMemo(() => dailyUpdateSchema({ today, takenDates }), [today, takenDates]);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DailyUpdateFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial ?? EMPTY_DAILY_UPDATE,
  });
  const { fields, append, remove } = useFieldArray({ control, name: "entries" });

  // Today's date is known only in the browser; fill it into an empty date.
  useEffect(() => {
    if (today && !getValues("date")) setValue("date", today);
  }, [today, getValues, setValue]);

  const workers = useWatch({ control, name: "workersPresent" });
  const stepWorkers = (delta: number) => {
    const current = Number.parseInt(getValues("workersPresent"), 10);
    const next = Math.min(MAX_WORKERS, Math.max(0, (Number.isNaN(current) ? 0 : current) + delta));
    setValue("workersPresent", String(next), { shouldValidate: true });
  };

  const discardAndClose = () => {
    reset(initial ?? { ...EMPTY_DAILY_UPDATE, date: today });
    setPhotos([]);
    setPhotoError(null);
    onClose();
  };

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    const added: Photo[] = [];
    for (const file of Array.from(files)) {
      const error = checkPhotoFile(file);
      if (error) return setPhotoError(error);
      added.push({ id: `${file.name}-${file.size}-${photos.length + added.length}`, fileName: file.name, src: URL.createObjectURL(file) });
    }
    setPhotoError(null);
    setPhotos((list) => [...list, ...added]);
  };

  const onSubmit = handleSubmit(async (values) => {
    // Backend phase: upload photos (POST /api/files/upload-url), then POST /api/daily-updates
    // (409 if the date already has an update) or PATCH /api/daily-updates/:id. Linked tasks
    // are updated in the same transaction and get the update's photos.
    void toDailyUpdatePayload(values);
    discardAndClose();
  });

  const field = (name: "date" | "workersPresent" | "tomorrowPlan" | "remarks") => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
  });
  const linked = fields.length;

  return (
    <form onSubmit={onSubmit} noValidate className={cn("flex flex-col", variant === "panel" && "min-h-0 flex-1")}>
      <div className="flex items-start justify-between gap-3 border-b border-surface-container px-5 pt-5 pb-4 sm:px-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-fixed/50 px-3 py-1 text-label-caps tracking-wider text-on-primary-fixed-variant uppercase">
            <span className="size-1.5 rounded-full bg-primary" />
            {mode === "edit" ? "Change update" : "New update"}
          </span>
          <h1 id={titleId} className="mt-2 font-headline text-headline-md text-primary">
            {mode === "edit" ? "Edit Daily Update" : "Add Daily Update"}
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
        <p className="flex justify-end text-body-sm text-on-surface-variant">
          <span>
            <span className="text-error">*</span> Required
          </span>
        </p>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-date`} className={labelClass}>
              Update date
              <Required />
            </label>
            <input id={`${id}-date`} type="date" max={today || undefined} className={cn(inputClass, "h-12")} {...field("date")} {...register("date")} />
            {errors.date ? (
              <FieldError id={`${id}-date-error`} message={errors.date.message} />
            ) : (
              <p className="mt-1.5 text-body-sm text-on-surface-variant">One update per date.</p>
            )}
          </div>

          <div>
            <label htmlFor={`${id}-workers`} className={labelClass}>
              Workers present
              <Required />
            </label>
            <div className="inline-flex items-center gap-2 rounded-full bg-surface-container-low p-1">
              <button
                type="button"
                onClick={() => stepWorkers(-1)}
                disabled={Number(workers) <= 0}
                aria-label="One worker fewer"
                className="flex size-10 items-center justify-center rounded-full bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container disabled:opacity-40"
              >
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <input
                id={`${id}-workers`}
                inputMode="numeric"
                className="h-10 w-16 bg-transparent text-center font-headline text-headline-sm text-on-surface focus:outline-none"
                {...field("workersPresent")}
                {...register("workersPresent")}
              />
              <button
                type="button"
                onClick={() => stepWorkers(1)}
                aria-label="One more worker"
                className="flex size-10 items-center justify-center rounded-full bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container"
              >
                <Plus className="size-4" aria-hidden="true" />
              </button>
            </div>
            <FieldError id={`${id}-workersPresent-error`} message={errors.workersPresent?.message} />
          </div>
        </div>

        <section aria-labelledby={`${id}-entries`}>
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h2 id={`${id}-entries`} className="text-title-md font-medium text-on-surface">
              Work entries
              <Required />
            </h2>
            <span className="text-label-caps tracking-wider text-on-surface-variant uppercase">
              {linked} {linked === 1 ? "area" : "areas"}
            </span>
          </div>
          <ul className="space-y-3">
            {fields.map((f, index) => (
              <EntryCard
                key={f.id}
                index={index}
                count={fields.length}
                control={control}
                register={register}
                setValue={setValue}
                errors={errors}
                options={options}
                onRemove={() => remove(index)}
                formId={id}
              />
            ))}
          </ul>
          <FieldError id={`${id}-entries-error`} message={errors.entries?.message ?? errors.entries?.root?.message} />
          <button
            type="button"
            onClick={() => append(EMPTY_ENTRY)}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-dashed border-outline-variant text-body-md text-on-surface-variant hover:border-primary hover:text-primary"
          >
            <Plus className="size-5" aria-hidden="true" />
            Add another area
          </button>
          <p className="mt-3 flex items-start gap-2 text-body-sm text-on-surface-variant">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            Linked tasks are updated automatically, and get this update&apos;s photos.
          </p>
        </section>

        <div>
          <span className={labelClass}>
            Photos <span className="font-normal text-on-surface-variant">(optional)</span>
          </span>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {photos.map((photo) => (
              <li key={photo.id} className="relative aspect-square overflow-hidden rounded-[1rem] bg-surface-container">
                <Image src={photo.src} alt={photo.fileName} fill sizes="160px" className="object-cover" unoptimized />
                <button
                  type="button"
                  onClick={() => setPhotos((list) => list.filter((p) => p.id !== photo.id))}
                  aria-label={`Remove ${photo.fileName}`}
                  className="absolute top-1 right-1 flex size-9 items-center justify-center rounded-full bg-surface-container-lowest/90 text-on-surface shadow hover:text-error"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
            <li>
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-[1rem] border-2 border-dashed border-outline-variant text-on-surface-variant focus-within:ring-2 focus-within:ring-primary/30 hover:border-primary hover:text-primary">
                <ImagePlus className="size-5" aria-hidden="true" />
                <span className="text-xs">Add photos</span>
                <input
                  type="file"
                  accept={ACCEPT_PHOTOS}
                  multiple
                  className="sr-only"
                  aria-label="Add photos"
                  onChange={(e) => {
                    addPhotos(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            </li>
          </ul>
          <FieldError id={`${id}-photo-error`} message={photoError ?? undefined} />
        </div>

        <div>
          <label htmlFor={`${id}-tomorrowPlan`} className={labelClass}>
            Tomorrow&apos;s planned work <span className="font-normal text-on-surface-variant">(optional)</span>
          </label>
          <textarea id={`${id}-tomorrowPlan`} rows={2} placeholder="e.g. Hall ceiling plaster" className={areaClass} {...field("tomorrowPlan")} {...register("tomorrowPlan")} />
          <FieldError id={`${id}-tomorrowPlan-error`} message={errors.tomorrowPlan?.message} />
        </div>

        <div>
          <label htmlFor={`${id}-remarks`} className={labelClass}>
            Problems or remarks <span className="font-normal text-on-surface-variant">(optional)</span>
          </label>
          <textarea id={`${id}-remarks`} rows={2} placeholder="e.g. Water supply stopped for 2 hours" className={areaClass} {...field("remarks")} {...register("remarks")} />
          <FieldError id={`${id}-remarks-error`} message={errors.remarks?.message} />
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
          <Check className="size-[18px]" aria-hidden="true" />
          {mode === "edit" ? "Save Changes" : "Save Update"}
        </button>
      </div>
    </form>
  );
}
