import type { Metadata } from "next";
import { ProgressView } from "@/features/progress/components/progress-view";
import { sampleRooms, sampleStages } from "@/features/progress/data/sample-progress";

export const metadata: Metadata = {
  title: "Construction progress",
};

/**
 * Construction Progress (PRD §8, User Guide: Construction Progress and Daily Updates).
 * Design source: Stitch "Construction Progress | MakeMyHome". Sample data until
 * GET /api/progress and GET /api/rooms.
 */
export default function ProgressPage() {
  return <ProgressView initialStages={sampleStages} initialRooms={sampleRooms} />;
}
