/**
 * Predefined lists and fixed rules — Database Design §4 ("Predefined values stored in code").
 * Only user-added custom values are stored in the database (on the project document).
 * Safe to import from both client and server code.
 */

// ---------- Text limits (API Design §1) ----------
export const TEXT_LIMITS = {
  name: 100, // titles and names
  long: 1000, // descriptions, remarks, notes
  comment: 500,
} as const;

// ---------- Money / payments ----------
export const PAYMENT_METHODS = ["cash", "upi", "bank_transfer", "cheque", "other"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Cash",
  upi: "UPI",
  bank_transfer: "Bank Transfer",
  cheque: "Cheque",
  other: "Other",
};

// ---------- Expenses ----------
export const EXPENSE_TYPES = ["quick", "material"] as const;
export type ExpenseType = (typeof EXPENSE_TYPES)[number];

export const EXPENSE_CATEGORIES = [
  "Land / Plot",
  "Registry",
  "Construction",
  "Electrical",
  "Plumbing",
  "Interior",
  "Finishing",
  "Miscellaneous",
] as const;

/** Material purchases default to this category. */
export const MATERIAL_DEFAULT_CATEGORY = "Construction";

export type DashboardGroup = "plot" | "construction" | "finishing";
const PLOT_CATEGORIES = new Set<string>(["Land / Plot", "Registry"]);
const FINISHING_CATEGORIES = new Set<string>(["Interior", "Finishing"]);

/** Plot = Land / Plot + Registry. Finishing = Interior + Finishing. Everything else (incl. custom) = Construction. */
export function getDashboardGroup(category: string): DashboardGroup {
  if (PLOT_CATEGORIES.has(category)) return "plot";
  if (FINISHING_CATEGORIES.has(category)) return "finishing";
  return "construction";
}

// ---------- Materials ----------
export const UNITS = [
  "Bags",
  "KG",
  "Tonnes",
  "Trucks",
  "Trolley",
  "Pieces",
  "Feet",
  "Sq Ft",
  "Litres",
] as const;

export const MATERIALS: ReadonlyArray<{ name: string; defaultUnit: string }> = [
  { name: "Cement", defaultUnit: "Bags" },
  { name: "Sand / Ret", defaultUnit: "Trucks" },
  { name: "Gitti", defaultUnit: "Trucks" },
  { name: "Steel / Loha", defaultUnit: "KG" },
  { name: "Bricks / Eent", defaultUnit: "Pieces" },
  { name: "Tiles", defaultUnit: "Sq Ft" },
  { name: "Pipes", defaultUnit: "Pieces" },
  { name: "Paint", defaultUnit: "Litres" },
];

export const TRANSPORT_MODES = ["included", "separate", "none"] as const;
export type TransportMode = (typeof TRANSPORT_MODES)[number];

// ---------- People & Professionals ----------
export const PROFESSIONS = [
  "Thekedar / Contractor",
  "Mistri / Mason",
  "Plumber",
  "Electrician",
  "Painter",
  "Carpenter",
  "Welder",
  "Architect",
  "Engineer",
  "Other",
] as const;

export const PROFESSIONAL_STATUSES = ["active", "inactive"] as const;

/** 10-digit Indian mobile number starting with 6, 7, 8 or 9 (after removing spaces and +91). */
export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

// ---------- Construction progress ----------
export const PROGRESS_STATUSES = ["not_started", "in_progress", "completed"] as const;
export type ProgressStatus = (typeof PROGRESS_STATUSES)[number];

/** Task score used in all progress calculations (Database Design §5). */
export const TASK_SCORE: Record<ProgressStatus, number> = {
  not_started: 0,
  in_progress: 50,
  completed: 100,
};

/** Statuses a daily-update entry may set on a linked task. */
export const DAILY_ENTRY_TASK_STATUSES = ["in_progress", "completed"] as const;

/** Created with every new project; names and weights are editable (Database Design §3.4). */
export const DEFAULT_STAGES: ReadonlyArray<{ name: string; weight: number }> = [
  { name: "Plot Purchased", weight: 5 },
  { name: "Registry Completed", weight: 5 },
  { name: "House Planning & Map", weight: 5 },
  { name: "Foundation", weight: 10 },
  { name: "Plinth", weight: 5 },
  { name: "Walls / Brickwork", weight: 10 },
  { name: "Roof Slab", weight: 15 },
  { name: "Electrical & Plumbing", weight: 10 },
  { name: "Plastering & Flooring", weight: 15 },
  { name: "Doors, Windows & Finishing", weight: 10 },
  { name: "Interior Work", weight: 5 },
  { name: "Completion & Move-in", weight: 5 },
];

/** Default room for work that is not room-specific; cannot be deleted. */
export const DEFAULT_ROOM_NAME = "Whole House";

// ---------- Design gallery ----------
export const DESIGN_STATUSES = ["saved", "selected", "rejected"] as const;

// ---------- Members & invitations ----------
export const MEMBER_ROLES = ["owner", "member"] as const;
export const INVITATION_STATUSES = ["pending", "accepted", "revoked"] as const;
export const INVITATION_TTL_DAYS = 7;
export const PASSWORD_RESET_TTL_MINUTES = 60;
export const PASSWORD_MIN_LENGTH = 8;

// ---------- Files ----------
export const FILE_FOLDERS = [
  "plot",
  "registry",
  "maps_plans",
  "construction",
  "bills",
  "electrical_plumbing",
  "interior",
  "design",
  "profile",
  "other",
] as const;

export const FILE_ENTITY_TYPES = [
  "expense",
  "task",
  "dailyUpdate",
  "design",
  "professional",
  "project",
] as const;

export const FILE_STATUSES = ["pending", "uploaded"] as const;

const MB = 1024 * 1024;
/** Allowed upload types and their size limits (checked on the server). HEIC is converted to JPEG in the browser. */
export const FILE_SIZE_LIMITS: Record<string, number> = {
  "image/jpeg": 10 * MB,
  "image/png": 10 * MB,
  "image/webp": 10 * MB,
  "application/pdf": 25 * MB,
};
export const ALLOWED_MIME_TYPES = Object.keys(FILE_SIZE_LIMITS);

// ---------- Activity / timeline ----------
export const ACTIVITY_TYPES = [
  "expense_added",
  "material_purchased",
  "task_completed",
  "stage_completed",
  "daily_update_added",
  "design_status_changed",
  "professional_added",
  "file_uploaded",
] as const;

/** Records that can be restored from Recently Deleted (API Design §14). */
export const TRASH_ENTITY_TYPES = [
  "expense",
  "dailyUpdate",
  "professional",
  "design",
  "file",
  "task",
  "stage",
  "room",
] as const;
