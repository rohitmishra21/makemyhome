import { Suspense, cache } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { House, Users } from "lucide-react";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { InvitationCard } from "@/features/members/components/invitation-card";
import { getSampleInvitation } from "@/features/members/data/sample-invitation";
import loftPhoto from "@/features/auth/assets/invitation-loft.jpg";

export const metadata: Metadata = {
  title: "Accept invitation",
};

type Params = Promise<{ token: string }>;

/** One lookup per request, shared by the card and the photo panel. */
const getInvitation = cache(getSampleInvitation);

/**
 * Design source: Stitch project "Themed Sign In Page" → "Accept Invitation | MakeMyHome".
 * The page shell renders instantly; the token-dependent parts stream in inside <Suspense>
 * (Next.js instant navigation — params are only read inside the boundaries).
 */
export default function AcceptInvitationPage({ params }: { params: Params }) {
  return (
    <AuthLayout aside={<Aside params={params} />}>
      <Suspense fallback={<InvitationSkeleton />}>
        <Invitation params={params} />
      </Suspense>
    </AuthLayout>
  );
}

async function Invitation({ params }: { params: Params }) {
  const { token } = await params;
  return <InvitationCard invitation={await getInvitation(token)} />;
}

async function ProjectSummary({ params }: { params: Params }) {
  const { token } = await params;
  const invitation = await getInvitation(token);
  return (
    <>
      <p className="font-headline text-headline-sm leading-tight text-primary">
        {invitation.projectName}
      </p>
      <p className="mt-1 text-body-sm text-on-surface-variant">Owner: {invitation.inviterName}</p>
    </>
  );
}

function InvitationSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Loading invitation">
      <div className="h-6 w-40 rounded-full bg-surface-container" />
      <div className="h-10 w-4/5 rounded-full bg-surface-container" />
      <div className="h-36 rounded-[1.5rem] bg-surface-container-low" />
      <div className="h-12 rounded-2xl bg-surface-container" />
      <div className="h-12 w-48 rounded-full bg-surface-container" />
    </div>
  );
}

function Aside({ params }: { params: Params }) {
  return (
    <>
      <Image
        src={loftPhoto}
        alt="Large windows and a drafting table with house plans in a home under construction"
        fill
        placeholder="blur"
        sizes="40vw"
        className="object-cover object-center"
      />
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-primary/90 via-primary/40 to-primary/20" />

      <div className="relative z-10 flex justify-end">
        <div className="inline-flex items-center gap-2 rounded-full bg-surface/90 px-3.5 py-1.5 text-label-caps tracking-widest text-primary uppercase shadow-sm backdrop-blur-md">
          <House className="size-3.5 text-tertiary" aria-hidden="true" />
          MakeMyHome • Family
        </div>
      </div>

      <div className="relative z-10 mt-auto space-y-3.5">
        <div className="flex items-start justify-between rounded-[2rem] bg-surface/90 p-4 text-on-surface shadow-lg backdrop-blur-md">
          <div>
            <span className="mb-0.5 block text-label-caps tracking-wider text-on-surface-variant uppercase">
              Home Project
            </span>
            <Suspense
              fallback={<div className="mt-1 h-12 w-40 animate-pulse rounded-xl bg-surface-container" />}
            >
              <ProjectSummary params={params} />
            </Suspense>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-container-high text-primary">
            <House className="size-5" aria-hidden="true" />
          </span>
        </div>

        <div className="space-y-2 rounded-[2rem] bg-primary-container/95 p-4 text-on-primary shadow-lg backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-label-caps tracking-wider text-on-primary-container uppercase">
              Member Access
            </span>
            <Users className="size-4 text-secondary-fixed" aria-hidden="true" />
          </div>
          <p className="text-title-md text-on-primary">Same access as the owner</p>
          <p className="text-body-sm leading-snug text-on-primary-container">
            Add expenses, material purchases, daily updates and progress. Only the owner can invite
            or remove people.
          </p>
        </div>
      </div>
    </>
  );
}
