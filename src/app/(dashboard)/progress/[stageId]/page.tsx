import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/shared/page-placeholder";

export const metadata: Metadata = {
  title: "Stage details",
};

/** Screen 14 (Stage Details — rooms & tasks), /progress/[stageId] — built next. */
export default function Page() {
  return (
    <PagePlaceholder
      title="Stage Details"
      description="The stage's rooms with their progress, and each room's tasks with status, completion date, remarks and photos."
    />
  );
}
