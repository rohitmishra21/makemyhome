import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DailyUpdatePage } from "@/features/daily-updates/components/daily-update-screens";
import { getDailyUpdateForEdit, getDailyUpdateOptions } from "@/features/daily-updates/data/daily-update-options";

export const metadata: Metadata = {
  title: "Edit daily update",
};

type Params = Promise<{ id: string }>;

/** /daily-updates/[id]/edit opened directly: the filled-in form as a page. */
export default function EditDailyUpdatePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={null}>
      <Form params={params} />
    </Suspense>
  );
}

async function Form({ params }: { params: Params }) {
  const { id } = await params;
  const update = getDailyUpdateForEdit(id);
  if (!update) notFound();
  return <DailyUpdatePage key={id} options={getDailyUpdateOptions()} mode="edit" initial={update.values} />;
}
