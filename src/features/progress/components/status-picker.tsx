"use client";

import { PROGRESS_STATUSES, type ProgressStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { STATUS_LABELS } from "@/features/progress/lib/task-rules";

/**
 * Not started / In progress / Completed as one segmented control (a radio group, so arrow
 * keys move between the three). Every option is at least 40 px tall for touch.
 */
export function StatusPicker({
  value,
  onChange,
  label,
  className,
}: {
  value: ProgressStatus;
  onChange: (status: ProgressStatus) => void;
  /** Accessible name, e.g. "Status of Wall plaster". */
  label: string;
  className?: string;
}) {
  const move = (delta: number) => {
    const i = PROGRESS_STATUSES.indexOf(value);
    onChange(PROGRESS_STATUSES[(i + delta + PROGRESS_STATUSES.length) % PROGRESS_STATUSES.length]!);
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          move(1);
        }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          move(-1);
        }
      }}
      className={cn("inline-grid grid-cols-3 gap-1 rounded-full bg-surface-container p-1", className)}
    >
      {PROGRESS_STATUSES.map((status) => {
        const selected = status === value;
        return (
          <button
            key={status}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(status)}
            className={cn(
              "h-10 min-w-0 truncate rounded-full px-1.5 text-xs whitespace-nowrap transition-colors sm:px-3 sm:text-body-sm focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none",
              selected
                ? status === "completed"
                  ? "bg-secondary text-on-secondary"
                  : status === "in_progress"
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container-lowest text-on-surface shadow-sm"
                : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            {STATUS_LABELS[status]}
          </button>
        );
      })}
    </div>
  );
}
