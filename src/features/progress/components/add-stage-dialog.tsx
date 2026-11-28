"use client";

import { useId, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/shared/modal";
import { cn } from "@/lib/utils";
import { stageFormSchema, type StageFormValues } from "@/features/progress/schemas/progress.schema";

const inputClass =
  "h-12 w-full rounded-full bg-surface-container-low px-5 text-base text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 focus:outline-none aria-invalid:ring-2 aria-invalid:ring-error/40 sm:text-body-md";

/** Add a custom stage (PRD §8 Customization). It goes to the end of the list. */
export function AddStageDialog({
  existingNames,
  onAdd,
  onClose,
}: {
  existingNames: string[];
  onAdd: (values: { name: string; weight: number }) => void;
  onClose: () => void;
}) {
  const id = useId();
  const schema = useMemo(() => stageFormSchema(existingNames), [existingNames]);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StageFormValues>({ resolver: zodResolver(schema), defaultValues: { name: "", weight: "5" } });

  const submit = handleSubmit((values) => {
    // Backend phase: POST /api/stages { name, weight, order }.
    onAdd({ name: values.name.trim(), weight: Number(values.weight) });
  });

  return (
    <Modal
      title="Add stage"
      description="Add a construction phase that is not in the list. You can add its tasks afterwards."
      onClose={onClose}
    >
      <form onSubmit={submit} noValidate className="space-y-5 pt-2">
        <div>
          <label htmlFor={`${id}-name`} className="mb-2 block text-title-md font-medium text-on-surface">
            Stage name <span className="text-error">*</span>
          </label>
          <input
            id={`${id}-name`}
            data-autofocus
            placeholder="e.g. Boundary Wall"
            className={inputClass}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? `${id}-name-error` : undefined}
            {...register("name")}
          />
          {errors.name && (
            <p id={`${id}-name-error`} className="mt-1.5 text-body-sm text-error">
              {errors.name.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor={`${id}-weight`} className="mb-2 block text-title-md font-medium text-on-surface">
            Weight <span className="text-error">*</span>
          </label>
          <input
            id={`${id}-weight`}
            inputMode="numeric"
            className={cn(inputClass, "max-w-40")}
            aria-invalid={errors.weight ? true : undefined}
            aria-describedby={`${id}-weight-help${errors.weight ? ` ${id}-weight-error` : ""}`}
            {...register("weight")}
          />
          <p id={`${id}-weight-help`} className="mt-1.5 text-body-sm text-on-surface-variant">
            How much this stage counts towards overall progress (0–100). Bigger stages count more.
          </p>
          {errors.weight && (
            <p id={`${id}-weight-error`} className="mt-1 text-body-sm text-error">
              {errors.weight.message}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-full px-5 text-body-md text-on-surface hover:bg-surface-container"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-12 rounded-full bg-primary px-6 text-body-md font-medium text-on-primary shadow-md hover:bg-primary-container"
          >
            Add stage
          </button>
        </div>
      </form>
    </Modal>
  );
}
