import type { Metadata } from "next";
import { TimelineView } from "@/features/timeline/components/timeline-view";
import { sampleTaskStages, sampleTimeline } from "@/features/timeline/data/sample-timeline";

export const metadata: Metadata = {
  title: "Timeline",
};

/**
 * Timeline (PRD §10, User Guide: Timeline). Design source: Stitch "Timeline | MakeMyHome".
 * Sample data until GET /api/timeline.
 */
export default function TimelinePage() {
  const newestMonth = sampleTimeline[0]?.date.slice(0, 7) ?? "2026-11";
  return <TimelineView items={sampleTimeline} newestMonth={newestMonth} taskStages={sampleTaskStages} />;
}
