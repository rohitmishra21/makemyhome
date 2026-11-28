"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Clock, Mail, MailCheck, RefreshCw } from "lucide-react";
import { PASSWORD_RESET_TTL_MINUTES } from "@/lib/constants";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/features/auth/schemas/forgot-password.schema";

const inputClass =
  "h-12 w-full rounded-full bg-surface-container-low pr-4 pl-12 text-base text-on-surface shadow-inner transition-all placeholder:text-outline/70 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/25 focus:outline-none aria-invalid:ring-2 aria-invalid:ring-error/40 sm:text-body-md tall:h-13";

const linkLifetime =
  PASSWORD_RESET_TTL_MINUTES === 60 ? "1 hour" : `${PASSWORD_RESET_TTL_MINUTES} minutes`;

/**
 * Two states on one screen (Stitch "Forgot Password"):
 * 1. ask for the email, 2. "Reset link sent" confirmation.
 * The confirmation never says whether the account exists (API Design §3).
 */
export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const sentHeading = useRef<HTMLHeadingElement>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  // Move focus to the confirmation so screen readers announce it.
  useEffect(() => {
    if (sent) sentHeading.current?.focus();
  }, [sent]);

  // POST /api/auth/forgot-password is wired in the authentication phase.
  const onSubmit = handleSubmit(async () => {
    setSent(true);
  });

  if (sent) {
    return (
      <div>
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-secondary-container/60 text-secondary shadow-sm tall:mb-5">
          <MailCheck className="size-6" aria-hidden="true" />
        </div>
        <h1
          ref={sentHeading}
          tabIndex={-1}
          className="mb-2 font-headline text-headline-md text-primary outline-none"
        >
          Reset link <span className="font-normal italic">sent</span>
        </h1>
        <div className="mb-4 rounded-[1.5rem] bg-surface-container-low p-4 tall:mb-6">
          <p className="text-body-md leading-relaxed font-medium text-on-surface">
            Check your email — if an account exists for this email, a reset link is on its way.
          </p>
        </div>
        <div className="flex items-start gap-3 rounded-[1.25rem] bg-surface-container-high/60 p-3.5">
          <Clock className="mt-0.5 size-[18px] shrink-0 text-outline" aria-hidden="true" />
          <p className="text-body-sm text-on-surface-variant">
            Didn&apos;t receive it? Check your spam folder. The link works for {linkLifetime}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-surface-container-high text-title-md text-primary transition-all duration-200 hover:bg-surface-container-highest tall:mt-6"
        >
          <RefreshCw className="size-[18px]" aria-hidden="true" />
          Send the link again
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-2.5 font-headline text-headline-md text-primary">
        Forgot your <span className="font-normal italic">password?</span>
      </h1>
      <p className="mb-5 text-body-md leading-relaxed text-on-surface-variant tall:mb-8">
        Enter your registered email address and we&apos;ll send you a reset link. The link works
        for {linkLifetime}.
      </p>

      <form className="space-y-4 tall:space-y-5" onSubmit={onSubmit} noValidate>
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-label-caps tracking-wider text-on-surface-variant uppercase"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-outline"
              aria-hidden="true"
            />
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={inputClass}
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p id="email-error" className="mt-1.5 text-body-sm text-error">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="pt-1 tall:pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="group flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-title-md text-on-primary shadow-md transition-all duration-200 hover:bg-primary-container hover:shadow-lg disabled:opacity-70"
          >
            Send reset link
            <ArrowRight
              className="size-[18px] transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </div>
      </form>
    </div>
  );
}
