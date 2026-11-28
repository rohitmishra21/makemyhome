"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Camera, CheckCircle2, ChevronDown, Circle, CircleDashed, Home, ListChecks, Plus } from "lucide-react";
import { formatDisplayDate } from "@/lib/dates";
import { useToday } from "@/lib/use-today";
import { cn } from "@/lib/utils";
import { AddTaskDialog } from "@/features/progress/components/add-task-dialog";
import { StatusChip } from "@/features/progress/components/stage-row";
import { StatusPicker } from "@/features/progress/components/status-picker";
import { TaskPanel } from "@/features/progress/components/task-panel";
import { buildProgress } from "@/features/progress/lib/build-progress";
import { withStatus } from "@/features/progress/lib/task-rules";
import type { TaskPhoto } from "@/features/progress/data/sample-task-photos";
import type { ProgressTask, Room, StageInput, StageRoomProgress } from "@/features/progress/types";

type StoredTask = StageInput["tasks"][number];
type AnyPhoto = TaskPhoto | { id: string; fileName: string; src: string };

const displayDate = (d: string) => formatDisplayDate(`${d}T12:00:00+05:30`);

function TaskIcon({ status }: { status: ProgressTask["status"] }) {
  if (status === "completed") return <CheckCircle2 className="size-5 shrink-0 text-secondary" aria-hidden="true" />;
  if (status === "in_progress") return <CircleDashed className="size-5 shrink-0 text-primary" aria-hidden="true" />;
  return <Circle className="size-5 shrink-0 text-outline" aria-hidden="true" />;
}

/** One task: name (opens the panel), badges, remark, photo count, and the status control. */
function TaskRow({
  task,
  onOpen,
  onStatus,
}: {
  task: ProgressTask;
  onOpen: () => void;
  onStatus: (status: ProgressTask["status"]) => void;
}) {
  return (
    <li className="flex flex-col gap-3 rounded-[1.25rem] bg-surface-container-low p-4 md:flex-row md:items-center md:justify-between">
      <button type="button" onClick={onOpen} className="flex min-h-10 min-w-0 flex-1 items-start gap-3 rounded-lg text-left md:items-center">
        <TaskIcon status={task.status} />
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-body-md font-medium text-on-surface underline-offset-4 hover:underline">{task.name}</span>
            {!task.isRequired && (
              <span className="rounded-full bg-tertiary-fixed px-2 py-0.5 text-[10px] font-semibold tracking-wider text-on-tertiary-fixed-variant uppercase">
                Optional
              </span>
            )}
          </span>
          {task.status === "completed" && task.completionDate && (
            <span className="mt-0.5 block text-body-sm text-secondary">Completed {displayDate(task.completionDate)}</span>
          )}
          {task.remarks && <span className="mt-0.5 line-clamp-2 block text-body-sm text-on-surface-variant">{task.remarks}</span>}
          {task.fileCount > 0 && (
            <span className="mt-1 inline-flex items-center gap-1 text-xs text-on-surface-variant">
              <Camera className="size-3.5" aria-hidden="true" />
              {task.fileCount} {task.fileCount === 1 ? "photo" : "photos"}
            </span>
          )}
        </span>
      </button>
      <StatusPicker value={task.status} onChange={onStatus} label={`Status of ${task.name}`} className="w-full md:w-auto" />
    </li>
  );
}

/** A room inside the stage: header with its progress (opens/closes), then its tasks. */
function RoomSection({
  room,
  index,
  open,
  onToggle,
  onOpenTask,
  onStatus,
}: {
  room: StageRoomProgress;
  index: number;
  open: boolean;
  onToggle: () => void;
  onOpenTask: (taskId: string) => void;
  onStatus: (taskId: string, status: ProgressTask["status"]) => void;
}) {
  const required = room.tasks.filter((t) => t.isRequired);
  const done = required.filter((t) => t.status === "completed").length;
  const panelId = `room-${room.roomId}-tasks`;

  return (
    <section aria-label={room.name} className="overflow-hidden rounded-[1.5rem] bg-surface-container-lowest shadow-sm">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center gap-3 p-4 text-left sm:gap-4 sm:p-5"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-fixed/60 text-body-md font-medium text-on-secondary-fixed" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-headline text-headline-sm text-primary">{room.name}</span>
              <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">
                {room.percent === null ? "Optional only" : `${room.percent}%`}
              </span>
            </span>
            <span className="mt-0.5 block text-body-sm text-on-surface-variant">
              {done} of {required.length} {required.length === 1 ? "task" : "tasks"} finished
            </span>
            <span className="mt-2 block h-2 w-full max-w-60 overflow-hidden rounded-full bg-surface-container-high" aria-hidden="true">
              <span
                className={cn("block h-full rounded-full", room.percent === 100 ? "bg-secondary" : "bg-primary")}
                style={{ width: `${room.percent ?? 0}%` }}
              />
            </span>
          </span>
          <ChevronDown className={cn("size-5 shrink-0 text-on-surface-variant transition-transform", open && "rotate-180")} aria-hidden="true" />
        </button>
      </h3>
      {open && (
        <ul id={panelId} className="space-y-2 px-3 pb-3 sm:px-5 sm:pb-5">
          {room.tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onOpen={() => onOpenTask(task.id)}
              onStatus={(status) => onStatus(task.id, status)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * Stage Details (PRD §8, User Guide: Update a task). Holds the stage's tasks and photos in
 * state so status changes update the room and stage percentages at once; the backend
 * phase replaces this with PATCH /api/tasks/:id and POST /api/tasks.
 */
export function StageDetailsView({
  stage: initialStage,
  rooms,
  photos: initialPhotos,
}: {
  stage: StageInput;
  rooms: Room[];
  photos: Record<string, TaskPhoto[]>;
}) {
  const today = useToday() ?? "";
  const [tasks, setTasks] = useState<StoredTask[]>(initialStage.tasks);
  const [photos, setPhotos] = useState<Record<string, AnyPhoto[]>>(initialPhotos);
  const [openRooms, setOpenRooms] = useState<Set<string>>(() => new Set(initialStage.tasks[0] ? [initialStage.tasks[0].roomId] : []));
  const [panelTaskId, setPanelTaskId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const closePanel = useCallback(() => setPanelTaskId(null), []);
  const closeAdd = useCallback(() => setAdding(false), []);

  const stage = useMemo(
    () => buildProgress([{ ...initialStage, tasks }], rooms).stages[0]!,
    [initialStage, tasks, rooms],
  );
  const allTasks = stage.rooms.flatMap((r) => r.tasks);
  const counts = {
    done: allTasks.filter((t) => t.isRequired && t.status === "completed").length,
    active: allTasks.filter((t) => t.status === "in_progress").length,
    required: allTasks.filter((t) => t.isRequired).length,
    photos: allTasks.reduce((sum, t) => sum + t.fileCount, 0),
  };
  const panelTask = tasks.find((t) => t.id === panelTaskId) ?? null;

  const setStatus = (taskId: string, status: ProgressTask["status"]) => {
    // Backend phase: PATCH /api/tasks/:id { status } — stage status updates automatically.
    setTasks((list) => list.map((t) => (t.id === taskId ? withStatus(t, status, today) : t)));
  };

  const toggleRoom = (roomId: string) =>
    setOpenRooms((set) => {
      const next = new Set(set);
      if (next.has(roomId)) next.delete(roomId);
      else next.add(roomId);
      return next;
    });

  const namesInRoom = (roomId: string, exceptId?: string) =>
    tasks.filter((t) => t.roomId === roomId && t.id !== exceptId).map((t) => t.name);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-5 md:px-10 lg:px-8 lg:py-8">
      <Link
        href="/progress"
        className="inline-flex h-10 items-center gap-2 self-start rounded-full pr-3 text-label-caps tracking-widest text-on-surface-variant uppercase hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Construction Progress
      </Link>

      <section aria-label="Stage summary" className="relative -mt-3 overflow-hidden rounded-[2rem] bg-surface-container-low p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-secondary-fixed/40 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary-fixed/60 px-3 py-1 text-label-caps tracking-wider text-on-primary-fixed-variant uppercase">
                Stage {String(stage.order).padStart(2, "0")}
              </span>
              <StatusChip stage={stage} />
            </div>
            <h1 className="mt-3 font-headline text-headline-md tracking-tight text-primary sm:text-headline-lg">{stage.name}</h1>
            <p className="mt-1 text-body-sm text-on-surface-variant">
              {stage.completionDate
                ? `Completed on ${displayDate(stage.completionDate)}`
                : stage.startDate
                  ? `Started ${displayDate(stage.startDate)}`
                  : "Not started yet"}
              {` · weight ${stage.weight}`}
            </p>
          </div>
          <div className="w-full sm:w-56">
            <div className="mb-1 flex items-baseline justify-between">
              <span className="text-label-caps tracking-wider text-on-surface-variant uppercase">Stage progress</span>
              <span className="font-headline text-headline-md text-primary">{stage.percent}%</span>
            </div>
            <div
              role="progressbar"
              aria-label={`${stage.name} progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={stage.percent}
              className="h-2.5 overflow-hidden rounded-full bg-surface-container-high"
            >
              <div className="h-full rounded-full bg-primary" style={{ width: `${stage.percent}%` }} />
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          { icon: Home, value: stage.rooms.length, label: stage.rooms.length === 1 ? "Room" : "Rooms" },
          { icon: ListChecks, value: `${counts.done} / ${counts.required}`, label: `Tasks done · ${counts.active} in progress` },
          { icon: Camera, value: counts.photos, label: counts.photos === 1 ? "Photo" : "Photos" },
        ].map(({ icon: Icon, value, label }, i) => (
          <div key={label} className={cn("flex items-center gap-3 rounded-[1.25rem] bg-surface-container-lowest p-4 shadow-sm", i === 1 && "col-span-2 sm:col-span-1 sm:row-start-1 sm:col-start-2")}>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-container-high text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-headline text-headline-sm leading-tight text-primary">{value}</span>
              <span className="block truncate text-body-sm text-on-surface-variant">{label}</span>
            </span>
          </div>
        ))}
      </div>

      <section aria-labelledby="rooms-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 id="rooms-heading" className="px-1 text-label-caps tracking-widest text-on-surface-variant uppercase">
            Rooms &amp; tasks
          </h2>
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-body-sm font-medium text-on-primary shadow-sm hover:bg-primary-container"
          >
            <Plus className="size-[18px]" aria-hidden="true" />
            Add task
          </button>
        </div>

        {stage.rooms.length === 0 ? (
          <div className="rounded-[1.5rem] bg-surface-container-low px-6 py-10 text-center">
            <p className="text-title-md font-medium text-on-surface">No tasks in this stage yet</p>
            <p className="mx-auto mt-1 max-w-md text-body-sm text-on-surface-variant">
              Add tasks to track this stage room by room. Until then, mark the whole stage completed on
              Construction Progress when it is done.
            </p>
          </div>
        ) : (
          stage.rooms.map((room, i) => (
            <RoomSection
              key={room.roomId}
              room={room}
              index={i}
              open={openRooms.has(room.roomId)}
              onToggle={() => toggleRoom(room.roomId)}
              onOpenTask={setPanelTaskId}
              onStatus={setStatus}
            />
          ))
        )}
      </section>

      {panelTask && (
        <TaskPanel
          key={panelTask.id}
          task={panelTask}
          roomName={rooms.find((r) => r.id === panelTask.roomId)?.name ?? ""}
          photos={(photos[panelTask.id] ?? []) as TaskPhoto[]}
          otherTaskNames={namesInRoom(panelTask.roomId, panelTask.id)}
          today={today}
          onClose={closePanel}
          onSave={(updated, list) => {
            setTasks((all) => all.map((t) => (t.id === updated.id ? { ...t, ...updated } : t)));
            setPhotos((p) => ({ ...p, [updated.id]: list }));
            setPanelTaskId(null);
          }}
        />
      )}
      {adding && (
        <AddTaskDialog
          rooms={rooms}
          taskNamesByRoom={Object.fromEntries(rooms.map((r) => [r.id, namesInRoom(r.id)]))}
          defaultRoomId={stage.rooms[0]?.roomId}
          onClose={closeAdd}
          onAdd={({ roomId, name, isRequired }) => {
            setTasks((list) => [
              ...list,
              { id: `task-new-${list.length + 1}`, roomId, name, isRequired, status: "not_started", completionDate: null, remarks: null, fileCount: 0 },
            ]);
            setOpenRooms((set) => new Set(set).add(roomId));
            setAdding(false);
          }}
        />
      )}
    </div>
  );
}
