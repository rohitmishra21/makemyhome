"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, House, LoaderCircle, MapPin, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  createProjectSchema,
  type CreateProjectValues,
} from "@/features/project/schemas/create-project.schema";

const labelClass = "block text-label-caps tracking-wider text-on-surface-variant uppercase";
/** Visually hide labels on short phone screens; icons and placeholders remain. */
const compactHidden = "max-lg:short:sr-only";
const inputClass =
  "h-12 w-full rounded-full bg-surface-container-low pr-4 pl-12 text-base text-on-surface transition-all placeholder:text-outline/60 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 focus:outline-none aria-invalid:ring-2 aria-invalid:ring-error/40 sm:text-body-md short:h-11 tall:h-13";

function FieldIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <Icon
      className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-outline transition-colors group-focus-within:text-primary"
      aria-hidden="true"
    />
  );
}

export function CreateProjectForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateProjectValues>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { name: "", address: "" },
  });

  // POST /api/project (creates the project, default stages, "Whole House" room and the
  // owner as family member "Self", then opens the Dashboard) is wired in the backend phase.
  const onSubmit = handleSubmit(async () => {});

  return (
    <form className="space-y-3 short:space-y-2.5 tall:space-y-4" onSubmit={onSubmit} noValidate>
      <div className="space-y-1.5">
        <label htmlFor="home-name" className={cn(labelClass, compactHidden)}>
          Home Name
        </label>
        <div className="group relative">
          <FieldIcon icon={House} />
          <input
            id="home-name"
            type="text"
            autoComplete="off"
            placeholder="e.g. Our Home"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "home-name-error" : undefined}
            className={inputClass}
            {...register("name")}
          />
        </div>
        {errors.name && (
          <p id="home-name-error" className="text-body-sm text-error">
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className={cn("flex items-center justify-between", compactHidden)}>
          <label htmlFor="home-address" className={labelClass}>
            Address (optional)
          </label>
          <span className="text-body-sm text-outline">City or area</span>
        </div>
        <div className="group relative">
          <FieldIcon icon={MapPin} />
          <input
            id="home-address"
            type="text"
            autoComplete="street-address"
            placeholder="e.g. Limbodi, Indore"
            aria-invalid={errors.address ? true : undefined}
            aria-describedby={errors.address ? "home-address-error" : undefined}
            className={inputClass}
            {...register("address")}
          />
        </div>
        {errors.address && (
          <p id="home-address-error" className="text-body-sm text-error">
            {errors.address.message}
          </p>
        )}
      </div>

      <div className="pt-1 tall:pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="group flex w-full items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 text-title-md tracking-wide text-on-primary transition-all duration-300 hover:bg-primary-container hover:shadow-lg hover:shadow-primary/15 active:scale-[0.99] disabled:opacity-80 tall:py-3.5"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
              Creating…
            </>
          ) : (
            <>
              Create Project
              <ArrowRight
                className="size-5 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
