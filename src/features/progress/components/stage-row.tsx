import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { formatDisplayDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { taskSummary } from "@/features/progress/lib/build-progress";
import type { StageProgress } from "@/features/progress/types";

const displayDate = (d: string) => formatDisplayDate(`${d}T12:00:00+05:30`);

export function StatusChip({ stage }: { stage: StageProgress }) {
  if (stage.status === "completed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-secondary-fixed px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-on-secondary-fixed uppercase">
        <Check className="size-3" aria-hidden="true" />
        Completed
      </span>
    );
  }
  if (stage.status === "in_progress") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-on-primary uppercase">
        <span className="size-1.5 rounded-full bg-on-primary" aria-hidden="true" />
        In progress
      </span>
    );
  }
  return (
    <span className="rounded-full bg-surface-container-high px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">
      Not started
    </span>
  );
}

function ProgressBar({ percent, label }: { percent: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="h-2 w-full overflow-hidden rounded-full bg-surface-container-high"
    >
      <div
        className={cn("h-full rounded-full", percent === 100 ? "bg-secondary" : "bg-primary")}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

/** What has happened in the stage, in one line. */
function stageNote(stage: StageProgress): string {
  const hasTasks = stage.rooms.length > 0;
  if (!hasTasks) {
    if (stage.status === "completed") {
      return stage.completionDate ? `Completed on ${displayDate(stage.completionDate)}` : "Marked completed";
    }
    return "No tasks yet";
  }
  const { done, required, optional } = taskSummary(stage);
  const tasks = `${done} of ${required} ${required === 1 ? "task" : "tasks"} completed`;
  const extra = optional > 0 ? ` · ${optional} optional` : "";
  if (stage.status === "completed" && stage.completionDate) {
    return `${tasks} · finished ${displayDate(stage.completionDate)}`;
  }
  if (stage.startDate && stage.status === "in_progress") return `${tasks}${extra} · started ${displayDate(stage.startDate)}`;
  return `${tasks}${extra}`;
}

/**
 * One stage: number, name, status, task summary, then a progress bar (stages with tasks)
 * or a "Mark completed" switch (stages without tasks). The current stage also shows its rooms.
 */
export function StageRow({
  stage,
  isCurrent,
  onToggleCompleted,
}: {
  stage: StageProgress;
  isCurrent: boolean;
  onToggleCompleted: (stageId: string, completed: boolean) => void;
}) {
  const hasTasks = stage.rooms.length > 0;

  return (
    <li
      aria-current={isCurrent ? "step" : undefined}
      className={cn(
        "rounded-[1.5rem] p-4 sm:p-5",
        isCurrent ? "bg-surface-container-low ring-1 ring-outline-variant" : "bg-surface-container-lowest shadow-sm",
      )}
    >
      {/* Phones: number · name · arrow, with the bar or switch underneath. Wider: one row. */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-3 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:items-center sm:gap-x-4">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full text-body-md font-medium",
            isCurrent ? "bg-primary text-on-primary" : "bg-secondary-fixed/60 text-on-secondary-fixed",
          )}
          aria-hidden="true"
        >
          {String(stage.order).padStart(2, "0")}
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3
              className={cn(
                "text-title-md font-medium text-on-surface",
                isCurrent && "font-headline text-headline-sm font-normal text-primary",
              )}
            >
              {stage.name}
            </h3>
            <StatusChip stage={stage} />
          </div>
          <p className="mt-1 text-body-sm text-on-surface-variant">{stageNote(stage)}</p>
        </div>

        <div className="col-span-2 col-start-2 row-start-2 sm:col-span-1 sm:col-start-3 sm:row-start-1">
          {hasTasks ? (
            <div className="sm:w-40">
              <div className="mb-1 flex justify-between text-label-caps tracking-wider text-on-surface-variant uppercase">
                <span>Progress</span>
                <span className="text-on-surface">{stage.percent}%</span>
              </div>
              <ProgressBar percent={stage.percent} label={`${stage.name} progress`} />
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <span className="text-body-sm text-on-surface-variant" aria-hidden="true">
                Mark completed
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={stage.status === "completed"}
                aria-label={`Mark ${stage.name} completed`}
                onClick={() => onToggleCompleted(stage.id, stage.status !== "completed")}
                className={cn(
                  "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none",
                  stage.status === "completed" ? "bg-secondary" : "bg-surface-container-highest",
                )}
              >
                <span
                  className={cn(
                    "inline-block size-5 rounded-full bg-surface-container-lowest shadow transition-transform",
                    stage.status === "completed" ? "translate-x-6" : "translate-x-1",
                  )}
                />
              </button>
            </div>
          )}
        </div>

        <Link
          href={`/progress/${stage.id}`}
          aria-label={`Open ${stage.name}`}
          className="col-start-3 row-start-1 flex size-10 items-center justify-center rounded-full bg-surface-container text-on-surface hover:bg-surface-container-high sm:col-start-4"
        >
          <ChevronRight className="size-5" aria-hidden="true" />
        </Link>
      </div>

      {isCurrent && hasTasks && (
        <ul className="mt-4 grid grid-cols-1 gap-2 sm:ml-14 sm:grid-cols-2 lg:grid-cols-3" aria-label={`Rooms in ${stage.name}`}>
          {stage.rooms.map((room) => (
            <li key={room.roomId} className="rounded-[1rem] bg-surface-container-lowest px-4 py-3">
              <div className="flex items-center justify-between gap-2 text-body-sm">
                <span className="truncate font-medium text-on-surface">{room.name}</span>
                <span className="shrink-0 text-on-surface-variant">
                  {room.percent === null ? "Optional only" : `${room.percent}%`}
                </span>
              </div>
              <div className="mt-2">
                <ProgressBar percent={room.percent ?? 0} label={`${room.name} progress`} />
              </div>
              <p className="mt-1.5 text-xs text-on-surface-variant">
                {room.tasks.filter((t) => t.status === "completed").length} of {room.tasks.length}{" "}
                {room.tasks.length === 1 ? "task" : "tasks"} done
              </p>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
