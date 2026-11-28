import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Database, House, Lock } from "lucide-react";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import timberPhoto from "@/features/auth/assets/forgot-password-timber.jpg";

export const metadata: Metadata = {
  title: "Forgot password",
};

// Design source: Stitch project "Themed Sign In Page" → screen "Forgot Password | MakeMyHome".
export default function ForgotPasswordPage() {
  return (
    <AuthLayout split="6-6" aside={<Aside />}>
      <div>
        <div className="mb-4 tall:mb-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary-container/40 px-3 py-1 text-label-caps tracking-widest text-secondary uppercase">
            <span className="size-1.5 rounded-full bg-secondary" />
            Password Reset
          </span>
        </div>
        <ForgotPasswordForm />
      </div>

      <div className="mt-6 tall:mt-12">
        <Link
          href="/sign-in"
          className="group inline-flex items-center gap-1.5 text-title-md text-primary transition-colors hover:text-surface-tint"
        >
          <ArrowLeft
            className="size-[18px] transition-transform duration-200 group-hover:-translate-x-1"
            aria-hidden="true"
          />
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  );
}

function Aside() {
  return (
    <>
      <Image
        src={timberPhoto}
        alt="Timber-framed room with large windows and house plans on a table"
        fill
        placeholder="blur"
        sizes="45vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-linear-to-t from-primary/90 via-primary/45 to-primary/20" />

      <div className="relative z-10 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full bg-surface-container-lowest/90 px-3.5 py-1.5 text-label-caps tracking-widest text-primary uppercase shadow-sm backdrop-blur-md">
          <Lock className="size-4 text-secondary" aria-hidden="true" />
          Security &amp; Recovery
        </div>
        <span className="flex size-8 items-center justify-center rounded-full bg-surface-container-lowest/80 text-primary backdrop-blur-md">
          <BadgeCheck className="size-[18px]" aria-hidden="true" />
        </span>
      </div>

      <div className="relative z-10 my-auto py-8">
        <div className="max-w-md rounded-[1.5rem] bg-surface/90 p-6 text-on-surface shadow-xl backdrop-blur-md">
          <div className="mb-3 flex items-center gap-3">
            <span className="flex size-7 items-center justify-center rounded-full bg-secondary-container text-secondary">
              <House className="size-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="text-title-md leading-tight text-primary">Your home project</span>
              <span className="text-label-caps tracking-wider text-on-surface-variant uppercase">
                Private to your family
              </span>
            </div>
          </div>
          <p className="text-body-sm leading-relaxed text-on-surface-variant">
            Your expenses, material purchases and daily updates stay exactly as they are while you
            reset your password.
          </p>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between gap-3 rounded-[1.5rem] bg-primary/75 p-4 text-on-primary backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Database className="size-[22px] shrink-0 text-secondary-fixed" aria-hidden="true" />
          <div>
            <p className="text-title-md leading-none text-on-primary">Your records are safe</p>
            <p className="mt-1 text-body-sm text-primary-fixed-dim">
              Only you and invited family can see them
            </p>
          </div>
        </div>
        <span className="text-label-caps tracking-widest whitespace-nowrap text-secondary-fixed uppercase">
          Private
        </span>
      </div>
    </>
  );
}
