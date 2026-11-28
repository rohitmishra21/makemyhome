import type { StaticImageData } from "next/image";
import siteJpg from "@/features/auth/assets/create-project-site.jpg";
import loftJpg from "@/features/auth/assets/invitation-loft.jpg";
import timberJpg from "@/features/auth/assets/forgot-password-timber.jpg";
import { sampleStages } from "@/features/progress/data/sample-progress";

export type TaskPhoto = { id: string; fileName: string; src: string | StaticImageData };

const pool = [siteJpg, loftJpg, timberJpg];

/** Photo list for every task that has files, matching each task's fileCount. */
export const sampleTaskPhotos: Record<string, TaskPhoto[]> = Object.fromEntries(
  sampleStages
    .flatMap((s) => s.tasks)
    .filter((t) => t.fileCount > 0)
    .map((t, n) => [
      t.id,
      Array.from({ length: t.fileCount }, (_, i) => ({
        id: `${t.id}-photo-${i + 1}`,
        fileName: `${t.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${i + 1}.jpg`,
        src: pool[(n + i) % pool.length]!,
      })),
    ]),
);
