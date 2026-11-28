"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ellipsis, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BOTTOM_NAV_ITEMS,
  MORE_NAV_ITEMS,
  isActivePath,
} from "@/components/shared/nav-items";

const itemClass = "flex min-w-14 flex-col items-center gap-0.5 py-1 text-label-caps tracking-normal";

/** Phone/tablet navigation (below lg): four main sections + a "More" sheet for the rest. */
export function AppBottomNav() {
  const pathname = usePathname();
  // The sheet belongs to the page it was opened on, so navigating closes it automatically.
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const moreOpen = openOnPath === pathname;
  const setMoreOpen = (open: boolean) => setOpenOnPath(open ? pathname : null);
  const moreActive = MORE_NAV_ITEMS.some((item) => isActivePath(pathname, item.href));

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOnPath(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moreOpen]);

  return (
    <>
      {moreOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-inverse-surface/30 backdrop-blur-[2px]"
          />
          <div
            id="more-sheet"
            role="dialog"
            aria-label="More sections"
            className="absolute inset-x-3 bottom-20 rounded-[1.5rem] bg-surface-container-lowest p-3 shadow-xl"
          >
            <ul className="grid grid-cols-2 gap-2">
              {MORE_NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active = isActivePath(pathname, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-full items-center gap-2.5 rounded-[1rem] px-3 py-3 text-body-sm",
                        active
                          ? "bg-primary-container font-semibold text-on-primary"
                          : "bg-surface-container-low text-on-surface hover:bg-surface-container",
                      )}
                    >
                      <Icon className="size-5 shrink-0" aria-hidden="true" />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-50 flex h-16 items-center justify-around bg-surface-container-lowest/95 px-1.5 shadow-[0_-2px_12px_rgba(0,0,0,0.06)] backdrop-blur-lg lg:hidden"
      >
        {BOTTOM_NAV_ITEMS.map(({ href, shortLabel, icon: Icon }) => {
          const active = isActivePath(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                itemClass,
                active ? "font-semibold text-primary" : "text-on-surface-variant hover:text-on-surface",
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
              {shortLabel}
            </Link>
          );
        })}
        <button
          type="button"
          aria-expanded={moreOpen}
          aria-controls="more-sheet"
          onClick={() => setMoreOpen(!moreOpen)}
          className={cn(
            itemClass,
            moreOpen || moreActive
              ? "font-semibold text-primary"
              : "text-on-surface-variant hover:text-on-surface",
          )}
        >
          {moreOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Ellipsis className="size-5" aria-hidden="true" />
          )}
          More
        </button>
      </nav>
    </>
  );
}
