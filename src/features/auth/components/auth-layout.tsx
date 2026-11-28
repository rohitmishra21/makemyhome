import Link from "next/link";
import { DraftingCompass } from "lucide-react";
import { cn } from "@/lib/utils";

/** Column split on desktop (12-column grid): form / photo. Static classes so Tailwind sees them. */
const SPLITS = {
  "7-5": { form: "lg:col-span-7", aside: "lg:col-span-5", card: "lg:max-w-none" },
  "6-6": { form: "lg:col-span-6", aside: "lg:col-span-6", card: "lg:max-w-5xl" },
} as const;

/**
 * Shared one-screen layout for the auth pages (Sign In, Create Account, …):
 * header + one card with the form on the left and a photo panel on the right.
 * Mobile first — the photo panel only shows from `lg`, and spacing/extras grow
 * on tall viewports (`tall` / `taller` variants in globals.css) so the page
 * fits without scrolling.
 */
export function AuthLayout({
  eyebrow,
  aside,
  split = "7-5",
  children,
}: {
  /** Optional row above the card; only shown on large, tall screens. */
  eyebrow?: React.ReactNode;
  /** Photo panel content (desktop only). */
  aside: React.ReactNode;
  /** Desktop width of form vs photo panel. Default 7-5 (Sign In, Create Account). */
  split?: keyof typeof SPLITS;
  children: React.ReactNode;
}) {
  const cols = SPLITS[split];
  return (
    <div className="flex min-h-dvh flex-col bg-surface text-body-md text-on-surface selection:bg-secondary-container selection:text-on-secondary-container">
      <header className="sticky top-0 z-50 shrink-0 bg-surface/80 shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center px-4 sm:px-6 md:px-10 lg:px-20 tall:h-16 taller:h-20">
          <Link href="/sign-in" className="group flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-full bg-surface-container text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-on-primary">
              <DraftingCompass className="size-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-headline-sm leading-none tracking-tight text-primary">
                MakeMyHome
              </span>
              <span className="mt-0.5 text-label-caps tracking-[0.22em] text-on-surface-variant uppercase">
                Home Construction
              </span>
            </div>
          </Link>
        </div>
      </header>

      <main className="flex w-full flex-1 items-center">
        <div className="mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 md:px-10 lg:px-20 tall:py-6 taller:py-7">
          {eyebrow && <div className="mb-4 hidden lg:taller:block">{eyebrow}</div>}

          <div
            className={cn(
              "mx-auto grid w-full max-w-md overflow-hidden rounded-[2rem] bg-surface-container-lowest shadow-[0_20px_50px_-12px_rgba(35,54,66,0.08)] lg:grid-cols-12 lg:rounded-[3rem]",
              cols.card,
            )}
          >
            <div
              className={cn(
                "flex flex-col justify-between p-5 sm:p-8 lg:p-8 lg:tall:p-10 lg:taller:p-14",
                cols.form,
              )}
            >
              {children}
            </div>
            <div
              className={cn(
                "relative hidden flex-col justify-between overflow-hidden bg-primary p-8 text-on-primary lg:flex taller:p-10",
                cols.aside,
              )}
            >
              {aside}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
