import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DailyUpdatePanel } from "@/features/daily-updates/components/daily-update-screens";
import { getDailyUpdateForEdit, getDailyUpdateOptions } from "@/features/daily-updates/data/daily-update-options";

type Params = Promise<{ id: string }>;

/** Edit opened from the list: the filled-in form as a panel over the list. */
export default function EditDailyUpdateModal({ params }: { params: Params }) {
  return (
    <Suspense fallback={null}>
      <Panel params={params} />
    </Suspense>
  );
}

async function Panel({ params }: { params: Params }) {
  const { id } = await params;
  const update = getDailyUpdateForEdit(id);
  if (!update) notFound();
  return <DailyUpdatePanel key={id} options={getDailyUpdateOptions()} mode="edit" initial={update.values} />;
}
