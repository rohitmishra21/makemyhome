import sitePhoto from "@/features/auth/assets/sign-up-construction.jpg";
import plotPhoto from "@/features/auth/assets/create-project-site.jpg";
import loftPhoto from "@/features/auth/assets/invitation-loft.jpg";
import timberPhoto from "@/features/auth/assets/forgot-password-timber.jpg";
import type { DailyUpdateEntry, DailyUpdateListItem } from "@/features/daily-updates/types";

/**
 * UI-phase placeholder for GET /api/daily-updates (newest first). Replace with the RTK
 * Query call in the backend phase. 17 Nov matches the Dashboard's "Latest update".
 */
let n = 0;
const e = (roomName: string, description: string, task: DailyUpdateEntry["task"] = null): DailyUpdateEntry => ({
  id: `entry-${++n}`,
  roomName,
  description,
  task,
});
const done = (name: string) => ({ name, newStatus: "completed" as const });
const started = (name: string) => ({ name, newStatus: "in_progress" as const });

function update(
  id: string,
  date: string,
  workersPresent: number,
  entries: DailyUpdateEntry[],
  extra: Partial<Pick<DailyUpdateListItem, "tomorrowPlan" | "remarks" | "photoCount" | "firstPhoto">> = {},
): DailyUpdateListItem {
  return {
    id,
    date,
    workersPresent,
    entryCount: entries.length,
    photoCount: extra.photoCount ?? 0,
    firstPhoto: extra.firstPhoto ?? null,
    entries,
    tomorrowPlan: extra.tomorrowPlan ?? null,
    remarks: extra.remarks ?? null,
  };
}

export const sampleDailyUpdates: DailyUpdateListItem[] = [
  update(
    "du-1",
    "2026-11-17",
    6,
    [
      e("Bedroom 1", "Wall plaster completed", done("Wall plaster")),
      e("Kitchen", "Electrical pipe installation", started("Electrical conduits")),
      e("Hall", "Brickwork completed"),
    ],
    {
      photoCount: 3,
      firstPhoto: { src: sitePhoto, alt: "Bedroom 1 wall plaster" },
      tomorrowPlan: "Hall ceiling plaster",
      remarks: "Water supply stopped for 2 hours in the afternoon.",
    },
  ),
  update(
    "du-2",
    "2026-11-16",
    8,
    [
      e("Bathroom", "Concealed water pipes laid and pressure tested"),
      e("Bedroom 1", "Ceiling groove cutting", started("Ceiling plaster")),
      e("Hall", "Shuttering props checked"),
    ],
    {
      photoCount: 2,
      firstPhoto: { src: loftPhoto, alt: "Bathroom concealed pipes" },
      tomorrowPlan: "Bedroom 1 wall plaster and kitchen switch box chasing",
    },
  ),
  update(
    "du-3",
    "2026-11-15",
    5,
    [
      e("Whole House", "External plaster finished", done("External plaster")),
      e("Whole House", "Slab curing — ponding kept full"),
    ],
    {
      photoCount: 1,
      firstPhoto: { src: plotPhoto, alt: "Roof slab curing" },
      tomorrowPlan: "Plumber to start concealed lines",
    },
  ),
  update(
    "du-4",
    "2026-11-14",
    9,
    [
      e("Whole House", "Steel reinforcement tied", done("Steel reinforcement")),
      e("Whole House", "Electrical conduits placed in slab", started("Electrical conduits in slab")),
      e("Whole House", "Cement unloaded — 10 bags"),
      e("Hall", "Site cleaned"),
    ],
    {
      photoCount: 4,
      firstPhoto: { src: timberPhoto, alt: "Slab reinforcement" },
      tomorrowPlan: "Rest day; water the curing slab",
    },
  ),
  update("du-5", "2026-11-12", 7, [e("Whole House", "Beam formwork", started("Beam formwork"))], {
    tomorrowPlan: "Continue beam formwork",
  }),
  update(
    "du-6",
    "2026-11-08",
    6,
    [e("Whole House", "Shuttering completed", done("Shuttering")), e("Kitchen", "Material unloaded")],
    { photoCount: 2, firstPhoto: { src: loftPhoto, alt: "Shuttering" } },
  ),
  update("du-7", "2026-11-05", 4, [e("Bathroom", "Brickwork completed", done("Brickwork"))], {
    remarks: "Two workers absent due to rain.",
  }),
  update("du-8", "2026-11-02", 5, [e("Whole House", "Roof slab shuttering started", started("Shuttering"))]),
  update(
    "du-9",
    "2026-10-28",
    6,
    [e("Hall", "Brickwork completed", done("Brickwork")), e("Kitchen", "Brickwork up to lintel")],
    { photoCount: 1, firstPhoto: { src: sitePhoto, alt: "Hall brickwork" } },
  ),
  update("du-10", "2026-10-24", 6, [e("Kitchen", "Brickwork completed", done("Brickwork"))]),
  update("du-11", "2026-10-20", 7, [e("Bedroom 1", "Brickwork completed", done("Brickwork"))], {
    tomorrowPlan: "Bedroom 2 brickwork",
  }),
];
