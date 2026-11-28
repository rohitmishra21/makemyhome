"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight, ClipboardList, Info, NotebookPen, Plus, Users } from "lucide-react";
import { useToday } from "@/lib/use-today";
import { relativeDayLabel } from "@/features/expenses/lib/expense-list";
import { UpdateCard } from "@/features/daily-updates/components/update-card";
import { monthLabel, monthStats, shiftMonth, updatesInMonth } from "@/features/daily-updates/lib/daily-updates";
import type { DailyUpdateListItem } from "@/features/daily-updates/types";

/** API Design §1.3: default page size 20. Kept at 5 here so "Load more" is visible with sample data. */
export const PAGE_SIZE = 5;

const stat = "rounded-[1.5rem] bg-surface-container-lowest p-4 shadow-sm sm:p-5";
const statLabel = "flex items-center justify-between gap-2 text-label-caps tracking-wider text-on-surface-variant uppercase";

/**
 * Daily Updates (PRD §9, User Guide: Add a daily update). Month selector (the API's
 * from/to filter), month summary, then one card per date, newest first.
 */
export function DailyUpdatesView({ updates, newestMonth }: { updates: DailyUpdateListItem[]; newestMonth: string }) {
  const today = useToday();
  const currentMonth = today?.slice(0, 7) ?? newestMonth;
  const [picked, setPicked] = useState<string | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const month = picked ?? currentMonth;

  const shown = updatesInMonth(updates, month);
  const stats = monthStats(shown, month, today);
  const atLatest = month >= currentMonth;

  const go = (delta: number) => {
    setPicked(shiftMonth(month, delta));
    setVisible(PAGE_SIZE);
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-5 md:px-10 lg:px-8 lg:py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="block text-label-caps tracking-widest text-on-surface-variant uppercase">Site diary</span>
          <h1 className="font-headline text-headline-md tracking-tight text-primary sm:text-headline-lg">Daily Updates</h1>
          <p className="mt-1 max-w-prose text-body-md text-on-surface-variant">
            One update per day: the work done in each room, workers present, photos and tomorrow&apos;s plan.
          </p>
        </div>
        <Link
          href="/daily-updates/new"
          className="hidden shrink-0 items-center gap-2 self-start rounded-full bg-primary px-5 py-2.5 text-body-sm font-medium text-on-primary shadow-sm hover:bg-primary-container sm:inline-flex sm:self-auto"
        >
          <Plus className="size-[18px]" aria-hidden="true" />
          Add Update
        </Link>
      </div>

      <div className="flex items-center justify-between gap-2 rounded-full bg-surface-container-low p-1.5" role="group" aria-label="Month">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous month"
          className="flex size-10 items-center justify-center rounded-full text-on-surface hover:bg-surface-container"
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <p className="inline-flex items-center gap-2 font-medium text-on-surface" aria-live="polite">
          <CalendarDays className="size-[18px] text-primary" aria-hidden="true" />
          {monthLabel(month)}
        </p>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={atLatest}
          aria-label="Next month"
          className="flex size-10 items-center justify-center rounded-full text-on-surface hover:bg-surface-container disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <section aria-label="Updates recorded" className={stat}>
          <div className={statLabel}>
            Updates
            <NotebookPen className="size-4 text-primary" aria-hidden="true" />
          </div>
          <p className="mt-2 font-headline text-headline-md leading-none text-primary">
            {stats.recorded} <span className="text-body-md text-on-surface-variant">/ {stats.days} days</span>
          </p>
        </section>
        <section aria-label="Average workers" className={stat}>
          <div className={statLabel}>
            Workers
            <Users className="size-4 text-primary" aria-hidden="true" />
          </div>
          <p className="mt-2 font-headline text-headline-md leading-none text-primary">
            {stats.averageWorkers} <span className="text-body-md text-on-surface-variant">a day</span>
          </p>
        </section>
        <section aria-label="Work entries" className={`${stat} col-span-2 sm:col-span-1`}>
          <div className={statLabel}>
            Work entries
            <ClipboardList className="size-4 text-primary" aria-hidden="true" />
          </div>
          <p className="mt-2 font-headline text-headline-md leading-none text-primary">{stats.entries}</p>
        </section>
      </div>

      <p className="flex items-start gap-2 rounded-[1.25rem] bg-surface-container-low px-4 py-3 text-body-sm text-on-surface-variant">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        There is one update per date. If today already has one, open it and add to it.
      </p>

      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[2rem] bg-surface-container-low px-6 py-12 text-center">
          <NotebookPen className="size-8 text-outline" aria-hidden="true" />
          <p className="text-title-md font-medium text-on-surface">No daily updates in {monthLabel(month)}</p>
          <p className="text-body-sm text-on-surface-variant">Add an update at the end of a working day.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {shown.slice(0, visible).map((u) => (
            <UpdateCard key={u.id} update={u} dayLabel={relativeDayLabel(u.date, today)} />
          ))}
          <div className="flex flex-col items-center gap-3 pt-1 sm:flex-row sm:justify-between">
            <p className="text-body-sm text-on-surface-variant">
              Showing {Math.min(visible, shown.length)} of {shown.length} {shown.length === 1 ? "update" : "updates"} in{" "}
              {monthLabel(month)}
            </p>
            {visible < shown.length && (
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="h-11 rounded-full bg-surface-container-lowest px-6 text-body-sm font-medium text-on-surface shadow-sm hover:bg-surface-container"
              >
                Load more
              </button>
            )}
          </div>
        </div>
      )}

      <Link
        href="/daily-updates/new"
        aria-label="Add Update"
        className="fixed right-4 bottom-20 z-40 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3.5 text-body-sm font-medium text-on-primary shadow-lg sm:hidden"
      >
        <Plus className="size-5" aria-hidden="true" />
        Add Update
      </Link>
    </div>
  );
}
