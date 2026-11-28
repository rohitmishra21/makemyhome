import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/shared/page-placeholder";

export const metadata: Metadata = {
  title: "Material purchase history",
};

/** Screen 11 (Material Purchase History, /materials/history?name=…) — built next. */
export default function Page() {
  return (
    <PagePlaceholder
      title="Material Purchase History"
      description="Every purchase of one material with date, brand, quantity and amount, plus totals by brand."
    />
  );
}
