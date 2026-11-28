import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/shared/page-placeholder";

export const metadata: Metadata = {
  title: "Edit daily update",
};

/** Edits an update with the Add Daily Update form (screen 16) — not designed yet. */
export default function Page() {
  return (
    <PagePlaceholder
      title="Edit Daily Update"
      description="Opens the day's update in the Add Daily Update form to change or add work entries."
    />
  );
}
