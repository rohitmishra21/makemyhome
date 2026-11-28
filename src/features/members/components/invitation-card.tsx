import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  Ban,
  CalendarCheck,
  CalendarX,
  CircleCheck,
  Lock,
  Mail,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { INVITATION_TTL_DAYS } from "@/lib/constants";
import { formatDisplayDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { InvitationPreview } from "@/features/members/types";
import { initials } from "@/components/shared/app-shell/user-avatar";

/** Copy for invitations that can no longer be accepted (User Guide: Invite someone). */
type ClosedCopy = {
  badge: string;
  title: string;
  icon: LucideIcon;
  /** Shown under the heading on tall screens. */
  summary: string;
  detail: (p: InvitationPreview) => string;
  advice: (p: InvitationPreview) => string;
};

const askForNewInvite = (p: InvitationPreview) =>
  `Ask ${p.inviterName} to send you a new invitation if you still need access to ${p.projectName}.`;

const CLOSED: Record<Exclude<InvitationPreview["status"], "pending">, ClosedCopy> = {
  expired: {
    badge: "Link expired",
    title: "Invitation expired",
    icon: CalendarX,
    summary: "This invitation has expired — ask the owner to send a new one.",
    detail: () => `Invitations are valid for ${INVITATION_TTL_DAYS} days.`,
    advice: askForNewInvite,
  },
  revoked: {
    badge: "Cancelled",
    title: "Invitation cancelled",
    icon: Ban,
    summary: "The owner cancelled this invitation.",
    detail: (p) => `${p.inviterName} cancelled this invitation.`,
    advice: askForNewInvite,
  },
  accepted: {
    badge: "Already used",
    title: "Invitation already accepted",
    icon: CircleCheck,
    summary: "This invitation has already been used.",
    detail: () => "This invitation was already used to join the project.",
    advice: (p) => `Sign in with ${p.email} to open ${p.projectName}.`,
  },
};

const pill = "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-label-caps uppercase";

/**
 * Accept Invitation (Stitch "Accept Invitation | MakeMyHome"): the active invitation,
 * or a "no longer valid" state for expired, cancelled or already-used links.
 */
export function InvitationCard({ invitation }: { invitation: InvitationPreview }) {
  const closed = invitation.status === "pending" ? null : CLOSED[invitation.status];
  const isOpen = closed === null;

  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="mb-4 flex items-center justify-between gap-3 short:mb-3 tall:mb-6">
          <span className={cn(pill, "gap-2 bg-surface-container-low tracking-widest text-primary")}>
            <span className="size-1.5 rounded-full bg-secondary" />
            <span className="max-sm:hidden">Family Access • </span>Invitation
          </span>
          {isOpen ? (
            <span className={cn(pill, "bg-secondary-container text-on-secondary-fixed-variant")}>
              <span className="size-2 animate-pulse rounded-full bg-secondary" />
              Active
            </span>
          ) : (
            <span className={cn(pill, "bg-error-container text-on-error-container")}>
              <span className="size-2 rounded-full bg-error" />
              {closed?.badge}
            </span>
          )}
        </div>

        <div className="mb-4 space-y-2 short:mb-3 tall:mb-6">
          <h1 className="font-headline text-headline-md leading-tight tracking-tight text-primary sm:text-headline-lg">
            {isOpen ? (
              <>
                You&apos;re invited to <span className="font-normal text-tertiary italic">collaborate.</span>
              </>
            ) : (
              <>
                Invitation <span className="font-normal text-error italic">no longer valid.</span>
              </>
            )}
          </h1>
          {/* Phones need extra height for this line (the card is one column there). */}
          <p className="hidden text-body-md text-on-surface-variant sm:tall:block taller:block">
            {isOpen
              ? "Track expenses, construction progress and daily updates for your family's home — together."
              : closed?.summary}
          </p>
        </div>

        {isOpen ? (
          <div className="space-y-3 tall:space-y-5">
            <div className="space-y-3 rounded-[1.5rem] bg-surface-container-low p-4 short:p-3.5 sm:p-5 sm:short:p-4 tall:space-y-4">
              <div className="flex items-center gap-3.5">
                <div
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-container text-title-md text-on-primary shadow-sm"
                >
                  {initials(invitation.inviterName)}
                </div>
                <div className="flex min-w-0 flex-col">
                  <p className="text-title-md leading-snug text-primary">
                    {invitation.inviterName} invited you to join{" "}
                    <span className="font-bold italic">{invitation.projectName}</span>
                  </p>
                  <span className="mt-0.5 flex items-center gap-1 text-body-sm text-on-surface-variant">
                    <ShieldCheck className="size-[15px] text-secondary" aria-hidden="true" />
                    Project owner
                  </span>
                </div>
              </div>
              <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="flex min-w-0 items-center gap-2 rounded-xl bg-surface-container-lowest px-3 py-2 text-on-surface">
                  <dt className="sr-only">Invited email</dt>
                  <Mail className="size-[18px] shrink-0 text-on-surface-variant" aria-hidden="true" />
                  <dd className="truncate text-label-md">{invitation.email}</dd>
                </div>
                <div className="flex min-w-0 items-center gap-2 rounded-xl bg-surface-container-lowest px-3 py-2 text-on-surface-variant">
                  <dt className="sr-only">Valid until</dt>
                  <CalendarCheck className="size-[18px] shrink-0 text-tertiary" aria-hidden="true" />
                  <dd className="truncate text-label-md">
                    Valid until {formatDisplayDate(invitation.expiresAt)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex items-start gap-3 rounded-2xl bg-surface-container p-3.5 short:p-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-body-sm leading-relaxed text-on-surface">
                Sign in with the same email address the invitation was sent to.
              </p>
            </div>

            <div className="flex flex-col items-stretch gap-3 pt-1 sm:flex-row sm:items-center tall:pt-2">
              {/* POST /api/invitations/accept/:token is wired in the backend phase. */}
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 text-label-md text-on-primary shadow-md transition-all hover:-translate-y-0.5 hover:bg-primary-container tall:py-3.5"
              >
                Accept &amp; join
                <ArrowRight className="size-[18px]" aria-hidden="true" />
              </button>
              <Link
                href="/sign-in"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-surface-container px-6 py-3 text-label-md text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-primary tall:py-3.5"
              >
                <ArrowLeftRight className="size-[18px]" aria-hidden="true" />
                Sign in with a different account
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4 tall:space-y-5">
            <div className="space-y-3 rounded-[1.5rem] bg-error-container/40 p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-error text-on-error">
                  {closed && <closed.icon className="size-[22px]" aria-hidden="true" />}
                </div>
                <div className="flex flex-col">
                  <span className="text-title-md text-on-surface">{closed?.title}</span>
                  <span className="text-body-sm text-on-surface-variant">
                    {closed?.detail(invitation)}
                  </span>
                </div>
              </div>
              <p className="text-body-md text-on-surface">{closed?.advice(invitation)}</p>
            </div>
            <Link
              href="/sign-in"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 text-label-md text-on-primary transition-all hover:bg-primary-container sm:w-auto tall:py-3.5"
            >
              Go to sign in
              <ArrowRight className="size-[18px]" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      {isOpen && (
        <p className="mt-5 flex items-center gap-1.5 text-body-sm text-on-surface-variant max-lg:short:hidden tall:mt-8">
          <Lock className="size-4 shrink-0" aria-hidden="true" />
          Invitations are valid for {INVITATION_TTL_DAYS} days.
        </p>
      )}
    </div>
  );
}
