import type { StaticImageData } from "next/image";
import type { ACTIVITY_TYPES, ProgressStatus } from "@/lib/constants";

/** A photo from R2 (view URL) or, until uploads are wired, a bundled sample image. */
export type PhotoSource = string | StaticImageData;

export type ActivityType = (typeof ACTIVITY_TYPES)[number];

/** GET /api/dashboard — API Design §6. All money in paise. */
export type DashboardData = {
  finance: {
    totalInvestedPaise: number;
    expenseCount: number;
    groups: { plotPaise: number; constructionPaise: number; finishingPaise: number };
    /** Categories without a budget have budgetPaise and remainingPaise = null. */
    categories: Array<{
      category: string;
      spentPaise: number;
      budgetPaise: number | null;
      remainingPaise: number | null;
    }>;
    totalBudgetPaise: number | null;
    totalRemainingPaise: number | null;
    contributions: Array<{ memberId: string; name: string; relation: string; amountPaise: number }>;
  };
  progress: {
    overallPercent: number;
    currentStage: { id: string; name: string } | null;
    stages: Array<{ id: string; name: string; percent: number; status: ProgressStatus }>;
  };
  latestUpdate: {
    id: string;
    date: string;
    summary: string;
    photoUrl: PhotoSource | null;
    tomorrowPlan: string | null;
  } | null;
  coverPhotoUrl: PhotoSource | null;
  /** Latest 10. */
  recentActivity: Array<{
    id: string;
    type: ActivityType;
    date: string;
    summary: string;
    actorName: string;
  }>;
};
