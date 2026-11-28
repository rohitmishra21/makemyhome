import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, House } from "lucide-react";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { AuthTabs } from "@/features/auth/components/auth-tabs";
import { SignInForm } from "@/features/auth/components/sign-in-form";
import interiorPhoto from "@/features/auth/assets/sign-in-interior.jpg";

export const metadata: Metadata = {
  title: "Sign in",
};

// Design source: Stitch project "Themed Sign In Page" → screen "Client Sign In".
export default function SignInPage() {
  return (
    <AuthLayout eyebrow={<Eyebrow />} aside={<Aside />}>
      <div>
        <div className="mb-4 tall:mb-8">
          <span className="mb-2 hidden text-label-caps tracking-[0.22em] text-secondary uppercase tall:block">
            Welcome Back
          </span>
          <h1 className="font-headline text-headline-md tracking-tight text-primary sm:text-headline-lg">
            Sign in to your <span className="font-normal italic">home</span>.
          </h1>
          <p className="mt-2 hidden max-w-md text-body-md text-on-surface-variant tall:block">
            Track expenses, materials, construction progress and daily site updates — all in one
            place.
          </p>
        </div>

        <AuthTabs active="sign-in" className="mb-4 tall:mb-8" />

        <SignInForm />
      </div>

      <div className="mt-8 hidden items-center justify-between gap-3 bg-surface-container-low/60 py-5 lg:taller:-mx-14 lg:taller:-mb-14 lg:taller:flex lg:taller:px-14">
        <p className="text-body-sm text-on-surface-variant">Starting your home project?</p>
        <Link
          href="/sign-up"
          className="group inline-flex items-center gap-1 text-label-caps tracking-wider whitespace-nowrap text-primary uppercase transition-colors hover:text-secondary"
        >
          Create Account
          <ArrowRight
            className="size-[15px] transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>
    </AuthLayout>
  );
}

function Eyebrow() {
  return (
    <div className="flex items-center justify-between">
      <div className="inline-flex items-center gap-2 rounded-full bg-surface-container px-3.5 py-1.5 text-label-caps tracking-[0.2em] text-on-surface-variant uppercase">
        <span className="size-1.5 rounded-full bg-secondary" />
        Homeowner Portal • Family Access
      </div>
      <div className="flex items-center gap-2 text-label-caps text-on-surface-variant">
        <span>Access:</span>
        <span className="text-body-sm font-semibold text-primary">Owner &amp; invited family</span>
      </div>
    </div>
  );
}

function Aside() {
  return (
    <>
      <Image
        src={interiorPhoto}
        alt="Sunlit living room with a cream sofa and arched shelving"
        fill
        placeholder="blur"
        sizes="40vw"
        className="object-cover object-center transition-transform duration-700 hover:scale-105"
      />
      <div className="absolute inset-0 bg-linear-to-t from-primary/95 via-primary/60 to-primary/30" />
      <div className="pointer-events-none absolute top-0 right-0 h-80 w-64 rounded-bl-[120px] bg-white/5 backdrop-blur-[2px]" />

      <div className="relative z-10 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full bg-surface/20 px-3 py-1.5 text-label-caps tracking-widest text-surface uppercase backdrop-blur-md">
          <House className="size-3.5" aria-hidden="true" />
          Your Home Project
        </div>
        <span className="font-headline text-headline-sm tracking-wider text-surface/70">№ 01</span>
      </div>

      <div className="relative z-10 my-auto py-6">
        <figure className="relative rounded-[2rem] bg-surface/90 p-6 text-on-surface shadow-xl backdrop-blur-md taller:p-7">
          <span
            aria-hidden="true"
            className="absolute -top-4 left-6 font-headline text-headline-lg leading-none text-tertiary-fixed-dim opacity-80 select-none"
          >
            “
          </span>
          <blockquote className="mb-4 pt-2 font-headline text-headline-sm leading-snug text-primary italic">
            Every rupee, every bag of cement, every day on site — the whole story of your home in
            one place.
          </blockquote>
          <figcaption className="flex items-center gap-3 pt-2">
            <div className="flex size-9 items-center justify-center rounded-full bg-surface-container-high font-headline text-headline-sm text-primary">
              M
            </div>
            <div className="flex flex-col">
              <span className="text-body-md leading-tight font-semibold text-on-surface">
                MakeMyHome
              </span>
              <span className="text-label-caps tracking-wider text-on-surface-variant uppercase">
                Home Construction Diary
              </span>
            </div>
          </figcaption>
        </figure>
      </div>

      <div className="relative z-10 flex items-end justify-between border-t border-white/15 pt-4">
        <div>
          <p className="text-label-caps tracking-widest text-surface/70 uppercase">
            From Plot to Move-in
          </p>
          <p className="font-headline text-headline-sm font-normal text-surface">
            12 Construction Stages
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-surface/80">
          <BadgeCheck className="size-[18px]" aria-hidden="true" />
          <span className="text-label-caps tracking-widest uppercase">Private to Family</span>
        </div>
      </div>
    </>
  );
}
