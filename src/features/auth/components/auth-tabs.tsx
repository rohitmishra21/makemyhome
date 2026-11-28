import Link from "next/link";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "sign-in", label: "Sign In", href: "/sign-in" },
  { key: "sign-up", label: "Create Account", href: "/sign-up" },
] as const;

/** "Sign In / Create Account" pill switcher shared by both auth screens. */
export function AuthTabs({
  active,
  className,
}: {
  active: (typeof TABS)[number]["key"];
  className?: string;
}) {
  return (
    <nav
      aria-label="Account"
      className={cn("flex items-center rounded-full bg-surface-container p-1 sm:max-w-sm", className)}
    >
      {TABS.map((tab) =>
        tab.key === active ? (
          <span
            key={tab.key}
            aria-current="page"
            className="flex-1 rounded-full bg-surface-container-lowest px-4 py-2.5 text-center text-label-md text-primary shadow-sm"
          >
            {tab.label}
          </span>
        ) : (
          <Link
            key={tab.key}
            href={tab.href}
            className="flex-1 rounded-full px-4 py-2.5 text-center text-label-md text-on-surface-variant transition-all duration-200 hover:text-primary"
          >
            {tab.label}
          </Link>
        ),
      )}
    </nav>
  );
}
