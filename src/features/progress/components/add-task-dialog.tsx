"use client";

import { useId, useState } from "react";
import { Modal } from "@/components/shared/modal";
import { cn } from "@/lib/utils";
import { uniqueName } from "@/features/progress/schemas/progress.schema";
import type { Room } from "@/features/progress/types";

const labelClass = "mb-2 block text-title-md font-medium text-on-surface";
const inputClass =
  "h-12 w-full rounded-full bg-surface-container-low px-5 text-base text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 focus:outline-none aria-invalid:ring-2 aria-invalid:ring-error/40 sm:text-body-md";

/**
 * Add Task (User Guide: Set up rooms and tasks): room, task name and Optional.
 * Names must be unique within the same room of this stage.
 */
export function AddTaskDialog({
  rooms,
  taskNamesByRoom,
  defaultRoomId,
  onAdd,
  onClose,
}: {
  rooms: Room[];
  taskNamesByRoom: Record<string, string[]>;
  defaultRoomId?: string;
  onAdd: (task: { roomId: string; name: string; isRequired: boolean }) => void;
  onClose: () => void;
}) {
  const id = useId();
  const sorted = [...rooms].sort((a, b) => a.order - b.order);
  const [roomId, setRoomId] = useState(defaultRoomId ?? sorted[0]?.id ?? "");
  const [name, setName] = useState("");
  const [optional, setOptional] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = uniqueName("task", taskNamesByRoom[roomId] ?? []).safeParse(name);
    if (!result.success) return setError(result.error.issues[0]!.message);
    // Backend phase: POST /api/tasks { stageId, roomId, name, isRequired }.
    onAdd({ roomId, name: result.data, isRequired: !optional });
  };

  return (
    <Modal title="Add task" description="A single piece of work in one room during this stage." onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-5 pt-2">
        <div>
          <label htmlFor={`${id}-room`} className={labelClass}>
            Room <span className="text-error">*</span>
          </label>
          <select
            id={`${id}-room`}
            value={roomId}
            onChange={(e) => {
              setRoomId(e.target.value);
              setError(null);
            }}
            className={cn(inputClass, "appearance-none")}
          >
            {sorted.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-body-sm text-on-surface-variant">
            Use Whole House for work that is not about one room.
          </p>
        </div>
        <div>
          <label htmlFor={`${id}-name`} className={labelClass}>
            Task name <span className="text-error">*</span>
          </label>
          <input
            id={`${id}-name`}
            data-autofocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            placeholder="e.g. Wall plaster"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-name-error` : undefined}
            className={inputClass}
          />
          {error && (
            <p id={`${id}-name-error`} className="mt-1.5 text-body-sm text-error">
              {error}
            </p>
          )}
        </div>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={optional}
            onChange={(e) => setOptional(e.target.checked)}
            className="mt-0.5 size-5 accent-[var(--color-primary)]"
          />
          <span>
            <span className="block text-body-md text-on-surface">Optional task</span>
            <span className="block text-body-sm text-on-surface-variant">
              Nice to have, not essential. Optional tasks do not affect progress.
            </span>
          </span>
        </label>
        <div className="flex justify-end gap-3 pt-1">
          <button type="button" onClick={onClose} className="h-12 rounded-full px-5 text-body-md text-on-surface hover:bg-surface-container">
            Cancel
          </button>
          <button
            type="submit"
            className="h-12 rounded-full bg-primary px-6 text-body-md font-medium text-on-primary shadow-md hover:bg-primary-container"
          >
            Add task
          </button>
        </div>
      </form>
    </Modal>
  );
}
