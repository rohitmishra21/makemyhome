import type { Metadata } from "next";
import { DailyUpdatesView } from "@/features/daily-updates/components/daily-updates-view";
import { sampleDailyUpdates } from "@/features/daily-updates/data/sample-daily-updates";

export const metadata: Metadata = {
  title: "Daily updates",
};

/**
 * Daily Updates (PRD §9, User Guide: Add a daily update). Design source: Stitch
 * "Daily Updates | MakeMyHome". Sample data until GET /api/daily-updates.
 */
export default function DailyUpdatesPage() {
  const newestMonth = sampleDailyUpdates.map((u) => u.date).sort().at(-1)?.slice(0, 7) ?? "2026-11";
  return <DailyUpdatesView updates={sampleDailyUpdates} newestMonth={newestMonth} />;
}
