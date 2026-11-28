import Link from "next/link";
import { DraftingCompass } from "lucide-react";
import { UserAvatar } from "@/components/shared/app-shell/user-avatar";

type Props = {
  user: { name: string };
  project: { name: string };
  /** Current construction stage, shown above the greeting. */
  currentStage?: string | null;
};

/** Sticky top bar: greeting on tablet/desktop, brand + project on phones (no sidebar there). */
export function AppTopBar({ user, project, currentStage }: Props) {
  const firstName = user.name.split(/\s+/)[0];

  return (
    <header className="sticky top-0 z-40 h-16 shrink-0 bg-surface/85 shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl lg:h-20">
      <div className="flex h-full items-center justify-between gap-3 px-5 md:px-10 lg:px-8">
        <Link href="/dashboard" className="flex min-w-0 items-center gap-2.5 sm:hidden">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-container text-primary">
            <DraftingCompass className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 leading-none">
            <span className="block font-headline text-headline-sm text-primary">MakeMyHome</span>
            <span className="block truncate text-label-caps tracking-wider text-on-surface-variant uppercase">
              {project.name}
            </span>
          </span>
        </Link>

        <div className="hidden min-w-0 sm:block">
          {currentStage && (
            <p className="mb-1 truncate text-label-caps leading-none tracking-widest text-secondary uppercase">
              Stage: {currentStage}
            </p>
          )}
          <p className="truncate font-headline text-headline-sm leading-tight text-primary">
            Welcome back, {firstName}
          </p>
        </div>

        {/* Account menu (sign out) is added with authentication. */}
        <div className="flex items-center gap-2" aria-label={`Signed in as ${user.name}`}>
          <UserAvatar name={user.name} className="size-9" />
        </div>
      </div>
    </header>
  );
}
