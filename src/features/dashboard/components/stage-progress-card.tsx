import Link from "next/link";
import { ArrowRight, Check, Hammer } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DashboardData } from "@/features/dashboard/types";
import { DashboardCard, Eyebrow } from "@/features/dashboard/components/ui";

type Stage = DashboardData["progress"]["stages"][number];

const WINDOW = 6;

/**
 * Which stages to show on the rail: up to 6 around the current stage, so 12 stages
 * never need a horizontal scroll. Returns indexes into `stages`.
 */
export function stageWindow(stages: Stage[], currentIndex: number): number[] {
  if (stages.length <= WINDOW) return stages.map((_, i) => i);
  const anchor = currentIndex < 0 ? stages.length - 1 : currentIndex;
  const start = Math.max(0, Math.min(anchor - 2, stages.length - WINDOW));
  return Array.from({ length: WINDOW }, (_, i) => start + i);
}

function statusLabel(stage: Stage, isCurrent: boolean): string {
  if (stage.status === "completed") return "Completed";
  if (stage.status === "in_progress") return `In progress · ${stage.percent}%`;
  return isCurrent ? "Up next" : "Not started";
}

/** Overall progress + current stage + a short stage rail (User Guide: Overall/Stage progress). */
export function StageProgressCard({ progress }: { progress: DashboardData["progress"] }) {
  const { stages, overallPercent } = progress;
  const currentIndex = stages.findIndex((s) => s.id === progress.currentStage?.id);
  const visible = stageWindow(stages, currentIndex);

  return (
    <DashboardCard aria-labelledby="stage-heading" className="flex flex-col gap-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary"
            aria-label={`Overall progress ${overallPercent}%`}
          >
            <span className="font-headline text-headline-sm">
              {overallPercent}
              <span className="text-xs">%</span>
            </span>
          </div>
          <div>
            <Eyebrow>{progress.currentStage ? "Current Stage" : "All stages complete"}</Eyebrow>
            <h2 id="stage-heading" className="font-headline text-headline-sm text-primary">
              {progress.currentStage
                ? `Stage ${currentIndex + 1}: ${progress.currentStage.name}`
                : "Ready to move in"}
            </h2>
          </div>
        </div>
        <Link
          href="/progress"
          className="inline-flex items-center gap-1 self-start text-label-caps tracking-wider text-primary uppercase hover:text-primary-container sm:self-auto"
        >
          View all {stages.length} stages
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <ol className="flex items-start gap-2">
        {visible.map((index, pos) => {
          const stage = stages[index]!;
          const isCurrent = index === currentIndex;
          const done = stage.status === "completed";
          const isEdge = pos === 0 || pos === visible.length - 1;
          return (
            <li
              key={stage.id}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "flex min-w-0 flex-1 flex-col gap-1.5",
                isEdge && "max-sm:hidden",
                !done && !isCurrent && "opacity-60",
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-xs",
                    done && "bg-secondary text-on-secondary",
                    isCurrent && "bg-primary text-on-primary ring-4 ring-primary-fixed",
                    !done && !isCurrent && "bg-surface-container-highest text-on-surface-variant",
                  )}
                >
                  {done ? (
                    <Check className="size-3.5" aria-hidden="true" />
                  ) : isCurrent ? (
                    <Hammer className="size-3.5" aria-hidden="true" />
                  ) : (
                    index + 1
                  )}
                </span>
                {pos < visible.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={cn("h-1 flex-1 rounded-full", done ? "bg-secondary" : "bg-surface-container-highest")}
                  />
                )}
              </div>
              <p
                className={cn(
                  "text-body-sm leading-snug text-primary",
                  isCurrent ? "font-semibold" : "font-medium",
                )}
              >
                {stage.name}
              </p>
              <span
                className={cn(
                  "text-label-caps tracking-normal",
                  isCurrent ? "font-semibold text-secondary" : "text-on-surface-variant",
                )}
              >
                {statusLabel(stage, isCurrent)}
              </span>
            </li>
          );
        })}
      </ol>
    </DashboardCard>
  );
}
