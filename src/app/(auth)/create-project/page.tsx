import type { Metadata } from "next";
import Image from "next/image";
import { BadgeCheck, Check, PencilRuler, Sparkles } from "lucide-react";
import { DEFAULT_ROOM_NAME, DEFAULT_STAGES } from "@/lib/constants";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { CreateProjectForm } from "@/features/project/components/create-project-form";
import sitePhoto from "@/features/auth/assets/create-project-site.jpg";

export const metadata: Metadata = {
  title: "Set up your home",
};

const firstStage = DEFAULT_STAGES[0].name;
const lastStage = DEFAULT_STAGES[DEFAULT_STAGES.length - 1].name;

/**
 * First screen after sign-up, shown while the user has no project (API: NO_PROJECT).
 * Design source: Stitch project "Themed Sign In Page" → "Create Your Home Project | MakeMyHome".
 */
export default function CreateProjectPage() {
  return (
    <AuthLayout aside={<Aside />}>
      <div>
        <div className="mb-3 short:mb-2 tall:mb-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary-container/60 px-3 py-1 text-label-caps tracking-widest text-on-secondary-fixed-variant uppercase">
            <span className="size-1.5 animate-pulse rounded-full bg-secondary" />
            Getting Started
          </span>
        </div>

        <div className="mb-4 space-y-2 short:mb-3 tall:mb-6">
          <h1 className="font-headline text-headline-md leading-tight text-primary sm:text-headline-lg">
            Let&apos;s set up your <span className="font-normal text-tertiary italic">home</span>.
          </h1>
          <p className="hidden max-w-lg text-body-md text-on-surface-variant tall:block">
            Name your home to start tracking expenses, materials, construction progress and daily
            site updates.
          </p>
        </div>

        <CreateProjectForm />

        <section
          aria-labelledby="basics-heading"
          className="mt-4 rounded-[1.5rem] bg-surface-container-low p-4 short:mt-3 short:p-3.5 sm:p-5 sm:short:p-3.5 tall:mt-6"
        >
          <div className="mb-2.5 flex items-center gap-2.5 short:mb-2 tall:mb-3">
            <Sparkles className="size-5 text-secondary" aria-hidden="true" />
            <h2 id="basics-heading" className="font-headline text-base text-primary sm:text-headline-sm">
              We&apos;ll set up the basics for you
            </h2>
          </div>
          <ul className="space-y-2 short:space-y-1.5 tall:space-y-2.5">
            <BasicsItem>
              <strong className="font-medium text-on-surface">
                {DEFAULT_STAGES.length} construction stages
              </strong>{" "}
              from {firstStage} to {lastStage}
            </BasicsItem>
            <BasicsItem>
              A room called <strong className="font-medium text-on-surface">{DEFAULT_ROOM_NAME}</strong>{" "}
              for work that isn&apos;t about one room
            </BasicsItem>
            <BasicsItem>
              You, added as a family member{" "}
              <strong className="font-medium text-on-surface">(Self)</strong>
            </BasicsItem>
          </ul>
        </section>
      </div>
    </AuthLayout>
  );
}

function BasicsItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary-fixed text-on-secondary-fixed">
        <Check className="size-3" aria-hidden="true" />
      </span>
      <p className="text-body-sm leading-snug text-on-surface-variant">{children}</p>
    </li>
  );
}

function Aside() {
  return (
    <>
      <Image
        src={sitePhoto}
        alt="Timber-framed house under construction with plans laid out on a table"
        fill
        placeholder="blur"
        sizes="40vw"
        className="object-cover object-center transition-transform duration-700 hover:scale-105"
      />
      <div className="absolute inset-0 bg-linear-to-t from-primary/95 via-primary/40 to-primary/20 backdrop-blur-[0.5px]" />
      <div className="pointer-events-none absolute -top-16 -right-16 size-64 rounded-full bg-tertiary-fixed/15 blur-3xl" />

      <div className="relative z-10 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full bg-surface-container-lowest/80 px-3 py-1.5 text-label-caps tracking-wider text-primary uppercase shadow-sm backdrop-blur-md">
          <PencilRuler className="size-4 text-tertiary" aria-hidden="true" />
          Project Setup
        </div>
        <span className="text-label-caps tracking-widest text-surface-container uppercase">
          One Home
        </span>
      </div>

      <div className="relative z-10 w-full max-w-[280px] -rotate-1 self-center transition-transform duration-300 hover:rotate-0">
        <div className="rounded-[1.5rem] bg-surface/90 p-4 text-on-surface shadow-lg backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-label-caps text-on-surface-variant uppercase">First Stage</span>
            <span className="inline-flex items-center rounded-full bg-secondary-fixed px-2 py-0.5 text-[10px] font-bold text-on-secondary-fixed">
              READY
            </span>
          </div>
          <div className="mb-1 flex items-baseline gap-2">
            <span className="font-headline text-headline-sm text-primary">Stage 01</span>
            <span className="text-body-sm text-on-surface-variant">/ {firstStage}</span>
          </div>
          <div
            className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-variant"
            aria-hidden="true"
          >
            <div className="h-full w-1/12 rounded-full bg-primary" />
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <figure className="space-y-2 rounded-[2rem] bg-surface-container-lowest/90 p-5 text-on-surface shadow-lg backdrop-blur-md">
          <div className="flex items-center gap-2 text-primary">
            <BadgeCheck className="size-[18px]" aria-hidden="true" />
            <span className="text-label-caps tracking-wide uppercase">Plot to Move-in</span>
          </div>
          <blockquote className="font-headline text-lg leading-snug text-primary">
            “Every stage, every rupee, every day on site — your home&apos;s whole story in one
            place.”
          </blockquote>
          <figcaption className="pt-1 text-body-sm text-on-surface-variant">
            {DEFAULT_STAGES.length} stages · 1 home · your family
          </figcaption>
        </figure>
      </div>
    </>
  );
}
