"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { ImagePlus, Trash2 } from "lucide-react";
import { Modal } from "@/components/shared/modal";
import { TEXT_LIMITS } from "@/lib/constants";
import { ACCEPT_PHOTOS, checkPhotoFile } from "@/lib/file-rules";
import { cn } from "@/lib/utils";
import { uniqueName } from "@/features/progress/schemas/progress.schema";
import { StatusPicker } from "@/features/progress/components/status-picker";
import { completionDateError, withStatus } from "@/features/progress/lib/task-rules";
import type { TaskPhoto } from "@/features/progress/data/sample-task-photos";
import type { ProgressTask } from "@/features/progress/types";

const labelClass = "mb-2 block text-title-md font-medium text-on-surface";
const inputClass =
  "w-full rounded-full bg-surface-container-low px-5 text-base text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 focus:outline-none aria-invalid:ring-2 aria-invalid:ring-error/40 sm:text-body-md";

/** A photo picked in this session, shown from a local preview until it is uploaded. */
type NewPhoto = { id: string; fileName: string; src: string };

/**
 * Task panel (User Guide: Update a task): status, completion date, remarks and completion
 * photos, plus the task's name and whether it is optional. Changes apply on Save.
 */
export function TaskPanel({
  task,
  roomName,
  photos,
  otherTaskNames,
  today,
  onSave,
  onClose,
}: {
  task: ProgressTask;
  roomName: string;
  photos: TaskPhoto[];
  /** Names of the other tasks in this room and stage (names must be unique there). */
  otherTaskNames: string[];
  today: string;
  onSave: (task: ProgressTask, photos: Array<TaskPhoto | NewPhoto>) => void;
  onClose: () => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState(task);
  const [list, setList] = useState<Array<TaskPhoto | NewPhoto>>(photos);
  const [errors, setErrors] = useState<{ name?: string; date?: string; remarks?: string; photo?: string }>({});

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const name = uniqueName("task", otherTaskNames).safeParse(draft.name);
    const remarks = (draft.remarks ?? "").trim();
    const next = {
      name: name.success ? undefined : name.error.issues[0]!.message,
      date:
        draft.status === "completed" && draft.completionDate
          ? (completionDateError(draft.completionDate, today) ?? undefined)
          : undefined,
      remarks: remarks.length > TEXT_LIMITS.long ? `Remarks can be up to ${TEXT_LIMITS.long} characters` : undefined,
    };
    setErrors(next);
    if (next.name || next.date || next.remarks) return;
    // Backend phase: upload new photos (POST /api/files/upload-url), then
    // PATCH /api/tasks/:id { name, isRequired, status, completionDate, remarks, fileIds }.
    onSave({ ...draft, name: name.data!, remarks: remarks || null, fileCount: list.length }, list);
  };

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    const added: NewPhoto[] = [];
    for (const file of Array.from(files)) {
      const error = checkPhotoFile(file);
      if (error) return setErrors((e) => ({ ...e, photo: error }));
      added.push({ id: `new-${file.name}-${file.size}-${list.length + added.length}`, fileName: file.name, src: URL.createObjectURL(file) });
    }
    setErrors((e) => ({ ...e, photo: undefined }));
    setList((l) => [...l, ...added]);
  };

  return (
    <Modal title={task.name} description={roomName} onClose={onClose}>
      <form onSubmit={save} noValidate className="space-y-5 pt-2">
        <div>
          <span className={labelClass}>Status</span>
          <StatusPicker
            value={draft.status}
            onChange={(status) => setDraft((d) => withStatus(d, status, today))}
            label="Status"
            className="w-full"
          />
          {draft.status === "completed" && (
            <div className="mt-4">
              <label htmlFor={`${id}-date`} className={labelClass}>
                Completion date
              </label>
              <input
                id={`${id}-date`}
                type="date"
                max={today}
                value={draft.completionDate ?? ""}
                onChange={(e) => setDraft((d) => ({ ...d, completionDate: e.target.value || null }))}
                aria-invalid={errors.date ? true : undefined}
                aria-describedby={`${id}-date-help${errors.date ? ` ${id}-date-error` : ""}`}
                className={cn(inputClass, "h-12 max-w-56")}
              />
              <p id={`${id}-date-help`} className="mt-1.5 text-body-sm text-on-surface-variant">
                Today is filled in for you. Change it if the work finished earlier.
              </p>
              {errors.date && (
                <p id={`${id}-date-error`} className="mt-1 text-body-sm text-error">
                  {errors.date}
                </p>
              )}
            </div>
          )}
        </div>

        <div>
          <label htmlFor={`${id}-remarks`} className={labelClass}>
            Remarks <span className="font-normal text-on-surface-variant">(optional)</span>
          </label>
          <textarea
            id={`${id}-remarks`}
            rows={3}
            value={draft.remarks ?? ""}
            onChange={(e) => setDraft((d) => ({ ...d, remarks: e.target.value }))}
            placeholder="e.g. Done with 1:4 mix"
            aria-invalid={errors.remarks ? true : undefined}
            className={cn(inputClass, "rounded-[1.25rem] py-3")}
          />
          {errors.remarks && <p className="mt-1 text-body-sm text-error">{errors.remarks}</p>}
        </div>

        <div>
          <span className={labelClass}>Completion photos</span>
          <ul className="grid grid-cols-3 gap-2">
            {list.map((photo) => (
              <li key={photo.id} className="relative aspect-square overflow-hidden rounded-[1rem] bg-surface-container">
                <Image src={photo.src} alt={photo.fileName} fill sizes="160px" className="object-cover" unoptimized={typeof photo.src === "string"} />
                <button
                  type="button"
                  onClick={() => setList((l) => l.filter((p) => p.id !== photo.id))}
                  aria-label={`Remove ${photo.fileName}`}
                  className="absolute top-1 right-1 flex size-9 items-center justify-center rounded-full bg-surface-container-lowest/90 text-on-surface shadow hover:text-error"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
            <li>
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-[1rem] border-2 border-dashed border-outline-variant text-on-surface-variant focus-within:ring-2 focus-within:ring-primary/30 hover:border-primary hover:text-primary">
                <ImagePlus className="size-5" aria-hidden="true" />
                <span className="text-xs">Add photo</span>
                <input
                  type="file"
                  accept={ACCEPT_PHOTOS}
                  multiple
                  className="sr-only"
                  aria-label="Add completion photos"
                  onChange={(e) => {
                    addPhotos(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            </li>
          </ul>
          {errors.photo && <p className="mt-1.5 text-body-sm text-error">{errors.photo}</p>}
        </div>

        {/* Opens by itself when the name has a problem, so the message is seen. */}
        <details open={errors.name ? true : undefined} className="rounded-[1.25rem] bg-surface-container-low p-4">
          <summary className="cursor-pointer text-body-md font-medium text-on-surface">Edit task</summary>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor={`${id}-name`} className={labelClass}>
                Task name
              </label>
              <input
                id={`${id}-name`}
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                aria-invalid={errors.name ? true : undefined}
                className={cn(inputClass, "h-12 bg-surface-container-lowest")}
              />
              {errors.name && <p className="mt-1 text-body-sm text-error">{errors.name}</p>}
            </div>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={!draft.isRequired}
                onChange={(e) => setDraft((d) => ({ ...d, isRequired: !e.target.checked }))}
                className="mt-0.5 size-5 accent-[var(--color-primary)]"
              />
              <span>
                <span className="block text-body-md text-on-surface">Optional task</span>
                <span className="block text-body-sm text-on-surface-variant">
                  Nice to have, not essential. Optional tasks do not affect progress.
                </span>
              </span>
            </label>
          </div>
        </details>

        <div className="flex justify-end gap-3 pt-1">
          <button type="button" onClick={onClose} className="h-12 rounded-full px-5 text-body-md text-on-surface hover:bg-surface-container">
            Cancel
          </button>
          <button
            type="submit"
            className="h-12 rounded-full bg-primary px-6 text-body-md font-medium text-on-primary shadow-md hover:bg-primary-container"
          >
            Save changes
          </button>
        </div>
      </form>
    </Modal>
  );
}
