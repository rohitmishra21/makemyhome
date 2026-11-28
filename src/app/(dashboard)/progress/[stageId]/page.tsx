import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StageDetailsView } from "@/features/progress/components/stage-details-view";
import { sampleRooms, sampleStages } from "@/features/progress/data/sample-progress";
import { sampleTaskPhotos } from "@/features/progress/data/sample-task-photos";

export const metadata: Metadata = {
  title: "Stage details",
};

type Params = Promise<{ stageId: string }>;

/**
 * Stage Details — rooms and tasks of one stage (PRD §8, User Guide: Update a task).
 * Design source: Stitch "Plastering & Flooring — Stage Details | MakeMyHome". Sample data
 * until GET /api/progress. Params are read inside <Suspense>.
 */
export default function StageDetailsPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<StageSkeleton />}>
      <Stage params={params} />
    </Suspense>
  );
}

async function Stage({ params }: { params: Params }) {
  const { stageId } = await params;
  const stage = sampleStages.find((s) => s.id === stageId);
  if (!stage) notFound();
  const photos = Object.fromEntries(
    stage.tasks.filter((t) => sampleTaskPhotos[t.id]).map((t) => [t.id, sampleTaskPhotos[t.id]!]),
  );
  return <StageDetailsView stage={stage} rooms={sampleRooms} photos={photos} />;
}

function StageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl animate-pulse space-y-4 px-5 py-6 md:px-10" aria-busy="true" aria-label="Loading stage">
      <div className="h-10 w-56 rounded-full bg-surface-container" />
      <div className="h-44 rounded-[2rem] bg-surface-container-low" />
      <div className="grid grid-cols-3 gap-3">
        <div className="h-20 rounded-[1.25rem] bg-surface-container-low" />
        <div className="h-20 rounded-[1.25rem] bg-surface-container-low" />
        <div className="h-20 rounded-[1.25rem] bg-surface-container-low" />
      </div>
      <div className="h-40 rounded-[1.5rem] bg-surface-container-low" />
    </div>
  );
}
