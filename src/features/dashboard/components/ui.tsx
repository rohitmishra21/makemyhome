import { cn } from "@/lib/utils";

/** Card surface used by every dashboard section (Stitch: rounded card on surface-container-low). */
export function DashboardCard({
  className,
  children,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      className={cn("rounded-[1.25rem] bg-surface-container-low p-5 shadow-sm md:p-8", className)}
      {...props}
    >
      {children}
    </section>
  );
}

/** Small uppercase label above a card title. */
export function Eyebrow({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("block text-label-caps tracking-widest text-secondary uppercase", className)}>
      {children}
    </span>
  );
}
