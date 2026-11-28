import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, House, Star } from "lucide-react";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { AuthTabs } from "@/features/auth/components/auth-tabs";
import { SignUpForm } from "@/features/auth/components/sign-up-form";
import constructionPhoto from "@/features/auth/assets/sign-up-construction.jpg";

export const metadata: Metadata = {
  title: "Create account",
};

// Design source: Stitch project "Themed Sign In Page" → screen "Create Account | MakeMyHome".
export default function SignUpPage() {
  return (
    <AuthLayout eyebrow={<Eyebrow />} aside={<Aside />}>
      <div>
        <AuthTabs active="sign-up" className="mb-4 short:mb-3 tall:mb-8" />

        <div className="mb-4 short:mb-3 tall:mb-8">
          <div className="mb-2 hidden items-center gap-2 tall:flex">
            <span className="text-label-caps tracking-[0.22em] text-secondary uppercase">
              Get Started
            </span>
            <span className="h-px w-6 bg-secondary-fixed-dim" />
          </div>
          <h1 className="font-headline text-headline-md tracking-tight text-primary sm:text-headline-lg">
            Begin your build <span className="font-light text-tertiary italic">journey.</span>
          </h1>
          <p className="mt-2 hidden max-w-lg text-body-md text-on-surface-variant taller:block">
            Track construction progress, daily site updates and every rupee spent — from plot
            purchase to move-in.
          </p>
        </div>

        <SignUpForm />
      </div>

      <div className="mt-8 hidden items-center justify-between gap-2 taller:flex">
        <p className="text-body-sm text-outline">
          By creating an account, you agree to our <span className="text-primary">Terms</span>{" "}
          &amp; <span className="text-primary">Privacy</span>.
        </p>
        <Link
          href="/sign-in"
          className="group inline-flex items-center gap-1 text-body-sm font-medium whitespace-nowrap text-secondary transition-colors hover:text-primary"
        >
          Sign in instead
          <ArrowRight
            className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </AuthLayout>
  );
}

function Eyebrow() {
  return (
    <div className="flex justify-center">
      <div className="inline-flex items-center gap-2.5 rounded-full bg-surface-container-high/80 px-4 py-1.5 text-label-caps tracking-[0.2em] text-on-surface-variant uppercase shadow-sm backdrop-blur-sm">
        <span className="size-1.5 rounded-full bg-secondary" />
        Construction Diary
        <span className="text-[10px] text-outline/40">•</span>
        Financial Oversight
      </div>
    </div>
  );
}

function Aside() {
  return (
    <>
      <Image
        src={constructionPhoto}
        alt="Sunlit house under construction with exposed timber roof and tall windows"
        fill
        placeholder="blur"
        sizes="40vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-linear-to-t from-primary/85 via-primary/30 to-primary/60 mix-blend-multiply" />
      <div className="absolute inset-0 bg-surface/10 backdrop-blur-[1px]" />

      <div className="relative z-10 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full bg-surface-container-lowest/90 px-3 py-1.5 text-label-caps tracking-[0.2em] text-primary uppercase shadow-sm backdrop-blur-md">
          <Star className="size-3.5 fill-tertiary text-tertiary" aria-hidden="true" />
          Build Record No. 01
        </div>
        <span className="flex size-8 items-center justify-center rounded-full bg-surface-container-lowest/80 text-primary shadow-sm backdrop-blur-md">
          <BadgeCheck className="size-[18px]" aria-hidden="true" />
        </span>
      </div>

      <figure className="relative z-10 mt-auto mb-6 rounded-[2rem] bg-surface-container-lowest/95 p-6 text-on-surface shadow-xl backdrop-blur-md">
        <span
          aria-hidden="true"
          className="font-headline text-headline-md leading-none text-tertiary-fixed-dim select-none"
        >
          “
        </span>
        <blockquote className="-mt-2 text-body-md leading-relaxed">
          From the first brick to the final finish — every expense, material and site update for
          your home, <strong className="font-medium text-primary">in one place</strong>.
        </blockquote>
        <figcaption className="mt-4 flex items-center justify-between border-t border-surface-container pt-4">
          <div className="flex flex-col">
            <span className="text-title-md text-primary">MakeMyHome</span>
            <span className="mt-0.5 text-label-caps tracking-[0.16em] text-outline uppercase">
              One home • Plot to move-in
            </span>
          </div>
          <span className="flex size-8 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
            <House className="size-[18px]" aria-hidden="true" />
          </span>
        </figcaption>
      </figure>

      <div className="relative z-10 flex items-center justify-between rounded-full bg-surface-container-lowest/80 px-3 py-2.5 text-primary backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-secondary opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-secondary" />
          </span>
          <span className="text-label-caps tracking-[0.15em] whitespace-nowrap uppercase">
            Live Tracking
          </span>
        </div>
        <span className="text-body-sm font-medium whitespace-nowrap text-on-surface-variant">
          Milestones &amp; cash flow
        </span>
      </div>
    </>
  );
}
