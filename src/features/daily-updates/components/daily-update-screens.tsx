"use client";

import { useCallback, useId } from "react";
import { useRouter } from "next/navigation";
import { SidePanel } from "@/components/shared/side-panel";
import { DailyUpdateForm, type DailyUpdateFormProps } from "@/features/daily-updates/components/daily-update-form";

type Props = Pick<DailyUpdateFormProps, "options" | "mode" | "initial">;

/** Opened from Daily Updates: a panel over the list (full screen on phones). Back closes it. */
export function DailyUpdatePanel(props: Props) {
  const router = useRouter();
  const titleId = useId();
  const close = useCallback(() => router.back(), [router]);
  return (
    <SidePanel titleId={titleId} onClose={close}>
      <DailyUpdateForm {...props} variant="panel" titleId={titleId} onClose={close} />
    </SidePanel>
  );
}

/** Opened directly (Dashboard "+ Update", refresh, shared link): a normal page. */
export function DailyUpdatePage(props: Props) {
  const router = useRouter();
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="mx-auto w-full max-w-3xl sm:px-10 sm:py-6 lg:px-8 lg:py-8">
      <div className="bg-surface-container-lowest shadow-sm sm:rounded-[2rem]">
        <DailyUpdateForm {...props} variant="page" titleId={titleId} onClose={() => router.push("/daily-updates")} />
      </div>
    </section>
  );
}
