"use client";

import { useId, useState } from "react";
import { Check, Home, Pencil, Plus, Trash2, X } from "lucide-react";
import { Modal } from "@/components/shared/modal";
import { DEFAULT_ROOM_NAME } from "@/lib/constants";
import { uniqueName } from "@/features/progress/schemas/progress.schema";
import type { Room } from "@/features/progress/types";

const inputClass =
  "h-11 w-full min-w-0 rounded-full bg-surface-container-low px-4 text-base text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 focus:outline-none aria-invalid:ring-2 aria-invalid:ring-error/40 sm:text-body-md";
const iconButton =
  "flex size-10 shrink-0 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

/** Why a room cannot be removed, or null when it can (API Design §9: DELETE /api/rooms/:id). */
export function roomLockReason(room: Room, inUse: Set<string>): string | null {
  if (room.name === DEFAULT_ROOM_NAME) return "Whole House is always kept";
  if (inUse.has(room.id)) return "Has tasks — can't be removed";
  return null;
}

/**
 * Manage rooms: add, rename and remove. Rooms are created once and used in every stage
 * (User Guide: How progress is organised).
 */
export function RoomsDialog({
  rooms,
  inUse,
  onChange,
  onClose,
}: {
  rooms: Room[];
  inUse: Set<string>;
  onChange: (rooms: Room[]) => void;
  onClose: () => void;
}) {
  const id = useId();
  const [newName, setNewName] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: string; name: string; error: string | null } | null>(null);
  const names = rooms.map((r) => r.name);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const result = uniqueName("room", names).safeParse(newName);
    if (!result.success) return setAddError(result.error.issues[0]!.message);
    // Backend phase: POST /api/rooms { name, order }.
    const order = Math.max(0, ...rooms.map((r) => r.order)) + 1;
    onChange([...rooms, { id: `room-new-${Date.now()}`, name: result.data, order }]);
    setNewName("");
    setAddError(null);
  };

  const saveRename = () => {
    if (!editing) return;
    const room = rooms.find((r) => r.id === editing.id)!;
    const result = uniqueName("room", names, room.name).safeParse(editing.name);
    if (!result.success) return setEditing({ ...editing, error: result.error.issues[0]!.message });
    // Backend phase: PATCH /api/rooms/:id { name }.
    onChange(rooms.map((r) => (r.id === editing.id ? { ...r, name: result.data } : r)));
    setEditing(null);
  };

  const remove = (room: Room) => {
    // Backend phase: DELETE /api/rooms/:id (soft delete; 409 if a task or daily update uses it).
    onChange(rooms.filter((r) => r.id !== room.id));
  };

  return (
    <Modal
      title="Rooms"
      description="The parts of your house. Create them once and use them in every stage."
      onClose={onClose}
    >
      <ul className="space-y-2 pt-1">
        {[...rooms]
          .sort((a, b) => a.order - b.order)
          .map((room) => {
            const lock = roomLockReason(room, inUse);
            const isWholeHouse = room.name === DEFAULT_ROOM_NAME;
            const isEditing = editing?.id === room.id;
            return (
              <li key={room.id} className="rounded-[1.25rem] bg-surface-container-low px-3 py-2">
                {isEditing ? (
                  <div>
                    <div className="flex items-center gap-2">
                      <input
                        autoFocus
                        aria-label={`New name for ${room.name}`}
                        value={editing.name}
                        onChange={(e) => setEditing({ ...editing, name: e.target.value, error: null })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            saveRename();
                          }
                          if (e.key === "Escape") {
                            e.stopPropagation();
                            setEditing(null);
                          }
                        }}
                        aria-invalid={editing.error ? true : undefined}
                        className={inputClass}
                      />
                      <button type="button" onClick={saveRename} aria-label="Save name" className={iconButton}>
                        <Check className="size-5" aria-hidden="true" />
                      </button>
                      <button type="button" onClick={() => setEditing(null)} aria-label="Cancel rename" className={iconButton}>
                        <X className="size-5" aria-hidden="true" />
                      </button>
                    </div>
                    {editing.error && <p className="mt-1 px-2 text-body-sm text-error">{editing.error}</p>}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-container-high text-primary">
                      <Home className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body-md font-medium text-on-surface">{room.name}</span>
                      {lock && <span className="block text-xs text-on-surface-variant">{lock}</span>}
                    </span>
                    {!isWholeHouse && (
                      <button
                        type="button"
                        onClick={() => setEditing({ id: room.id, name: room.name, error: null })}
                        aria-label={`Rename ${room.name}`}
                        className={iconButton}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => remove(room)}
                      disabled={lock !== null}
                      aria-label={`Remove ${room.name}`}
                      className={`${iconButton} hover:text-error`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </li>
            );
          })}
      </ul>

      <form onSubmit={add} noValidate className="mt-5">
        <label htmlFor={`${id}-new`} className="mb-2 block text-title-md font-medium text-on-surface">
          Add a room
        </label>
        <div className="flex gap-2">
          <input
            id={`${id}-new`}
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value);
              setAddError(null);
            }}
            placeholder="e.g. Pooja Room"
            aria-invalid={addError ? true : undefined}
            aria-describedby={addError ? `${id}-new-error` : undefined}
            className={inputClass}
          />
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-primary px-5 text-body-sm font-medium text-on-primary hover:bg-primary-container"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add
          </button>
        </div>
        {addError && (
          <p id={`${id}-new-error`} className="mt-1.5 text-body-sm text-error">
            {addError}
          </p>
        )}
      </form>
    </Modal>
  );
}
