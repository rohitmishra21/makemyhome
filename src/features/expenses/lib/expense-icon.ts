import {
  Banknote,
  BrickWall,
  Ellipsis,
  Landmark,
  QrCode,
  ScrollText,
  MapPin,
  Package,
  PaintRoller,
  Receipt,
  Sofa,
  Stamp,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { ExpenseType, PaymentMethod } from "@/lib/constants";

type ExpenseIcon = { icon: LucideIcon; tone: string };

const CATEGORY_ICON: Record<string, ExpenseIcon> = {
  "Land / Plot": { icon: MapPin, tone: "bg-tertiary-fixed text-on-tertiary-fixed" },
  Registry: { icon: Stamp, tone: "bg-tertiary-fixed text-on-tertiary-fixed" },
  Construction: { icon: BrickWall, tone: "bg-primary-fixed text-on-primary-fixed" },
  Electrical: { icon: Zap, tone: "bg-primary-fixed text-on-primary-fixed" },
  Plumbing: { icon: Wrench, tone: "bg-primary-fixed text-on-primary-fixed" },
  Interior: { icon: Sofa, tone: "bg-secondary-fixed text-on-secondary-fixed" },
  Finishing: { icon: PaintRoller, tone: "bg-secondary-fixed text-on-secondary-fixed" },
};
const DEFAULT_ICON: ExpenseIcon = { icon: Receipt, tone: "bg-surface-container-high text-on-surface" };
const MATERIAL_ICON: ExpenseIcon = { icon: Package, tone: "bg-secondary-fixed text-on-secondary-fixed" };

/** Icon + colour for an expense: material purchases share one; quick expenses by category. */
export function expenseIcon(expense: { type: ExpenseType; category: string }): ExpenseIcon {
  if (expense.type === "material") return MATERIAL_ICON;
  return CATEGORY_ICON[expense.category] ?? DEFAULT_ICON;
}

/** 5000 → "5,000", 1.5 → "1.5" */
export function formatQuantity(quantity: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(quantity);
}

/** Icons for the payment methods (Add Expense chips, Expense Details). */
export const PAYMENT_METHOD_ICON: Record<PaymentMethod, LucideIcon> = {
  cash: Banknote,
  upi: QrCode,
  bank_transfer: Landmark,
  cheque: ScrollText,
  other: Ellipsis,
};
