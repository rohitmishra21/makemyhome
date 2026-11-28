import type { Metadata } from "next";
import { DailyUpdatePage } from "@/features/daily-updates/components/daily-update-screens";
import { getDailyUpdateOptions } from "@/features/daily-updates/data/daily-update-options";

export const metadata: Metadata = {
  title: "Add daily update",
};

/** /daily-updates/new opened directly (Dashboard "+ Update", refresh): a normal page. */
export default function NewDailyUpdatePage() {
  return <DailyUpdatePage key="new" options={getDailyUpdateOptions()} />;
}
