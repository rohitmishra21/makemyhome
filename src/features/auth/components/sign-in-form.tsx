"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, AtSign, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { signInSchema, type SignInValues } from "@/features/auth/schemas/sign-in.schema";
import { SocialSignIn } from "@/features/auth/components/social-sign-in";

const labelClass = "block text-label-caps tracking-wider text-on-surface-variant uppercase";
const inputClass =
  "h-12 w-full rounded-[1rem] bg-surface-container-low px-4 py-3 text-base text-on-surface sm:text-body-md tall:h-13 placeholder:text-outline transition-all duration-200 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 focus:outline-none aria-invalid:ring-2 aria-invalid:ring-error/40";

export function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "", remember: true },
  });

  // Sign-in is wired to Auth.js (credentials + Google) in the authentication phase.
  const onSubmit = handleSubmit(async () => {});

  return (
    <>
      <form className="space-y-4 tall:space-y-5" onSubmit={onSubmit} noValidate>
        <div className="space-y-1.5">
          <label htmlFor="email" className={labelClass}>
            Email Address
          </label>
          <div className="relative">
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={cn(inputClass, "pr-12")}
              {...register("email")}
            />
            <AtSign
              className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-outline"
              aria-hidden="true"
            />
          </div>
          {errors.email && (
            <p id="email-error" className="text-body-sm text-error">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className={labelClass}>
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-body-sm text-secondary underline-offset-4 transition-colors hover:text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••••"
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? "password-error" : undefined}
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
          {errors.password && (
            <p id="password-error" className="text-body-sm text-error">
              {errors.password.message}
            </p>
          )}
        </div>

        <div className="flex items-center pt-1">
          <label className="flex cursor-pointer items-center gap-2.5 select-none">
            <input
              type="checkbox"
              defaultChecked // matches defaultValues.remember so server HTML doesn't flash unchecked
              className="size-4 rounded accent-primary"
              {...register("remember")}
            />
            <span className="text-body-sm text-on-surface-variant">Keep me signed in</span>
          </label>
        </div>

        <div className="pt-1 tall:pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="group flex w-full items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 text-title-md tall:py-3.5 text-on-primary shadow-[0_4px_14px_rgba(35,54,66,0.22)] transition-all duration-300 hover:-translate-y-px hover:bg-primary-container disabled:opacity-70"
          >
            Sign In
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
