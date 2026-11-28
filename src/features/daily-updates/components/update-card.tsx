import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, CircleDashed, ClipboardList, Images, MessageSquareWarning, Pencil, Users } from "lucide-react";
import { formatDisplayDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { DailyUpdateListItem } from "@/features/daily-updates/types";

const weekday = new Intl.DateTimeFormat("en-IN", { weekday: "long", timeZone: "UTC" });

function dayName(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return weekday.format(new Date(Date.UTC(y!, m! - 1, d!)));
}

const chip = "inline-flex items-center gap-1.5 rounded-full bg-surface-container px-3 py-1.5 text-body-sm text-on-surface";

/**
 * One day's site diary: date, workers, entries (with linked-task status), first photo,
 * tomorrow's plan and remarks. Edit opens the update (screen 16, not built yet).
 */
export function UpdateCard({ update, dayLabel }: { update: DailyUpdateListItem; dayLabel: string | null }) {
  const date = formatDisplayDate(`${update.date}T12:00:00+05:30`);
  const morePhotos = update.photoCount - 1;

  return (
    <article aria-label={`Daily update ${date}`} className="overflow-hidden rounded-[2rem] bg-surface-container-lowest shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 p-5 pb-0 sm:p-6 sm:pb-0">
        <div>
          <h2 className="font-headline text-headline-sm text-primary sm:text-headline-md">
            {date} <span className="font-sans text-body-md text-on-surface-variant">{dayName(update.date)}</span>
          </h2>
          {dayLabel && (
            <span className="mt-1 inline-block rounded-full bg-primary-fixed/60 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-on-primary-fixed-variant uppercase">
              {dayLabel}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <span className={chip}>
            <Users className="size-4 text-primary" aria-hidden="true" />
            {update.workersPresent} {update.workersPresent === 1 ? "worker" : "workers"}
          </span>
          <span className={chip}>
            <ClipboardList className="size-4 text-primary" aria-hidden="true" />
            {update.entryCount} work {update.entryCount === 1 ? "entry" : "entries"}
          </span>
        </div>
      </div>

      <div className={cn("grid gap-4 p-5 sm:p-6", update.firstPhoto && "md:grid-cols-[14rem_minmax(0,1fr)]")}>
        {update.firstPhoto && (
          <div className="relative aspect-video overflow-hidden rounded-[1.5rem] bg-surface-container md:aspect-square">
            <Image
              src={update.firstPhoto.src}
              alt={update.firstPhoto.alt}
              fill
              sizes="(min-width: 768px) 224px, 100vw"
              className="object-cover"
            />
            {morePhotos > 0 && (
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-surface-container-lowest/90 px-2.5 py-1 text-xs font-medium text-on-surface">
                <Images className="size-3.5" aria-hidden="true" />+{morePhotos} {morePhotos === 1 ? "photo" : "photos"}
              </span>
            )}
          </div>
        )}

        <div className="min-w-0 space-y-2">
          <ul className="space-y-2" aria-label="Work entries">
            {update.entries.map((entry) => (
              <li key={entry.id} className="flex items-start gap-3 rounded-[1.25rem] bg-surface-container-low px-4 py-3">
                {entry.task?.newStatus === "completed" ? (
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-secondary" aria-hidden="true" />
                ) : entry.task ? (
                  <CircleDashed className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
                ) : (
                  <span className="mt-2 ml-1.5 size-2 shrink-0 rounded-full bg-outline" aria-hidden="true" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-body-md text-on-surface">
                    <span className="font-medium">{entry.roomName}:</span> {entry.description}
                  </p>
                  {entry.task && (
                    <p className="mt-0.5 text-body-sm text-on-surface-variant">
                      Task “{entry.task.name}” →{" "}
                      <span className={entry.task.newStatus === "completed" ? "text-secondary" : "text-primary"}>
                        {entry.task.newStatus === "completed" ? "Completed" : "In progress"}
                      </span>
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {update.tomorrowPlan && (
            <div className="flex items-start gap-3 rounded-[1.25rem] bg-primary-fixed/40 px-4 py-3">
              <ArrowRight className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-body-md text-on-surface">
                <span className="block text-label-caps tracking-wider text-on-surface-variant uppercase">
                  Tomorrow&apos;s planned work
                </span>
                {update.tomorrowPlan}
              </p>
            </div>
          )}
          {update.remarks && (
            <div className="flex items-start gap-3 rounded-[1.25rem] bg-tertiary-fixed/40 px-4 py-3">
              <MessageSquareWarning className="mt-0.5 size-5 shrink-0 text-tertiary" aria-hidden="true" />
              <p className="text-body-md text-on-surface">
                <span className="block text-label-caps tracking-wider text-on-surface-variant uppercase">
                  Problems or remarks
                </span>
                {update.remarks}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-surface-container px-5 py-3 sm:px-6">
        <span className="inline-flex items-center gap-1.5 text-body-sm text-on-surface-variant">
          <Images className="size-4" aria-hidden="true" />
          {update.photoCount === 0 ? "No photos" : `${update.photoCount} ${update.photoCount === 1 ? "photo" : "photos"}`}
        </span>
        <Link
          href={`/daily-updates/${update.id}/edit`}
          aria-label={`Edit the ${date} update`}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-surface-container px-4 text-body-sm font-medium text-on-surface hover:bg-surface-container-high"
        >
          <Pencil className="size-4" aria-hidden="true" />
          Edit
        </Link>
      </div>
    </article>
  );
}
