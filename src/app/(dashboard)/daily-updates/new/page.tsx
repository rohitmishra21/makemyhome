import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/shared/page-placeholder";

export const metadata: Metadata = {
  title: "Add daily update",
};

/** Screen 16 (Add Daily Update) — not designed yet. */
export default function Page() {
  return (
    <PagePlaceholder
      title="Add Daily Update"
      description="Date, workers present, work entries for each room (optionally updating a task), photos, tomorrow's plan and problems or remarks."
    />
  );
}
