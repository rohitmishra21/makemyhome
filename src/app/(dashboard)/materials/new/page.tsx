import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/shared/page-placeholder";

export const metadata: Metadata = {
  title: "Add material purchase",
};

/** Screen 12 (Add Material Purchase) — not designed yet. */
export default function Page() {
  return (
    <PagePlaceholder
      title="Add Material Purchase"
      description="Material, date, quantity and unit, brand, material amount, transport option, payment method and who paid, with an optional note and bill photo."
    />
  );
}
