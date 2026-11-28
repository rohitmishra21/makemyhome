"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, AtSign, Eye, EyeOff, IdCard, Lock, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { PASSWORD_MIN_LENGTH } from "@/lib/constants";
import { signUpSchema, type SignUpValues } from "@/features/auth/schemas/sign-up.schema";
import { SocialSignIn } from "@/features/auth/components/social-sign-in";

const labelClass = "block text-label-caps tracking-wider text-on-surface-variant uppercase";
/**
 * On short phone screens the labels are visually hidden (still read by screen readers);
 * each field keeps its icon and placeholder, so the form fits without scrolling.
 */
const compactHidden = "max-lg:short:sr-only";
// Pill inputs with a leading icon, as in the Stitch "Create Account" design.
const inputClass =
  "h-12 w-full rounded-full bg-surface-container-low pl-11 text-base text-on-surface shadow-inner transition-all duration-200 placeholder:text-outline/70 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 focus:outline-none aria-invalid:ring-2 aria-invalid:ring-error/40 sm:text-body-md short:h-11 tall:h-13";

function FieldIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <Icon
      className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-outline"
      aria-hidden="true"
    />
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-body-sm text-error">
      {message}
    </p>
  );
}

export function SignUpForm() {
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  // Account creation (POST /api/auth/register) is wired in the authentication phase.
  const onSubmit = handleSubmit(async () => {});

  return (
    <>
      <form className="space-y-3 tall:space-y-4" onSubmit={onSubmit} noValidate>
        <div className="space-y-1.5">
          <label htmlFor="name" className={cn(labelClass, compactHidden)}>
            Full Name
          </label>
          <div className="relative">
            <FieldIcon icon={IdCard} />
            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Rahul Sharma"
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "name-error" : undefined}
              className={cn(inputClass, "pr-4")}
              {...register("name")}
            />
          </div>
          <FieldError id="name-error" message={errors.name?.message} />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className={cn(labelClass, compactHidden)}>
            Email Address
          </label>
          <div className="relative">
            <FieldIcon icon={AtSign} />
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={cn(inputClass, "pr-4")}
              {...register("email")}
            />
          </div>
          <FieldError id="email-error" message={errors.email?.message} />
        </div>

        <div className="space-y-1.5">
          <div className={cn("flex items-center justify-between", compactHidden)}>
            <label htmlFor="password" className={labelClass}>
              Password
            </label>
            <span id="password-hint" className="text-body-sm text-outline">
              at least {PASSWORD_MIN_LENGTH} characters
            </span>
          </div>
          <div className="relative">
            <FieldIcon icon={Lock} />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a strong password"
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? "password-error password-hint" : "password-hint"}
              className={cn(inputClass, "pr-12")}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute top-1/2 right-1.5 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-outline transition-colors hover:text-primary"
            >
              {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
          <FieldError id="password-error" message={errors.password?.message} />
        </div>

        <div className="pt-1 tall:pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="group flex w-full items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 text-title-md text-on-primary shadow-[0_4px_14px_rgba(35,54,66,0.22)] transition-all duration-300 hover:-translate-y-px hover:bg-primary-container active:scale-[0.99] disabled:opacity-70 tall:py-3.5"
          >
            Create Account
            <ArrowRight
              className="size-[18px] transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </div>
      </form>

      <SocialSignIn />
    </>
  );
}
