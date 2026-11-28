"use client";

import { useCallback, useMemo, useState } from "react";
import { Hammer, Home, Plus } from "lucide-react";
import { formatDisplayDate } from "@/lib/dates";
import { useToday } from "@/lib/use-today";
import { AddStageDialog } from "@/features/progress/components/add-stage-dialog";
import { RoomsDialog } from "@/features/progress/components/rooms-dialog";
import { StageRow, StatusChip } from "@/features/progress/components/stage-row";
import { buildProgress, roomsInUse } from "@/features/progress/lib/build-progress";
import type { Room, StageInput } from "@/features/progress/types";

/** Overall-progress ring: the arc shows the percentage. */
function Ring({ percent, label }: { percent: number; label: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative size-32 shrink-0 sm:size-36">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="10" className="stroke-surface-container-high" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * percent) / 100}
          className="stroke-primary"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-headline text-headline-sm text-primary">{label}</span>
        <span className="text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">Stages done</span>
      </div>
    </div>
  );
}

/**
 * Construction Progress (PRD §8, User Guide: Construction Progress). Holds the stages and
 * rooms in state so "Mark completed", Add stage and Rooms update the page at once; the
 * backend phase replaces this with RTK Query mutations.
 */
export function ProgressView({ initialStages, initialRooms }: { initialStages: StageInput[]; initialRooms: Room[] }) {
  const today = useToday();
  const [stages, setStages] = useState(initialStages);
  const [rooms, setRooms] = useState(initialRooms);
  const [dialog, setDialog] = useState<"stage" | "rooms" | null>(null);
  const closeDialog = useCallback(() => setDialog(null), []);

  const progress = useMemo(() => buildProgress(stages, rooms), [stages, rooms]);
  const inUse = useMemo(() => roomsInUse(stages), [stages]);
  const current = progress.stages.find((s) => s.id === progress.currentStageId) ?? null;
  const completed = progress.stages.filter((s) => s.status === "completed").length;

  const toggleCompleted = (stageId: string, done: boolean) => {
    // Backend phase: PATCH /api/stages/:id { status } (allowed only for stages without tasks).
    setStages((list) =>
      list.map((s) =>
        s.id === stageId
          ? { ...s, status: done ? "completed" : "not_started", completionDate: done ? today : null }
          : s,
      ),
    );
  };

  const addStage = ({ name, weight }: { name: string; weight: number }) => {
    setStages((list) => [
      ...list,
      {
        id: `stage-new-${list.length + 1}`,
        name,
        weight,
        order: Math.max(0, ...list.map((s) => s.order)) + 1,
        status: "not_started",
        startDate: null,
        completionDate: null,
        tasks: [],
      },
    ]);
    setDialog(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-5 md:px-10 lg:px-8 lg:py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="block text-label-caps tracking-widest text-on-surface-variant uppercase">
            Stages, rooms &amp; tasks
          </span>
          <h1 className="font-headline text-headline-md tracking-tight text-primary sm:text-headline-lg">
            Construction Progress
          </h1>
          <p className="mt-1 max-w-prose text-body-md text-on-surface-variant">
            Progress comes from small tasks in each room. Mark tasks as you go and the app works out
            each room, each stage and the whole house.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => setDialog("rooms")}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-surface-container px-5 text-body-sm font-medium text-on-surface hover:bg-surface-container-high sm:flex-none"
          >
            <Home className="size-[18px]" aria-hidden="true" />
            Rooms
            <span className="rounded-full bg-surface-container-lowest px-2 py-0.5 text-xs">{rooms.length}</span>
          </button>
          <button
            type="button"
            onClick={() => setDialog("stage")}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 text-body-sm font-medium text-on-primary shadow-sm hover:bg-primary-container sm:flex-none"
          >
            <Plus className="size-[18px]" aria-hidden="true" />
            Add stage
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section
          aria-label="Overall progress"
          className="flex items-center justify-between gap-4 rounded-[2rem] bg-surface-container-low p-6 sm:p-8 lg:col-span-2"
        >
          <div className="min-w-0">
            <span className="text-label-caps tracking-wider text-on-surface-variant uppercase">Whole house</span>
            <p className="mt-1 font-headline text-[56px] leading-none tracking-tight text-primary sm:text-display-lg">
              {progress.overallPercent}%
            </p>
            <p className="mt-2 text-body-sm text-on-surface-variant">
              Overall progress, with bigger stages counting more.
            </p>
            {current && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-body-sm">
                <span className="text-on-surface-variant">Current stage:</span>
                <span className="font-medium text-on-surface">{current.name}</span>
                <StatusChip stage={current} />
              </div>
            )}
          </div>
          <Ring percent={progress.overallPercent} label={`${completed} / ${progress.stages.length}`} />
        </section>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <section aria-label="Current stage" className="rounded-[1.5rem] bg-surface-container-lowest p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-fixed text-on-secondary-fixed">
                <Hammer className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="text-label-caps tracking-wider text-on-surface-variant uppercase">Current stage</span>
                <p className="truncate text-title-md font-medium text-on-surface">
                  {current ? current.name : "All stages completed"}
                </p>
              </div>
            </div>
            {current && (
              <p className="mt-2 text-body-sm text-on-surface-variant">
                {current.percent}% done
                {current.startDate && ` · started ${formatDisplayDate(`${current.startDate}T12:00:00+05:30`)}`}
              </p>
            )}
          </section>
          <section aria-label="Rooms" className="rounded-[1.5rem] bg-surface-container-lowest p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-label-caps tracking-wider text-on-surface-variant uppercase">Rooms</span>
              <span className="text-title-md font-medium text-on-surface">{rooms.length} rooms</span>
            </div>
            <p className="mt-2 line-clamp-2 text-body-sm text-on-surface-variant">
              {[...rooms].sort((a, b) => a.order - b.order).map((r) => r.name).join(", ")}
            </p>
          </section>
        </div>
      </div>

      <section aria-labelledby="stages-heading">
        <div className="mb-3 flex items-baseline justify-between gap-3 px-1">
          <h2 id="stages-heading" className="text-label-caps tracking-widest text-on-surface-variant uppercase">
            Stages ({progress.stages.length})
          </h2>
          <span className="text-body-sm text-on-surface-variant">Tap a stage for its rooms and tasks</span>
        </div>
        <ol className="space-y-3">
          {progress.stages.map((stage) => (
            <StageRow
              key={stage.id}
              stage={stage}
              isCurrent={stage.id === progress.currentStageId}
              onToggleCompleted={toggleCompleted}
            />
          ))}
        </ol>
      </section>

      {dialog === "stage" && (
        <AddStageDialog
          existingNames={progress.stages.map((s) => s.name)}
          onAdd={addStage}
          onClose={closeDialog}
        />
      )}
      {dialog === "rooms" && (
        <RoomsDialog rooms={rooms} inUse={inUse} onChange={setRooms} onClose={closeDialog} />
      )}
    </div>
  );
}
