"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DraftingCompass, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, isActivePath } from "@/components/shared/nav-items";
import { UserAvatar } from "@/components/shared/app-shell/user-avatar";

type Props = {
  project: { name: string; address?: string };
  user: { name: string; role: "owner" | "member" };
};

/** Desktop sidebar (lg+): brand, the one home project, PRD §15 navigation, signed-in user. */
export function AppSidebar({ project, user }: Props) {
  const pathname = usePathname();

  return (
    <aside className="fixed top-0 left-0 z-50 hidden h-dvh w-72 flex-col bg-surface-container-low shadow-[0_1px_8px_rgba(0,0,0,0.04)] lg:flex">
      <div className="flex flex-col gap-1.5 p-5 pb-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <DraftingCompass className="size-6 text-primary" aria-hidden="true" />
          <span className="leading-none">
            <span className="block font-headline text-headline-sm tracking-tight text-primary">
              MakeMyHome
            </span>
            <span className="block text-label-caps tracking-wider text-on-surface-variant uppercase">
              Home Construction
            </span>
          </span>
        </Link>

        <div className="mt-2 flex items-center gap-2 rounded-[1rem] bg-surface-container-high px-3 py-2">
          <MapPin className="size-5 shrink-0 text-secondary" aria-hidden="true" />
          <div className="min-w-0">
            <p className="truncate text-title-md leading-tight text-on-surface">{project.name}</p>
            {project.address && (
              <p className="truncate text-body-sm leading-tight text-on-surface-variant">
                {project.address}
              </p>
            )}
          </div>
        </div>
      </div>

      <nav aria-label="Main" className="scrollbar-none flex-1 space-y-1 overflow-y-auto px-3 py-1.5">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActivePath(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-[1rem] px-3 py-2 text-body-sm transition-colors",
                active
                  ? "bg-primary-container font-semibold text-on-primary shadow-sm"
                  : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
              )}
            >
              <Icon className="size-[18px] shrink-0" aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="m-3 flex items-center gap-2 rounded-[1rem] bg-surface-container-high/60 p-3">
        <UserAvatar name={user.name} />
        <div className="min-w-0">
          <p className="truncate text-title-md leading-tight text-on-surface">{user.name}</p>
          <p className="text-label-caps tracking-wider text-on-surface-variant uppercase">
            {user.role === "owner" ? "Owner" : "Member"}
          </p>
        </div>
      </div>
    </aside>
  );
}
