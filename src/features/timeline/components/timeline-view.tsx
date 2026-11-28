"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  History,
  Image as ImageIcon,
  NotebookPen,
  Package,
  Paperclip,
  Receipt,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { formatDisplayDate } from "@/lib/dates";
import { monthLabel, shiftMonth, weekdayOf } from "@/lib/months";
import { useToday } from "@/lib/use-today";
import { cn } from "@/lib/utils";
import { relativeDayLabel } from "@/features/expenses/lib/expense-list";
import { TIMELINE_FILTERS, filterTimeline, groupByDay, timelineHref } from "@/features/timeline/lib/timeline";
import type { ActivityType, TimelineItem } from "@/features/timeline/types";

/** API Design §7: default page size 50. Kept at 10 here so "Load more" is visible with sample data. */
export const PAGE_SIZE = 10;

const TYPE_ICON: Record<ActivityType, { icon: LucideIcon; tone: string }> = {
  expense_added: { icon: Receipt, tone: "bg-tertiary-fixed text-on-tertiary-fixed" },
  material_purchased: { icon: Package, tone: "bg-secondary-fixed text-on-secondary-fixed" },
  daily_update_added: { icon: NotebookPen, tone: "bg-primary-fixed text-on-primary-fixed" },
  task_completed: { icon: CheckCircle2, tone: "bg-secondary-fixed text-on-secondary-fixed" },
  stage_completed: { icon: CheckCircle2, tone: "bg-secondary text-on-secondary" },
  design_status_changed: { icon: ImageIcon, tone: "bg-tertiary-fixed text-on-tertiary-fixed" },
  professional_added: { icon: UserPlus, tone: "bg-primary-fixed text-on-primary-fixed" },
  file_uploaded: { icon: Paperclip, tone: "bg-surface-container-high text-on-surface" },
};

/** "Cement purchased — 10 Bags, ₹4,500" → what happened, and the detail after the dash. */
function splitSummary(summary: string): [string, string | null] {
  const i = summary.indexOf(" — ");
  return i === -1 ? [summary, null] : [summary.slice(0, i), summary.slice(i + 3)];
}

function TimelineRow({ item, taskStages }: { item: TimelineItem; taskStages: Record<string, string> }) {
  const { icon: Icon, tone } = TYPE_ICON[item.type];
  const [what, detail] = splitSummary(item.summary);
  return (
    <li>
      <Link
        href={timelineHref(item, (taskId) => taskStages[taskId])}
        className="flex items-center gap-3 rounded-[1.25rem] bg-surface-container-lowest p-3 shadow-sm transition-colors hover:bg-surface-container-low sm:gap-4 sm:p-4"
      >
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", tone)}>
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-body-md text-on-surface">
            <span className="font-medium">{what}</span>
            {detail && (
              <>
                <span className="text-on-surface-variant"> — </span>
                <span className="text-primary">{detail}</span>
              </>
            )}
          </span>
          <span className="mt-0.5 block text-body-sm text-on-surface-variant">by {item.actorName}</span>
        </span>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-container text-on-surface-variant">
          <ChevronRight className="size-4" aria-hidden="true" />
        </span>
      </Link>
    </li>
  );
}

/**
 * Timeline (PRD §10, User Guide: Timeline). The full history of the home, day by day,
 * newest first: a month (or all time) and a type filter, like GET /api/timeline.
 */
export function TimelineView({
  items,
  newestMonth,
  taskStages,
}: {
  items: TimelineItem[];
  newestMonth: string;
  /** Task id → stage id, so a completed task opens its stage (plain data, server → client). */
  taskStages: Record<string, string>;
}) {
  const today = useToday();
  const currentMonth = today?.slice(0, 7) ?? newestMonth;
  const [picked, setPicked] = useState<string | null | undefined>(undefined); // undefined = this month
  const [filter, setFilter] = useState("all");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const month = picked === undefined ? currentMonth : picked;
  const shown = filterTimeline(items, { month, filter });
  const days = groupByDay(shown.slice(0, visible));

  const update = (next: { month?: string | null; filter?: string }) => {
    if (next.month !== undefined) setPicked(next.month);
    if (next.filter !== undefined) setFilter(next.filter);
    setVisible(PAGE_SIZE);
  };
  const rangeLabel = month ? monthLabel(month) : "all time";

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-5 md:px-10 lg:px-8 lg:py-8">
      <div>
        <span className="block text-label-caps tracking-widest text-on-surface-variant uppercase">Home history</span>
        <h1 className="font-headline text-headline-md tracking-tight text-primary sm:text-headline-lg">Timeline</h1>
        <p className="mt-1 max-w-prose text-body-md text-on-surface-variant">
          The full history of your home, day by day, newest first. Tap any item to open it.
        </p>
      </div>

      <div className="sticky top-16 z-30 -mx-5 space-y-3 bg-surface/95 px-5 py-3 backdrop-blur-md md:-mx-10 md:px-10 lg:top-20 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-full bg-surface-container-low p-1" role="group" aria-label="Month">
            <button
              type="button"
              onClick={() => update({ month: shiftMonth(month ?? currentMonth, -1) })}
              aria-label="Previous month"
              className="flex size-10 items-center justify-center rounded-full text-on-surface hover:bg-surface-container"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <span className="inline-flex min-w-36 items-center justify-center gap-2 px-1 text-body-md font-medium text-on-surface" aria-live="polite">
              <CalendarDays className="size-4 text-primary" aria-hidden="true" />
              {month ? monthLabel(month) : "All time"}
            </span>
            <button
              type="button"
              onClick={() => update({ month: shiftMonth(month ?? currentMonth, 1) })}
              disabled={month !== null && month >= currentMonth}
              aria-label="Next month"
              className="flex size-10 items-center justify-center rounded-full text-on-surface hover:bg-surface-container disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            aria-pressed={month === null}
            onClick={() => update({ month: month === null ? currentMonth : null })}
            className={cn(
              "h-10 rounded-full px-4 text-body-sm font-medium transition-colors",
              month === null ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface hover:bg-surface-container",
            )}
          >
            All time
          </button>
        </div>

        {/* Chips scroll sideways inside their own row on phones; the page never does. */}
        <div className="scrollbar-none -mx-5 overflow-x-auto px-5 md:mx-0 md:px-0" role="group" aria-label="Type">
          <div className="flex w-max gap-2 md:w-auto md:flex-wrap">
            {TIMELINE_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => update({ filter: f.key })}
                className={cn(
                  "h-10 shrink-0 rounded-full px-4 text-body-sm whitespace-nowrap transition-colors",
                  filter === f.key ? "bg-primary text-on-primary" : "bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "event" : "events"} in {rangeLabel}
      </p>

      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[2rem] bg-surface-container-low px-6 py-12 text-center">
          <History className="size-8 text-outline" aria-hidden="true" />
          <p className="text-title-md font-medium text-on-surface">Nothing recorded in {rangeLabel}</p>
          <p className="text-body-sm text-on-surface-variant">Try another month, another type, or All time.</p>
        </div>
      ) : (
        <ol className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-outline-variant/70">
          {days.map((day) => {
            const label = relativeDayLabel(day.date, today);
            return (
              <li key={day.date} className="relative pl-8">
                <span
                  aria-hidden="true"
                  className={cn("absolute top-2 left-0 size-[15px] rounded-full border-4 border-surface", label === "Today" ? "bg-primary" : "bg-outline")}
                />
                <h2 className="mb-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-headline text-headline-sm text-primary">{formatDisplayDate(`${day.date}T12:00:00+05:30`)}</span>
                  <span className="text-body-sm text-on-surface-variant">{weekdayOf(day.date)}</span>
                  {label && (
                    <span className="rounded-full bg-secondary-fixed px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-on-secondary-fixed uppercase">
                      {label}
                    </span>
                  )}
                </h2>
                <ul className="space-y-2">
                  {day.items.map((item) => (
                    <TimelineRow key={item.id} item={item} taskStages={taskStages} />
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
      )}

      {shown.length > 0 && (
        <div className="flex flex-col items-center gap-2 pb-2">
          {visible < shown.length && (
            <button
              type="button"
              onClick={() => setVisible((v) => v + PAGE_SIZE)}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-surface-container-lowest px-6 text-body-sm font-medium text-on-surface shadow-sm hover:bg-surface-container"
            >
              <History className="size-4" aria-hidden="true" />
              Load more history
            </button>
          )}
          <p className="text-body-sm text-on-surface-variant">
            Showing {Math.min(visible, shown.length)} of {shown.length} {shown.length === 1 ? "event" : "events"}
          </p>
        </div>
      )}
    </div>
  );
}
