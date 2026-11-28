import { DailyUpdatePanel } from "@/features/daily-updates/components/daily-update-screens";
import { getDailyUpdateOptions } from "@/features/daily-updates/data/daily-update-options";

/** /daily-updates/new opened from the list: shown as a panel over the list. */
export default function AddDailyUpdateModal() {
  return <DailyUpdatePanel key="new" options={getDailyUpdateOptions()} />;
}
